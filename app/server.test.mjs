import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createApp } from './server.mjs';
import { createModel, sample } from './learning.mjs';

const origin = 'http://localhost:4177';

async function call(app, path, body, cookie, otherOrigin) {
  const headers = { ...(cookie ? { cookie } : {}), ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(otherOrigin ? { origin: otherOrigin } : {}) };
  const response = await app(new Request(`${origin}${path}`, { method: body === undefined ? 'GET' : 'POST', headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }));
  return { status: response.status, cookie: response.headers.get('set-cookie')?.split(';')[0], body: await response.json() };
}

async function teacher(app) {
  const auth = await call(app, '/api/teacher/login', { password: 'declic-demo' });
  assert.equal(auth.status, 200);
  assert.ok(auth.cookie);
  return auth.cookie;
}

const custom = {
  title: 'Cours test',
  docs: [{ name: 'cours.md', content: 'Contenu privé du cours.' }],
  answers: sample.answers,
  overview: 'Comparer des créneaux compatibles.',
  exercise: sample.exercise,
  assessment: sample.assessment,
};

test('home serves the two role choices and the campus art', async () => {
  const app = await createApp();
  const home = await app(new Request(`${origin}/`));
  const html = await home.text();
  assert.equal(home.status, 200);
  const choices = html.match(/<section class="role-picker"[^>]+>([\s\S]*?)<\/section>/)[1];
  assert.deepEqual([...choices.matchAll(/<strong>([^<]+)<\/strong>/g)].map(match => match[1]), ['Student', 'Teacher']);
  const art = await app(new Request(`${origin}/campus-hero.webp`));
  assert.equal(art.status, 200);
  assert.equal(art.headers.get('content-type'), 'image/webp');
  assert.equal(Buffer.from(await art.arrayBuffer()).toString('ascii', 8, 12), 'WEBP');
});

test('student route serves the application, with the original offline page kept', async () => {
  const app = await createApp();
  const result = await app(new Request(`${origin}/t/algo`));
  assert.equal(result.status, 200);
  assert.match(await result.text(), /Tuteur du cours/);
  const fallback = await app(new Request(`${origin}/apercu.html`));
  assert.equal(fallback.status, 200);
});

test('teacher can review and publish a locally prepared draft without an API key', async () => {
  const app = await createApp();
  const cookie = await teacher(app);
  const designInput = { title: custom.title, docs: custom.docs, answers: custom.answers };
  const draft = await call(app, '/api/teacher/design', designInput, cookie);
  assert.equal(draft.status, 200);
  assert.equal(draft.body.mode, 'local');
  assert.match(draft.body.exercise, /créneaux compatibles/);
  assert.equal(draft.body.assessment.options.length, 3);
  assert.equal((await call(app, '/api/teacher/courses', { ...designInput, ...draft.body }, cookie)).status, 201);
});

test('teacher publication is protected and a student gets only public exercise data', async () => {
  const app = await createApp();
  assert.equal((await call(app, '/api/teacher/courses', custom)).status, 401);
  assert.equal((await call(app, '/api/teacher/login', { password: 'incorrect' })).status, 401);
  const cookie = await teacher(app);
  assert.equal((await call(app, '/api/teacher/courses', custom, `${cookie}x`)).status, 401);
  assert.equal((await call(app, '/api/teacher/courses', custom, cookie, 'https://other.invalid')).status, 403);
  const created = await call(app, '/api/teacher/courses', custom, cookie);
  assert.equal(created.status, 201);
  const result = await call(app, `/api/course?id=${created.body.id}`);
  assert.equal(result.body.title, custom.title);
  assert.deepEqual(Object.keys(result.body).sort(), ['exercise', 'id', 'title']);
});

test('training requires a dialogue turn and both parts of the new-case answer', async () => {
  const app = await createApp();
  const { body: { id } } = await call(app, '/api/sessions', { courseId: 'algo' });
  assert.equal((await call(app, '/api/assessment', { sessionId: id, answer: 1, reason: 2 })).status, 409);
  const turn = await call(app, '/api/chat', { sessionId: id, message: 'Je commence par le gain 10.' });
  assert.equal(turn.body.mode, 'local');
  assert.equal(turn.body.messages.length, 2);
  assert.equal(turn.body.assessment.correct, undefined);
  assert.equal(turn.body.assessment.correctReason, undefined);
  assert.equal(turn.body.assessment.hint, undefined);
  const second = await call(app, '/api/chat', { sessionId: id, message: 'Je compare le plan du 10 avec le plan qui prend les extrémités.' });
  assert.match(second.body.messages.at(-1).text, /Trace deux sélections/);
  const wrong = await call(app, '/api/assessment', { sessionId: id, answer: 1, reason: 0 });
  assert.equal(wrong.body.completed, false);
  assert.ok(wrong.body.hint);
  assert.equal((await call(app, '/api/assessment', { sessionId: id, answer: 1, reason: 2 })).body.completed, true);
  assert.equal((await call(app, `/api/session?id=${id}`)).body.completed, true);
});

