// Проверка слоя API, восстановления сессии и поведения TanStack Query на учебном mock-сервере. Запуск: npm test
const assert = require('node:assert');
const http = require('node:http');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { test, before, after } = require('node:test');

const root = path.join(__dirname, '..');
const build = (p) => require(path.join(root, '.test-build', 'src', p));
const { QueryObserver, MutationObserver } = require('@tanstack/react-query');

const authApi = build('api/auth.js');
const tasksApi = build('api/tasks.js');
const client = build('api/client.js');
const { ApiError, isNotFoundError, isUnauthorizedError } = build('api/errors.js');
const { createAppQueryClient, shouldRetry } = build('api/queryClient.js');
const { tasksKeys } = build('features/tasks/queryKeys.js');
const invalidation = build('features/tasks/invalidation.js');
const { requireToken } = build('features/tasks/requireToken.js');
const { restoreSession } = build('auth/restoreSession.js');

const PORT = 3617;
const realFetch = globalThis.fetch;
const calls = [];
let server;
let T1, T2, U1, U2;

before(async () => {
  server = spawn('node', [path.join(root, 'mock-api', 'server.js')], { env: { ...process.env, PORT: String(PORT) } });
  await new Promise((resolve) => server.stdout.once('data', resolve));
  process.env.EXPO_PUBLIC_API_URL = `http://localhost:${PORT}/`; // слэш на конце должен быть убран

  // считаем запросы и запоминаем заголовок авторизации
  globalThis.fetch = (url, init = {}) => {
    calls.push({ method: init.method || 'GET', path: new URL(url).pathname, auth: (init.headers || {}).Authorization });
    return realFetch(url, init);
  };

  const s1 = await authApi.signIn({ login: 'student01', password: 'student123' });
  const s2 = await authApi.signIn({ login: 'student02', password: 'student123' });
  [T1, U1, T2, U2] = [s1.accessToken, s1.user.id, s2.accessToken, s2.user.id];
});

after(() => {
  globalThis.fetch = realFetch;
  server.kill();
});

const countCalls = (method, p) => calls.filter((c) => c.method === method && c.path === p).length;

test('вход: логин обрезается и приводится к нижнему регистру, неверный пароль даёт понятное сообщение', async () => {
  const ok = await authApi.signIn({ login: '  Student01 ', password: 'student123' });
  assert.ok(ok.accessToken.length > 10);
  assert.strictEqual(ok.expiresIn, 43200);
  assert.strictEqual(ok.user.login, 'student01');

  await assert.rejects(() => authApi.signIn({ login: 'student01', password: 'SECRET-WRONG' }), (e) => {
    assert.strictEqual(e.status, 401);
    assert.strictEqual(e.message, 'Неверный логин или пароль.');
    assert.ok(!e.message.includes('SECRET-WRONG'));
    return true;
  });
  assert.deepStrictEqual((await authApi.getCurrentUser(T1)).login, 'student01');
});

test('задачи: полный цикл создания, чтения, изменения и удаления', async () => {
  assert.deepStrictEqual(await tasksApi.getTasks(T1), []);

  const a = await tasksApi.createTask({ title: ' Отчёт ', subject: 'Мобильная разработка', priority: 'high' }, T1);
  assert.strictEqual(a.title, 'Отчёт');
  assert.strictEqual(a.status, 'active');
  assert.strictEqual(a.dueDate, null);
  assert.match(a.id, /^[0-9a-f-]{36}$/);
  const b = await tasksApi.createTask({ title: 'Доклад', subject: 'ИИС', priority: 'low', status: 'completed', dueDate: '2026-10-30' }, T1);

  assert.deepStrictEqual((await tasksApi.getTasks(T1)).map((t) => t.id), [b.id, a.id]); // новые первыми
  assert.deepStrictEqual(await tasksApi.getTaskById(a.id, T1), a);

  await new Promise((r) => setTimeout(r, 15));
  const a2 = await tasksApi.updateTask(a.id, { status: 'completed' }, T1);
  assert.strictEqual(a2.status, 'completed');
  assert.strictEqual(a2.title, 'Отчёт');             // остальные поля не тронуты
  assert.ok(a2.updatedAt > a.updatedAt);
  assert.strictEqual((await tasksApi.updateTask(b.id, { dueDate: null }, T1)).dueDate, null); // null убирает срок

  assert.strictEqual(await tasksApi.deleteTask(b.id, T1), undefined);                        // 204 без тела
  await assert.rejects(() => tasksApi.getTaskById(b.id, T1), (e) => isNotFoundError(e));
  await assert.rejects(() => tasksApi.deleteTask(b.id, T1), (e) => e.status === 404);
  assert.deepStrictEqual((await tasksApi.getTasks(T1)).map((t) => t.id), [a.id]);
});

