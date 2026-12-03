import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createModel, designerInstructions, detectTopic, draftsFor, interview, localDraft, localHint, publicAssessment, questionTopic, sample, sessionFor, topics, tutorInstructions } from './learning.mjs';

const assets = new Map([
  ['/', ['index.html', 'text/html']], ['/prof', ['index.html', 'text/html']],
  ['/declic.css', ['declic.css', 'text/css']], ['/declic.js', ['declic.js', 'text/javascript']], ['/apercu.html', ['apercu.html', 'text/html']],
  ['/campus-hero.webp', ['campus-hero.webp', 'image/webp']],
]);
const digest = value => createHash('sha256').update(value).digest();
const baseHeaders = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { ...baseHeaders, ...extra, 'content-type': 'application/json; charset=utf-8' } });
const fail = (status, error) => json({ error }, status);
const text = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
const secret = (value, expected) => typeof value === 'string' && timingSafeEqual(digest(value), digest(expected));

async function bodyOf(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new RangeError('Corps de requête manquant.');
  const chunks = [];
  let length = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > 512_000) {
      await reader.cancel();
      throw new RangeError('Document trop volumineux.');
    }
    chunks.push(value);
  }
  const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!value || Array.isArray(value) || typeof value !== 'object') throw new SyntaxError('Objet JSON attendu.');
  return value;
}

function parseDraft(input) {
  const a = input?.assessment;
  if (!a) return null;
  const draft = {
    overview: text(input.overview, 1000), exercise: text(input.exercise, 5000),
    assessment: {
      question: text(a.question, 1000), options: Array.isArray(a.options) ? a.options.map(v => text(v, 300)) : [], correct: a.correct,
      reasonQuestion: text(a.reasonQuestion, 1000), reasons: Array.isArray(a.reasons) ? a.reasons.map(v => text(v, 300)) : [], correctReason: a.correctReason,
      hint: text(a.hint, 500),
    },
  };
  const { exercise, assessment: checked } = draft;
  if (!exercise || !checked.question || !checked.reasonQuestion || !checked.hint) return null;
  for (const [choices, correct] of [[checked.options, checked.correct], [checked.reasons, checked.correctReason]]) {
    if (choices.length !== 3 || choices.some(v => !v) || new Set(choices).size !== 3 || !Number.isInteger(correct) || correct < 0 || correct > 2) return null;
  }
  return draft;
}

function parseTeacherInput(input) {
  const title = text(input.title, 120);
  const docs = Array.isArray(input.docs) ? input.docs.slice(0, 5).map(doc => ({ name: text(doc?.name, 120), content: text(doc?.content, 25000) })).filter(doc => doc.content) : [];
  const rules = Array.isArray(input.answers) ? input.answers.map(item => text(item, 1000)) : [];
  return title && docs.length && rules.length === interview.length && rules.every(Boolean) ? { title, docs, rules } : null;
}

function publicSession(session, course) {
  return { id: session.id, version: session.version, title: course.title, messages: session.messages, completed: session.completed, exercise: course.exercise,
    assessment: session.messages.length > 0 ? publicAssessment(course.assessment) : null };
}

function createDiskState(file, initial) {
  let state = initial;
  let queue = Promise.resolve();
  const ready = file ? readFile(file, 'utf8').then(data => { state = JSON.parse(data); }).catch(error => { if (error.code !== 'ENOENT') throw error; }) : Promise.resolve();
  return {
    async read() { await ready; return state; },
    change(mutator) {
      const current = queue.then(async () => {
        await ready;
        const next = structuredClone(state);
        const result = mutator(next);
        if (result instanceof Response && !result.ok) return result;
        if (file) {
          await mkdir(dirname(file), { recursive: true });
          const pending = `${file}.tmp`;
          await writeFile(pending, JSON.stringify(next), { mode: 0o600 });
          await rename(pending, file);
        }
        state = next;
        return result;
      });
      queue = current.catch(() => {});
      return current;
    },
  };
}