test('recurring questions count distinct sessions and publication preserves old versions', async () => {
  const app = await createApp();
  const cookie = await teacher(app);
  const starts = [];
  for (let i = 0; i < 3; i += 1) starts.push((await call(app, '/api/sessions', { courseId: 'algo' })).body);
  const ask = session => call(app, '/api/chat', { sessionId: session.id, message: 'Pourquoi le choix glouton est optimal ?' });
  await ask(starts[0]);
  await ask(starts[0]);
  let dash = (await call(app, '/api/teacher/dashboard', undefined, cookie)).body;
  assert.equal(dash.courses[0].analytics[0].observed, 1);
  assert.equal(dash.courses[0].analytics[0].available, false);
  await Promise.all(starts.slice(1).map(ask));
  dash = (await call(app, '/api/teacher/dashboard', undefined, cookie)).body;
  assert.equal(dash.courses[0].analytics[0].observed, 3);
  assert.equal(dash.courses[0].analytics[0].available, true);
  const draft = { courseId: 'algo', topic: 'greedy', version: 1 };
  assert.equal((await call(app, '/api/teacher/patch', draft)).status, 401);
  const published = await Promise.all([call(app, '/api/teacher/patch', draft, cookie), call(app, '/api/teacher/patch', draft, cookie)]);
  assert.deepEqual(published.map(result => result.status).sort(), [200, 409]);
  const active = (await call(app, '/api/sessions', { courseId: 'algo' })).body;
  assert.equal(active.version, 2);
  assert.match((await ask(active)).body.messages.at(-1).text, /quels créneaux perds-tu/);
  const old = await call(app, `/api/session?id=${starts[0].id}`);
  assert.equal(old.body.version, 1);
  assert.equal((await ask(starts[0])).body.version, 1);
});

test('the demo fixtures produce a publishable proposal and disk state survives a restart', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'declic-'));
  try {
    const stateFile = join(folder, 'state.json');
    let app = await createApp({ stateFile });
    let cookie = await teacher(app);
    assert.equal((await call(app, '/api/teacher/seed', { courseId: 'algo' }, cookie)).body.count, 6);
    await call(app, '/api/teacher/seed', { courseId: 'algo' }, cookie);
    const result = await call(app, '/api/teacher/dashboard', undefined, cookie);
    const repeated = result.body.courses[0].analytics.find(row => row.topic === 'greedy');
    assert.equal(repeated.observed, 0);
    assert.equal(repeated.demonstration, 3);
    assert.equal(repeated.available, true);
    assert.equal((await call(app, '/api/teacher/patch', { courseId: 'algo', topic: 'greedy', version: 1 }, cookie)).body.version, 2);
    app = await createApp({ stateFile });
    cookie = await teacher(app);
    assert.equal((await call(app, '/api/teacher/dashboard', undefined, cookie)).body.courses[0].active.number, 2);
  } finally { await rm(folder, { recursive: true, force: true }); }
});

test('configured model receives teacher sources but no assessment answer key', async () => {
  const requests = [];
  const model = createModel({ apiKey: 'test-only', model: 'test-model', fetcher: async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/chat/completions');
    const payload = JSON.parse(options.body);
    const input = JSON.parse(payload.messages[1].content);
    requests.push(input);
    const output = input.message ? { reply: 'Compare les plans, puis justifie ton calcul.', topic: 'method' } : custom;
    return Response.json({ choices: [{ message: { content: JSON.stringify(output) } }] });
  } });
  const app = await createApp({ model });
  const cookie = await teacher(app);
  assert.equal((await call(app, '/api/teacher/design', custom, cookie)).body.exercise, custom.exercise);
  assert.match(requests[0].docs[0].content, /Contenu privé/);
  const session = (await call(app, '/api/sessions', { courseId: 'algo' })).body;
  const response = await call(app, '/api/chat', { sessionId: session.id, message: 'Quelle est la méthode ?' });
  assert.equal(response.body.mode, 'model');
  assert.equal(requests[1].assessment, undefined);
  assert.equal(requests[1].sources[0].name, 'cours.md');
});