test('ошибки: пользователю показываются только наши понятные тексты, а не сообщения сервера', async () => {
  const friendly400 = 'Сервер не принял данные. Проверьте введённые значения.';
  const bad = [
    () => tasksApi.createTask({ title: '   ', subject: 'x', priority: 'low' }, T1),
    () => tasksApi.createTask({ title: 'x'.repeat(121), subject: 'x', priority: 'low' }, T1),
    () => tasksApi.createTask({ title: 'x', subject: 'x', priority: 'urgent' }, T1),
    () => tasksApi.createTask({ title: 'x', subject: 'x', priority: 'low', dueDate: '30.10.2026' }, T1),
  ];
  for (const call of bad) {
    await assert.rejects(call, (e) => {
      assert.strictEqual(e.status, 400);
      assert.strictEqual(e.message, friendly400);
      assert.ok(!/title|subject|priority|dueDate|Поле/.test(e.message)); // нет названий полей и технических деталей
      return true;
    });
  }
  await assert.rejects(() => tasksApi.getTaskById('no-such-id', T1), (e) => isNotFoundError(e) && e.message === 'Запись не найдена.');
  await assert.rejects(() => tasksApi.getTasks('bad-token'), (e) => isUnauthorizedError(e) && e.message === 'Сессия истекла. Войдите снова.');
});

test('изоляция пользователей: чужая задача недоступна', async () => {
  const mine = (await tasksApi.getTasks(T1))[0];
  assert.deepStrictEqual(await tasksApi.getTasks(T2), []);
  await assert.rejects(() => tasksApi.getTaskById(mine.id, T2), (e) => e.status === 404);
  await assert.rejects(() => tasksApi.updateTask(mine.id, { status: 'active' }, T2), (e) => e.status === 404);
  await assert.rejects(() => tasksApi.deleteTask(mine.id, T2), (e) => e.status === 404);
});

test('каждый запрос к задачам содержит Bearer-токен; id в адресе экранируется', async () => {
  const taskCalls = calls.filter((c) => c.path.startsWith('/tasks') && c.auth !== undefined);
  assert.ok(taskCalls.length > 10);
  assert.ok(taskCalls.every((c) => /^Bearer .+/.test(c.auth)));
  await assert.rejects(() => client.requestJson({ method: 'GET', path: '/tasks' }), (e) => e.status === 401); // без токена

  await assert.rejects(() => tasksApi.getTaskById('a/b?c', T1), (e) => e.status === 404);
  assert.ok(!calls.some((c) => c.path === '/tasks/a/b'));
});