export async function createApp({ stateFile = null, password = 'declic-demo', model = null, secureCookie = false } = {}) {
  const [courseText, fixtureText] = await Promise.all([
    readFile(new URL('../demo/cours.md', import.meta.url), 'utf8'),
    readFile(new URL('../demo/seances_test/td1-q1.json', import.meta.url), 'utf8'),
  ]);
  const fixtures = JSON.parse(fixtureText).sessions.map(session => [...new Set(session.messages.filter(m => m.role === 'student').map(m => detectTopic(m.content)).filter(Boolean))]);
  const state = createDiskState(stateFile, {
    courses: [{ id: 'algo', ...sample, docs: [{ name: 'cours.md', content: courseText }], seeded: false, versions: [{ number: 1, rules: sample.answers, patches: [] }] }],
    sessions: [],
  });
  const signingKey = randomBytes(32);
  const sign = payload => createHmac('sha256', signingKey).update(payload).digest('hex');
  const cookie = (value, age) => `declic_teacher=${value}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Strict${secureCookie ? '; Secure' : ''}`;

  function isTeacher(request) {
    const value = request.headers.get('cookie')?.split(';').map(part => part.trim()).find(part => part.startsWith('declic_teacher='))?.slice(15) ?? '';
    const [expires, signature] = value.split('.');
    return /^\d+$/.test(expires) && Number(expires) > Date.now() && secret(signature, sign(expires));
  }

  async function handle(request) {
    try {
      const url = new URL(request.url);
      const path = url.pathname;
      if (request.method === 'GET') {
        const staticPath = /^\/t\/[\w-]+$/.test(path) ? '/' : path;
        const asset = assets.get(staticPath);
        if (asset) {
          const [name, type] = asset;
          const contentType = type.startsWith('text/') ? `${type}; charset=utf-8` : type;
          return new Response(await readFile(new URL(`public/${name}`, import.meta.url)), { headers: { ...baseHeaders, 'content-type': contentType } });
        }
        if (path === '/api/teacher/status') return json({ loggedIn: isTeacher(request), model: Boolean(model), interview });
        const current = await state.read();
        if (path === '/api/teacher/dashboard') {
          if (!isTeacher(request)) return fail(401, 'Connexion enseignant requise.');
          return json({ courses: current.courses.map(course => {
            const active = course.versions.at(-1);
            const studentSessions = current.sessions.filter(session => session.courseId === course.id);
            return { id: course.id, title: course.title, active, overview: course.overview, sourceNames: course.docs.map(doc => doc.name), seeded: course.seeded,
              analytics: draftsFor(course, current.sessions, fixtures),
              versions: course.versions.map(version => {
                const rows = studentSessions.filter(session => session.version === version.number);
                return { number: version.number, sessions: rows.length, completed: rows.filter(session => session.completed).length };
              }),
            };
          }) });
        }
        if (path === '/api/course') {
          const course = current.courses.find(item => item.id === url.searchParams.get('id'));
          return course ? json({ id: course.id, title: course.title, exercise: course.exercise }) : fail(404, 'Cours introuvable.');
        }
        if (path === '/api/session') {
          const session = current.sessions.find(item => item.id === url.searchParams.get('id'));
          const course = current.courses.find(item => item.id === session?.courseId);
          return course ? json(publicSession(session, course)) : fail(404, 'Séance introuvable.');
        }
        return fail(404, 'Page introuvable.');
      }

      if (request.method !== 'POST') return fail(405, 'Méthode non autorisée.');
      const origin = request.headers.get('origin');
      if (origin && origin !== url.origin) return fail(403, 'Origine non autorisée.');
      if (!request.headers.get('content-type')?.startsWith('application/json')) return fail(415, 'Requête JSON requise.');
      const input = await bodyOf(request);
      if (path === '/api/teacher/login') {
        if (!secret(input.password, password)) return fail(401, 'Mot de passe incorrect.');
        const expires = String(Date.now() + 8 * 60 * 60 * 1000);
        return json({ loggedIn: true }, 200, { 'set-cookie': cookie(`${expires}.${sign(expires)}`, 28800) });
      }
      if (path === '/api/teacher/logout') return json({ loggedIn: false }, 200, { 'set-cookie': cookie('', 0) });
      if (path.startsWith('/api/teacher/') && !isTeacher(request)) return fail(401, 'Connexion enseignant requise.');

      if (path === '/api/teacher/design' || path === '/api/teacher/courses') {
        const teacher = parseTeacherInput(input);
        if (!teacher) return fail(400, 'Indique un titre, ajoute un document et complète les réglages pédagogiques.');
        if (path === '/api/teacher/design') {
          if (model) {
            try {
              const draft = parseDraft(await model(designerInstructions, teacher));
              if (draft) return json({ ...draft, mode: 'model' });
            } catch { /* The teacher can review a local starting point. */ }
          }
          const draft = parseDraft(localDraft(teacher));
          return draft ? json({ ...draft, mode: 'local' }) : fail(400, 'La démarche doit différer des réponses proposées dans le brouillon.');
        }
        const draft = parseDraft(input);
        if (!draft) return fail(400, 'Complète l’exercice, le cas de validation, les six choix et l’indice.');
        return state.change(next => {
          const course = { id: randomUUID(), ...teacher, ...draft, seeded: false, versions: [{ number: 1, rules: teacher.rules, patches: [] }] };
          next.courses.push(course);
          return json({ id: course.id, version: 1 }, 201);
        });
      }

      if (path === '/api/teacher/seed' || path === '/api/teacher/patch') {
        return state.change(next => {
          const course = next.courses.find(item => item.id === input.courseId);
          if (!course) return fail(404, 'Cours introuvable.');
          if (path === '/api/teacher/seed') {
            if (course.id !== 'algo') return fail(400, 'Les séances fictives sont réservées au TD de démonstration.');
            course.seeded = true;
            return json({ seeded: true, count: fixtures.length });
          }
          const active = course.versions.at(-1);
          const patch = draftsFor(course, next.sessions, fixtures).find(row => row.topic === input.topic && row.available);
          if (active.number !== input.version || !patch) return fail(409, 'Ce correctif n’est plus disponible pour cette version.');
          const version = { number: active.number + 1, rules: active.rules, patches: [...active.patches, { topic: patch.topic, instruction: patch.correction }] };
          course.versions.push(version);
          return json({ version: version.number });
        });
      }

      if (path === '/api/sessions') {
        return state.change(next => {
          const course = next.courses.find(item => item.id === input.courseId);
          if (!course) return fail(404, 'Cours introuvable.');
          const session = sessionFor(course);
          next.sessions.push(session);
          return json(publicSession(session, course), 201);
        });
      }

      if (path === '/api/chat') {
        const message = text(input.message, 1800);
        if (!message) return fail(400, 'Écris une question ou une tentative.');
        const current = await state.read();
        const session = current.sessions.find(item => item.id === input.sessionId);
        const course = current.courses.find(item => item.id === session?.courseId);
        if (!course) return fail(404, 'Séance introuvable.');
        if (session.completed || session.messages.length >= 30) return fail(409, 'Cette séance est terminée.');
        const version = course.versions.find(item => item.number === session.version);
        let topic = questionTopic(message);
        let reply = localHint(version, session.messages, topic, course.id === 'algo');
        let usedModel = false;
        if (model) {
          try {
            const result = await model(tutorInstructions, { exercise: course.exercise, sources: course.docs, rules: version.rules, patches: version.patches, messages: session.messages.slice(-12), message });
            const candidate = text(result?.reply, 1000);
            if (candidate) {
              reply = candidate;
              usedModel = true;
              if (Object.hasOwn(topics, result.topic)) topic = result.topic;
            }
          } catch { /* Local guidance remains available. */ }
        }
        return state.change(next => {
          const latest = next.sessions.find(item => item.id === session.id);
          if (latest.completed || latest.messages.length !== session.messages.length) return fail(409, 'La séance a changé. Recharge-la avant de répondre.');
          latest.messages.push({ role: 'student', text: message }, { role: 'tutor', text: reply });
          if (topic && !latest.topics.includes(topic)) latest.topics.push(topic);
          return json({ ...publicSession(latest, course), mode: usedModel ? 'model' : 'local' });
        });
      }

      if (path === '/api/assessment') {
        return state.change(next => {
          const session = next.sessions.find(item => item.id === input.sessionId);
          const course = next.courses.find(item => item.id === session?.courseId);
          if (!course) return fail(404, 'Séance introuvable.');
          if (!session.messages.length) return fail(409, 'Échange d’abord avec le tuteur pour ouvrir le nouveau cas.');
          if (session.completed) return json({ completed: true });
          if (!Number.isInteger(input.answer) || !Number.isInteger(input.reason)) return fail(400, 'Choisis une réponse et sa justification.');
          const { correct, correctReason, hint } = course.assessment;
          if (input.answer !== correct || input.reason !== correctReason) return json({ completed: false, hint });
          session.completed = true;
          return json({ completed: true });
        });
      }
      return fail(404, 'Action introuvable.');
    } catch (error) {
      if (error instanceof SyntaxError || error instanceof RangeError) return fail(400, 'Données invalides ou document trop volumineux.');
      return fail(500, 'Le serveur n’a pas pu terminer l’action.');
    }
  }
  return handle;
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const host = process.env.HOST ?? '127.0.0.1';
  const port = Number(process.env.PORT ?? 4177);
  const password = process.env.DECLIC_TEACHER_PASSWORD;
  if (!['127.0.0.1', '::1', 'localhost'].includes(host) && (!password || password === 'declic-demo')) {
    throw new Error('Définis DECLIC_TEACHER_PASSWORD avant de servir Déclic sur le réseau.');
  }
  const handle = await createApp({ stateFile: process.env.DECLIC_STATE_FILE ?? fileURLToPath(new URL('.declic/state.json', import.meta.url)), password,
    model: createModel({ apiKey: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL }), secureCookie: process.env.DECLIC_SECURE_COOKIE === '1' });
  createServer(async (req, res) => {
    try {
      const protocol = process.env.DECLIC_SECURE_COOKIE === '1' ? 'https' : 'http';
      const response = await handle(new Request(new URL(req.url, `${protocol}://${req.headers.host}`), {
        method: req.method, headers: req.headers, ...(req.method === 'GET' || req.method === 'HEAD' ? {} : { body: req, duplex: 'half' }),
      }));
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.writeHead(400).end();
    }
  }).listen(port, host, () => console.log(`Déclic : http://${host}:${port}`));
}
