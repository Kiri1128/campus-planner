/*
 * Учебный mock-сервер с тем же контрактом, что и Campus API (авторизация и задачи):
 *   GET    /health
 *   POST   /auth/login   { login, password } -> 200 { accessToken, expiresIn, user }
 *   GET    /auth/me      -> 200 { user }
 *   GET    /tasks        (?status=active|completed &q=текст) -> 200 { items }
 *   GET    /tasks/:id    -> 200 { item }
 *   POST   /tasks        -> 200 { item }
 *   PATCH  /tasks/:id    -> 200 { item }
 *   DELETE /tasks/:id    -> 204 без тела
 * Все маршруты, кроме /health и /auth/login, требуют заголовок Authorization: Bearer <token>.
 * Ошибки приложения всегда имеют вид { error: '<пояснение>' }; тексты взяты из справочника.
 *
 * Нужен только если реальный API недоступен. Запуск: npm run mock-api
 * Тестовые учётные записи (только для этого mock-сервера): student01 / student123 и student02 / student123.
 * Данные хранятся в памяти: перезапуск сервера удаляет все задачи и делает выданные токены недействительными
 * (так удобно проверять ответ 401 при восстановлении сессии).
 */
const http = require('http');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const EXPIRES_IN = 43200; // 12 часов, как у реального сервера
const PASSWORD = 'student123';
const USERS = [
  { id: '11111111-1111-4111-8111-111111111111', login: 'student01', name: 'Student 01' },
  { id: '33333333-3333-4333-8333-333333333333', login: 'student02', name: 'Student 02' },
];

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['active', 'completed'];

const tokens = new Map(); // token -> { user, expiresAt }
const tasksByUser = new Map(USERS.map((u) => [u.id, []])); // userId -> Task[]

/* ---------- вспомогательное ---------- */

function send(res, status, body) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  };
  if (status === 204) {
    res.writeHead(204, headers);
    return res.end();
  }
  res.writeHead(status, { ...headers, 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

const fail = (res, status, error) => send(res, status, { error });

function readJson(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(undefined);
      }
    });
  });
}

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Строка, не пустая после trim(), не длиннее max (длина по string.length, как на сервере). */
function readTextField(body, name, max) {
  const value = body[name];
  if (typeof value !== 'string') return { error: `Поле ${name} должно быть строкой.` };
  const trimmed = value.trim();
  if (trimmed === '') return { error: `Поле ${name} не должно быть пустым.` };
  if (trimmed.length > max) return { error: `Поле ${name} слишком длинное.` };
  return { value: trimmed };
}

/** Возвращает { user } или { problem } для защищённых маршрутов. */
function authenticate(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return { problem: 'Требуется авторизация.' };
  const entry = tokens.get(header.slice('Bearer '.length));
  if (!entry) return { problem: 'Некорректный токен.' };
  if (entry.expiresAt <= Date.now()) return { problem: 'Срок действия токена истёк.' };
  return { user: entry.user };
}

/* ---------- проверка полей задачи ---------- */

/** partial = true для PATCH: отсутствующие поля пропускаются. */
function validateTask(body, partial) {
  const out = {};

  if (!partial || 'title' in body) {
    const r = readTextField(body, 'title', 120);
    if (r.error) return { error: r.error };
    out.title = r.value;
  }
  if (!partial || 'subject' in body) {
    const r = readTextField(body, 'subject', 80);
    if (r.error) return { error: r.error };
    out.subject = r.value;
  }
  if (!partial || 'priority' in body) {
    if (!PRIORITIES.includes(body.priority)) return { error: 'Недопустимое значение priority.' };
    out.priority = body.priority;
  }
  if ('status' in body) {
    if (!STATUSES.includes(body.status)) return { error: 'Недопустимое значение status.' };
    out.status = body.status;
  }
  if ('dueDate' in body) {
    const d = body.dueDate;
    if (d !== null && !(typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))) {
      return { error: 'dueDate должен быть строкой YYYY-MM-DD или null.' };
    }
    out.dueDate = d;
  }
  return { value: out };
}

/* ---------- маршруты задач ---------- */