test('ответы сервера не по контракту дают ошибку, а не падение', async () => {
  const good = { id: '1', title: 't', subject: 's', priority: 'low', status: 'active', dueDate: null, createdAt: 'c', updatedAt: 'u' };
  const odd = http.createServer((req, res) => {
    const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(body); };
    if (req.url === '/tasks') return send(200, JSON.stringify({ items: [good, { ...good, priority: 'urgent' }] }));
    if (req.url === '/tasks/1') return send(200, JSON.stringify(good));                                      // нет обёртки item
    if (req.url === '/tasks/2') return send(200, JSON.stringify({ item: { ...good, dueDate: 5 } }));
    if (req.url === '/tasks/3') return send(200, JSON.stringify({ item: { ...good, updatedAt: undefined } }));
    if (req.url === '/tasks/4') return send(200, 'не json');
    res.writeHead(500); res.end();
  });
  await new Promise((r) => odd.listen(3619, r));
  const saved = process.env.EXPO_PUBLIC_API_URL;
  process.env.EXPO_PUBLIC_API_URL = 'http://localhost:3619';
  try {
    const invalid = (e) => e instanceof ApiError && e.kind === 'invalid-response';
    await assert.rejects(() => tasksApi.getTasks('t'), invalid);
    for (const id of ['1', '2', '3', '4']) await assert.rejects(() => tasksApi.getTaskById(id, 't'), invalid);
    await assert.rejects(() => tasksApi.getTaskById('5', 't'), (e) => e.status === 500 && /временно недоступен/.test(e.message));
  } finally {
    process.env.EXPO_PUBLIC_API_URL = saved;
    odd.close();
  }
});

test('сеть, таймаут и отсутствие адреса', async () => {
  const saved = process.env.EXPO_PUBLIC_API_URL;
  try {
    process.env.EXPO_PUBLIC_API_URL = 'http://localhost:1';
    await assert.rejects(() => tasksApi.getTasks('t'), (e) => e.kind === 'network');

    const silent = http.createServer(() => {});
    await new Promise((r) => silent.listen(3618, r));
    process.env.EXPO_PUBLIC_API_URL = 'http://localhost:3618';
    await assert.rejects(() => client.requestJson({ method: 'GET', path: '/x', timeoutMs: 150 }), (e) => e.kind === 'timeout');
    silent.closeAllConnections?.();
    silent.close();

    delete process.env.EXPO_PUBLIC_API_URL;
    await assert.rejects(() => tasksApi.getTasks('t'), (e) => e.kind === 'config');
  } finally {
    process.env.EXPO_PUBLIC_API_URL = saved;
  }
  assert.strictEqual(requireToken('abc'), 'abc');
  assert.throws(() => requireToken(null), (e) => isUnauthorizedError(e));
});

test('восстановление сессии: 401 удаляет токен, сеть и 500 — нет', async () => {
  const user = { id: '1', login: 'a', name: 'A' };
  const removed = [];
  const deps = (over) => ({
    readToken: async () => 'tok',
    getCurrentUser: async () => user,
    removeToken: async () => { removed.push('x'); },
    ...over,
  });
  assert.strictEqual(await restoreSession(deps({ readToken: async () => null })), null);
  assert.deepStrictEqual(await restoreSession(deps()), { user, accessToken: 'tok' });
  assert.strictEqual(await restoreSession(deps({ getCurrentUser: async () => { throw new ApiError('http', 'x', 401); } })), null);
  assert.strictEqual(removed.length, 1);
  removed.length = 0;
  assert.strictEqual(await restoreSession(deps({ getCurrentUser: async () => { throw new ApiError('network', 'x'); } })), null);
  assert.strictEqual(await restoreSession(deps({ getCurrentUser: async () => { throw new ApiError('http', 'x', 500); } })), null);
  assert.strictEqual(removed.length, 0);
});

