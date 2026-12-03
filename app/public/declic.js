const $ = id => document.getElementById(id);
const make = (tag, content, className) => {
  const element = document.createElement(tag);
  if (content) element.textContent = content;
  if (className) element.className = className;
  return element;
};

let modeInfo;
let session;
let material;
let questionIndex = 0;
let overview = '';
const isProf = location.pathname === '/prof';
const courseId = /^\/t\/([\w-]+)$/.exec(location.pathname)?.[1] ?? 'algo';
const sessionKey = `declic:${courseId}`;

function status(message, error = false) {
  $('status').textContent = message;
  $('status').dataset.error = String(error);
  $('status').hidden = !message;
}

async function api(path, body) {
  const response = await fetch(path, body === undefined ? undefined : {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? 'Action impossible.');
  return data;
}

function work(button, action) {
  return async event => {
    event?.preventDefault();
    if (button.disabled) return;
    status('');
    button.disabled = true;
    try { await action(event); }
    catch (error) { status(error.message, true); }
    finally { button.disabled = false; }
  };
}

function form(id, action) {
  const element = $(id);
  element.addEventListener('submit', work(element.querySelector('[type=submit]'), action));
}

function fillSelect(select, options, placeholder = 'Choisir…') {
  const blank = make('option', placeholder);
  blank.value = '';
  select.replaceChildren(blank);
  options.forEach((value, i) => {
    const option = make('option', value);
    option.value = String(i);
    select.append(option);
  });
}

function bubble(role, text) {
  const item = make('div', '', `message ${role}`);
  item.append(make('b', role === 'tutor' ? 'Tuteur' : 'Toi'), document.createTextNode(text));
  return item;
}

function drawSession() {
  $('course-title').textContent = session.title;
  $('exercise').textContent = session.exercise;
  $('session-version').textContent = `Skill du prof · v${session.version}`;
  const chat = $('messages');
  chat.replaceChildren(bubble('tutor', 'Propose un premier raisonnement. Je te donnerai un indice pour avancer.'));
  chat.append(...session.messages.map(message => bubble(message.role, message.text)));
  chat.scrollTop = chat.scrollHeight;
  $('completed').hidden = !session.completed;
  $('chat-form').hidden = session.completed;
  $('assessment').hidden = !session.assessment || session.completed;
  $('progress-chat').removeAttribute('aria-current');
  $('progress-check').removeAttribute('aria-current');
  if (!session.completed) $(session.assessment ? 'progress-check' : 'progress-chat').setAttribute('aria-current', 'step');
  if (session.assessment) {
    $('check-question').textContent = session.assessment.question;
    $('check-reason-label').textContent = session.assessment.reasonQuestion;
    fillSelect($('check-answer'), session.assessment.options);
    fillSelect($('check-reason'), session.assessment.reasons);
  }
}

async function startSession() {
  session = await api('/api/sessions', { courseId });
  sessionStorage.setItem(sessionKey, session.id);
  $('check-feedback').textContent = '';
  $('tutor-mode').textContent = modeInfo.model ? 'Tuteur IA configuré' : 'Indices guidés · mode local';
  drawSession();
}

async function startStudent() {
  $('student-nav').setAttribute('aria-current', 'page');
  $('student').hidden = false;
  const previous = sessionStorage.getItem(sessionKey);
  if (previous) {
    try { session = await api(`/api/session?id=${encodeURIComponent(previous)}`); }
    catch { sessionStorage.removeItem(sessionKey); }
  }
  if (!session) await startSession();
  else {
    $('tutor-mode').textContent = modeInfo.model ? 'Tuteur IA configuré' : 'Indices guidés · mode local';
    drawSession();
  }
  $('restart').addEventListener('click', work($('restart'), startSession));
  form('chat-form', async () => {
    session = await api('/api/chat', { sessionId: session.id, message: $('student-message').value });
    $('tutor-mode').textContent = session.mode === 'model' ? 'Réponse du tuteur IA' : 'Indices guidés · mode local';
    $('student-message').value = '';
    $('check-feedback').textContent = '';
    drawSession();
    $('student-message').focus();
  });
  form('assessment', async () => {
    const result = await api('/api/assessment', { sessionId: session.id, answer: Number($('check-answer').value), reason: Number($('check-reason').value) });
    $('check-feedback').textContent = result.hint ?? '';
    if (result.completed) {
      session.completed = true;
      drawSession();
    }
  });
}

function courseCard(course) {
  const card = make('article', '', 'frame');
  const header = make('div', '', 'course-head');
  const title = make('div');
  title.append(make('h2', course.title), make('p', `Version ${course.active.number} publiée`, 'subtle'));
  const link = make('a', 'Ouvrir en élève');
  link.href = `/t/${encodeURIComponent(course.id)}`;
  header.append(title, link);
  card.append(header);
  if (course.overview) card.append(make('p', course.overview, 'subtle'));
  const rules = make('ul', '', 'course-rules');
  course.active.rules.forEach((rule, index) => rules.append(make('li', `${modeInfo.interview[index][0]} · ${rule}`)));
  card.append(rules, make('p', `Sources · ${course.sourceNames.join(', ')}`, 'subtle'));
  card.append(make('p', course.versions.map(v => `v${v.number} : ${v.completed} validé${v.completed === 1 ? '' : 's'} / ${v.sessions} séance${v.sessions === 1 ? '' : 's'}`).join(' · '), 'course-stats'));
  if (course.id === 'algo') {
    const seed = make('button', course.seeded ? 'Séances fictives chargées' : 'Charger les séances fictives', 'quiet');
    seed.type = 'button';
    seed.disabled = course.seeded;
    seed.addEventListener('click', work(seed, async () => {
      await api('/api/teacher/seed', { courseId: course.id });
      await dashboard();
    }));
    card.append(seed);
  }
  for (const signal of course.analytics) {
    const row = make('div', '', 'row');
    const detail = make('div');
    const summary = signal.approved ? 'Correctif publié' : `${signal.observed} séance(s) réelle(s) · ${signal.demonstration} fictive(s)`;
    detail.append(make('h3', signal.title), make('p', summary, 'subtle'));
    if (signal.available) {
      detail.append(make('p', signal.correction));
      const approve = make('button', 'Publier le correctif');
      approve.type = 'button';
      approve.addEventListener('click', work(approve, async () => {
        const result = await api('/api/teacher/patch', { courseId: course.id, version: course.active.number, topic: signal.topic });
        await dashboard();
        status(`Le skill v${result.version} est publié pour les nouvelles séances.`);
      }));
      row.append(detail, approve);
    } else row.append(detail);
    card.append(row);
  }
  return card;
}

async function dashboard() {
  const { courses } = await api('/api/teacher/dashboard');
  $('courses').replaceChildren(...courses.map(courseCard));
  $('workspace').hidden = false;
  $('logout').hidden = false;
  $('login').hidden = true;
}

function drawInterview() {
  $('interview-step').textContent = `Question ${questionIndex + 1} / ${modeInfo.interview.length}`;
  $('interview-question').textContent = modeInfo.interview[questionIndex][1];
  $('teacher-answer').value = material.answers[questionIndex] ?? '';
  $('previous-question').disabled = questionIndex === 0;
  $('next-question').textContent = questionIndex === modeInfo.interview.length - 1 ? 'Préparer le skill' : 'Continuer';
  $('teacher-answer').focus();
}

function choices(group, singular) {
  const node = $(`draft-${group}`);
  for (const index of [0, 1, 2]) {
    const label = make('label', `${singular} ${index + 1}`);
    const input = make('input');
    input.id = `draft-${group}-${index}`;
    input.maxLength = 300;
    input.required = true;
    label.append(input);
    node.append(label);
  }
  const label = make('label', `${singular} correcte`);
  const select = make('select');
  select.id = `draft-${group}-correct`;
  select.required = true;
  fillSelect(select, ['1', '2', '3']);
  label.append(select);
  node.append(label);
}

function fillDraft(draft) {
  $('draft-exercise').value = draft.exercise;
  $('draft-question').value = draft.assessment.question;
  $('draft-reason-question').value = draft.assessment.reasonQuestion;
  $('draft-hint').value = draft.assessment.hint;
  for (const [group, index] of [['options', draft.assessment.correct], ['reasons', draft.assessment.correctReason]]) {
    draft.assessment[group].forEach((value, i) => { $(`draft-${group}-${i}`).value = value; });
    $(`draft-${group}-correct`).value = String(index);
  }
  overview = draft.overview;
  $('design-status').textContent = overview;
}

async function prepareDraft() {
  $('interview').hidden = true;
  $('draft').hidden = false;
  $('design-status').textContent = modeInfo.model ? 'Vérifie le cas et les réponses avant publication.' : 'Le modèle est désactivé. Ajoute l’exercice et son nouveau cas à partir de tes documents.';
  $('draft-model').hidden = !modeInfo.model;
  if (modeInfo.model) {
    $('design-status').textContent = 'Création du brouillon à partir des documents…';
    try { fillDraft(await api('/api/teacher/design', material)); }
    catch (error) { $('design-status').textContent = error.message; }
  }
}

async function startTeacher() {
  $('teacher-nav').setAttribute('aria-current', 'page');
  $('teacher').hidden = false;
  $('login').hidden = modeInfo.loggedIn;
  if (modeInfo.loggedIn) await dashboard();
  form('login', async () => {
    await api('/api/teacher/login', { password: $('teacher-password').value });
    $('teacher-password').value = '';
    await dashboard();
  });
  $('logout').addEventListener('click', work($('logout'), async () => {
    await api('/api/teacher/logout', {});
    location.reload();
  }));
  choices('options', 'Réponse');
  choices('reasons', 'Justification');
  form('materials', async () => {
    const uploaded = [...$('documents').files];
    if (uploaded.length > 4 || uploaded.some(file => file.size > 100_000 || !/\.(?:txt|md)$/i.test(file.name))) throw new Error('Choisis au plus quatre fichiers TXT ou Markdown, de 100 Ko maximum chacun.');
    const docs = await Promise.all(uploaded.map(async file => ({ name: file.name, content: (await file.text()).trim().slice(0, 25000) })));
    const pasted = $('pasted').value.trim();
    if (pasted) docs.push({ name: 'Texte collé', content: pasted });
    if (!docs.some(doc => doc.content)) throw new Error('Ajoute un document ou colle le contenu du cours.');
    material = { title: $('course-name').value.trim(), docs, answers: [] };
    questionIndex = 0;
    $('interview').hidden = false;
    $('materials').hidden = true;
    drawInterview();
  });
  form('interview', async () => {
    const answer = $('teacher-answer').value.trim();
    if (!answer) throw new Error('Renseigne ta réponse pour continuer.');
    material.answers[questionIndex] = answer;
    if (questionIndex === modeInfo.interview.length - 1) await prepareDraft();
    else {
      questionIndex += 1;
      drawInterview();
    }
  });
  $('previous-question').addEventListener('click', () => {
    if (questionIndex === 0) return;
    material.answers[questionIndex] = $('teacher-answer').value.trim();
    questionIndex -= 1;
    drawInterview();
  });
  $('draft-model').addEventListener('click', work($('draft-model'), async () => { fillDraft(await api('/api/teacher/design', material)); }));
  form('draft', async () => {
    const values = group => [0, 1, 2].map(i => $(`draft-${group}-${i}`).value);
    const course = await api('/api/teacher/courses', {
      ...material, overview, exercise: $('draft-exercise').value,
      assessment: { question: $('draft-question').value, options: values('options'), correct: Number($('draft-options-correct').value),
        reasonQuestion: $('draft-reason-question').value, reasons: values('reasons'), correctReason: Number($('draft-reasons-correct').value), hint: $('draft-hint').value },
    });
    for (const id of ['materials', 'interview', 'draft']) $(id).reset();
    $('materials').hidden = false;
    $('draft').hidden = true;
    $('create-course').open = false;
    overview = '';
    await dashboard();
    status(`Le skill v${course.version} est publié. Son lien élève est disponible dans la liste des cours.`);
  });
}

try {
  modeInfo = await api('/api/teacher/status');
  if (isProf) await startTeacher();
  else await startStudent();
} catch (error) { status(error.message, true); }