async function handleTasks(req, res, url, user) {
  const tasks = tasksByUser.get(user.id);
  const match = /^\/tasks\/([^/]+)$/.exec(url.pathname);
  const id = match ? decodeURIComponent(match[1]) : null;

  if (url.pathname === '/tasks' && req.method === 'GET') {
    const status = url.searchParams.get('status');
    if (status && !STATUSES.includes(status)) return fail(res, 400, 'Недопустимое значение параметра status.');
    const q = (url.searchParams.get('q') || '').trim();
    if (Buffer.byteLength(q, 'utf8') > 48) return fail(res, 400, 'Параметр q должен занимать не более 48 байт в UTF-8.');

    let items = [...tasks];
    if (status) items = items.filter((t) => t.status === status);
    if (q) items = items.filter((t) => `${t.title}\n${t.subject}`.toLowerCase().includes(q.toLowerCase()));
    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return send(res, 200, { items });
  }

  if (url.pathname === '/tasks' && req.method === 'POST') {
    const body = await readJson(req);
    if (!isObject(body)) return fail(res, 400, 'Ожидается JSON-объект в теле запроса.');
    const checked = validateTask(body, false);
    if (checked.error) return fail(res, 400, checked.error);

    const now = new Date().toISOString();
    const item = {
      id: crypto.randomUUID(),
      title: checked.value.title,
      subject: checked.value.subject,
      priority: checked.value.priority,
      status: checked.value.status ?? 'active',
      dueDate: checked.value.dueDate ?? null,
      createdAt: now,
      updatedAt: now,
    };
    tasks.push(item);
    return send(res, 200, { item });
  }

  if (id !== null) {
    const task = tasks.find((t) => t.id === id);

    if (req.method === 'GET') {
      return task ? send(res, 200, { item: task }) : fail(res, 404, 'Запись не найдена.');
    }

    if (req.method === 'PATCH') {
      const body = await readJson(req);
      if (!isObject(body)) return fail(res, 400, 'Ожидается JSON-объект в теле запроса.');
      const checked = validateTask(body, true);
      if (checked.error) return fail(res, 400, checked.error);
      if (!task) return fail(res, 404, 'Запись не найдена.');
      Object.assign(task, checked.value, { updatedAt: new Date().toISOString() });
      return send(res, 200, { item: task });
    }

    if (req.method === 'DELETE') {
      if (!task) return fail(res, 404, 'Запись не найдена.');
      tasks.splice(tasks.indexOf(task), 1);
      return send(res, 204);
    }
  }

  return fail(res, 404, 'Маршрут не найден.');
}

/* ---------- сервер ---------- */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'OPTIONS') return send(res, 204);
  if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, { status: 'ok' });

  if (req.method === 'POST' && url.pathname === '/auth/login') {
    const body = await readJson(req);
    if (!isObject(body)) return fail(res, 400, 'Ожидается JSON-объект в теле запроса.');
    const login = readTextField(body, 'login', 64);
    if (login.error) return fail(res, 400, login.error);
    const password = readTextField(body, 'password', 200);
    if (password.error) return fail(res, 400, password.error);

    // логин приводится к нижнему регистру; для неизвестного логина и неверного пароля ответ одинаков
    const user = USERS.find((u) => u.login === login.value.toLowerCase());
    if (!user || password.value !== PASSWORD) return fail(res, 401, 'Неверный логин или пароль.');

    const accessToken = crypto.randomBytes(24).toString('hex');
    tokens.set(accessToken, { user, expiresAt: Date.now() + EXPIRES_IN * 1000 });
    return send(res, 200, { accessToken, expiresIn: EXPIRES_IN, user });
  }

  // Дальше все маршруты защищены.
  const auth = authenticate(req);
  if (url.pathname === '/auth/me' || url.pathname.startsWith('/tasks')) {
    if (auth.problem) return fail(res, 401, auth.problem);
  }

  if (req.method === 'GET' && url.pathname === '/auth/me') return send(res, 200, { user: auth.user });
  if (url.pathname === '/tasks' || url.pathname.startsWith('/tasks/')) return handleTasks(req, res, url, auth.user);

  return fail(res, 404, 'Маршрут не найден.');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Mock API запущен: http://localhost:${PORT}`);
  console.log('Тестовый вход: student01 / student123 (или student02 / student123)');
});