test('TanStack Query: повторы, ключи и выход только при 401', async () => {
  assert.strictEqual(shouldRetry(0, new ApiError('network', 'x')), true);
  assert.strictEqual(shouldRetry(1, new ApiError('network', 'x')), false);
  assert.strictEqual(shouldRetry(0, new ApiError('http', 'x', 500)), false);
  assert.strictEqual(shouldRetry(0, new ApiError('http', 'x', 401)), false);
  assert.deepStrictEqual(tasksKeys.list(U1), ['tasks', U1]);
  assert.deepStrictEqual(tasksKeys.detail(U1, 'z'), ['tasks', U1, 'z']);

  let signOuts = 0;
  const qc = createAppQueryClient(() => { signOuts += 1; });
  const settle = (observer) => new Promise((resolve) => {
    const stop = observer.subscribe((r) => { if (r.status !== 'pending') { stop(); resolve(r); } });
  });

  await settle(new QueryObserver(qc, { queryKey: ['a'], queryFn: () => tasksApi.getTasks('bad-token') }));
  assert.strictEqual(signOuts, 1);                                                       // 401 запроса -> выход
  await new MutationObserver(qc, { mutationFn: () => tasksApi.deleteTask('x', 'bad-token') }).mutate().catch(() => {});
  assert.strictEqual(signOuts, 2);                                                       // 401 мутации -> выход

  await new MutationObserver(qc, { mutationFn: () => tasksApi.deleteTask('nope', T1) }).mutate().catch(() => {});
  await new MutationObserver(qc, { mutationFn: () => tasksApi.createTask({ title: '', subject: '', priority: 'low' }, T1) }).mutate().catch(() => {});
  assert.strictEqual(signOuts, 2);                                                       // 404 и 400 выход не вызывают

  const saved = process.env.EXPO_PUBLIC_API_URL;
  process.env.EXPO_PUBLIC_API_URL = 'http://localhost:1';
  await settle(new QueryObserver(qc, { queryKey: ['net'], queryFn: () => tasksApi.getTasks(T1), retry: false }));
  process.env.EXPO_PUBLIC_API_URL = saved;
  assert.strictEqual(signOuts, 2);                                                       // ошибка сети выход не вызывает
  qc.clear();
});

test('TanStack Query: инвалидация обновляет ровно то, что нужно', async () => {
  const qc = createAppQueryClient(() => assert.fail('401 не ожидается'));
  const [target] = await tasksApi.getTasks(T1);

  const listObs = new QueryObserver(qc, { queryKey: tasksKeys.list(U1), queryFn: () => tasksApi.getTasks(T1) });
  const detailObs = new QueryObserver(qc, { queryKey: tasksKeys.detail(U1, target.id), queryFn: () => tasksApi.getTaskById(target.id, T1) });
  const stops = [listObs.subscribe(() => {}), detailObs.subscribe(() => {})];
  await new Promise((r) => setTimeout(r, 150));
  calls.length = 0;
  const listLength = () => listObs.getCurrentResult().data.length;
  const before = listLength();

  // данные свежие (staleTime): повторный запрос берётся из кэша
  await qc.fetchQuery({ queryKey: tasksKeys.list(U1), queryFn: () => tasksApi.getTasks(T1) });
  assert.strictEqual(countCalls('GET', '/tasks'), 0);

  // создание -> обновился список, карточки не тронуты
  await tasksApi.createTask({ title: 'Новая', subject: 'Тест', priority: 'medium' }, T1);
  await invalidation.invalidateAfterCreate(qc, U1);
  assert.strictEqual(countCalls('GET', '/tasks'), 1);
  assert.strictEqual(countCalls('GET', `/tasks/${target.id}`), 0);
  assert.strictEqual(listLength(), before + 1);

  // изменение -> обновились и список, и карточка
  calls.length = 0;
  await tasksApi.updateTask(target.id, { title: 'Изменено' }, T1);
  await invalidation.invalidateAfterUpdate(qc, U1, target.id);
  assert.strictEqual(countCalls('GET', '/tasks'), 1);
  assert.strictEqual(countCalls('GET', `/tasks/${target.id}`), 1);
  assert.strictEqual(detailObs.getCurrentResult().data.title, 'Изменено');

  // удаление -> список обновился, карточка удалённой задачи не перезапрашивается (был бы 404)
  calls.length = 0;
  await tasksApi.deleteTask(target.id, T1);
  await invalidation.invalidateAfterDelete(qc, U1, target.id);
  assert.strictEqual(countCalls('GET', '/tasks'), 1);
  assert.strictEqual(countCalls('GET', `/tasks/${target.id}`), 0);
  assert.ok(!listObs.getCurrentResult().data.some((t) => t.id === target.id));

  // данные разных пользователей не смешиваются, выход очищает кэш
  assert.strictEqual(qc.getQueryData(tasksKeys.list(U2)), undefined);
  qc.clear();
  assert.strictEqual(qc.getQueryData(tasksKeys.list(U1)), undefined);
  stops.forEach((stop) => stop());
});
