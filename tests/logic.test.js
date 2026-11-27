// Проверка чистой логики приложения (без телефона и без сервера). Запуск: npm test
const assert = require('node:assert');
const { test } = require('node:test');
const path = require('node:path');

const build = (p) => require(path.join(__dirname, '..', '.test-build', 'src', p));
const date = build('utils/date.js');
const tasks = build('utils/task.js');
const form = build('utils/taskForm.js');
const swipe = build('utils/swipe.js');
const math = build('utils/math.js');
const auth = build('utils/auth.js');

const mk = (o) => ({
  id: 'x', title: 'T', subject: 'S', priority: 'low', status: 'active', dueDate: null,
  createdAt: '2026-10-01T00:00:00.000Z', updatedAt: '2026-10-01T00:00:00.000Z', ...o,
});
const ids = (list) => list.map((t) => t.id);

test('даты: перевод между «ДД.ММ.ГГГГ» и форматом сервера «ГГГГ-ММ-ДД»', () => {
  assert.strictEqual(date.toApiDate('30.10.2026'), '2026-10-30');
  assert.strictEqual(date.toApiDate(''), null);
  assert.strictEqual(date.toApiDate('31.02.2026'), null);          // несуществующая дата
  assert.strictEqual(date.fromApiDate('2026-10-30'), '30.10.2026');
  assert.strictEqual(date.fromApiDate('2026-02-31'), '');
  for (const d of ['01.01.2026', '29.02.2028', '31.12.2026']) {
    assert.strictEqual(date.fromApiDate(date.toApiDate(d)), d);
  }
});

test('просрочка: срок «сегодня» ещё не просрочен, завершённые и без срока не просрочены', () => {
  const now = new Date(2026, 9, 8, 12, 0);
  assert.strictEqual(tasks.isTaskOverdue(mk({ dueDate: '2026-10-07' }), now), true);
  assert.strictEqual(tasks.isTaskOverdue(mk({ dueDate: '2026-10-08' }), now), false);
  assert.strictEqual(tasks.isTaskOverdue(mk({ dueDate: '2026-10-07', status: 'completed' }), now), false);
  assert.strictEqual(tasks.isTaskOverdue(mk({ dueDate: null }), now), false);
  assert.strictEqual(tasks.getDueDateLabel(mk({ dueDate: '2026-10-30' })), '30.10.2026');
  assert.strictEqual(tasks.getDueDateLabel(mk({ dueDate: null })), 'не указан');
});

test('форма: преобразование в тело запроса и обратно', () => {
  assert.deepStrictEqual(
    form.formValuesToInput({ title: ' A ', subject: ' B ', priority: 'low', dueDate: '30.10.2026' }),
    { title: 'A', subject: 'B', priority: 'low', dueDate: '2026-10-30' }
  );
  assert.strictEqual(form.formValuesToInput({ title: 'A', subject: 'B', priority: 'low', dueDate: '' }).dueDate, null);
  assert.strictEqual(form.taskToFormValues(mk({ dueDate: '2026-10-30' })).dueDate, '30.10.2026');
  assert.strictEqual(form.taskToFormValues(mk({ dueDate: null })).dueDate, '');
});

test('форма: проверка полей и ограничения сервера (название до 120, предмет до 80)', () => {
  const ok = { title: 'a', subject: 'b', priority: 'low', dueDate: '' };
  assert.deepStrictEqual(form.validateTaskForm(ok), {});
  assert.deepStrictEqual(Object.keys(form.validateTaskForm(form.EMPTY_FORM_VALUES)).sort(), ['subject', 'title']);
  assert.deepStrictEqual(form.validateTaskForm({ ...ok, title: 'a'.repeat(120), subject: 'b'.repeat(80) }), {});
  assert.ok(form.validateTaskForm({ ...ok, title: 'a'.repeat(121) }).title);
  assert.ok(form.validateTaskForm({ ...ok, subject: 'b'.repeat(81) }).subject);
  assert.deepStrictEqual(form.validateTaskForm({ ...ok, title: ' ' + 'a'.repeat(120) + ' ' }), {}); // пробелы по краям не считаются
  assert.ok(form.validateTaskForm({ ...ok, dueDate: '99.99.2026' }).dueDate);
});

test('сортировка по приоритету и по сроку (собственная функция), исходный массив не меняется', () => {
  const list = [
    mk({ id: 'noDate-high', priority: 'high' }),
    mk({ id: 'late', dueDate: '2026-12-01', priority: 'low' }),
    mk({ id: 'soon', dueDate: '2026-10-10', priority: 'low' }),
    mk({ id: 'soon-high', dueDate: '2026-10-10', priority: 'high' }),
    mk({ id: 'done-early', dueDate: '2026-09-01', status: 'completed' }),
  ];
  const before = ids(list);

  assert.deepStrictEqual(ids(tasks.sortTasksByDueDate(list)),
    ['soon-high', 'soon', 'late', 'noDate-high', 'done-early']);   // активные по сроку, без срока позже, завершённые последними
  assert.deepStrictEqual(ids(tasks.sortTasksByPriority(list)).slice(0, 2).sort(), ['noDate-high', 'soon-high']);
  assert.deepStrictEqual(ids(tasks.sortTasks(list, 'dueDate')), ids(tasks.sortTasksByDueDate(list)));
  assert.deepStrictEqual(ids(tasks.sortTasks(list, 'priority')), ids(tasks.sortTasksByPriority(list)));
  assert.deepStrictEqual(ids(list), before);
});

test('подсчёт, прогресс, фильтр и поиск', () => {
  const list = [
    mk({ id: '1' }), mk({ id: '2', status: 'completed' }),
    mk({ id: '3', title: 'Лабораторная', subject: 'Мобильная разработка' }),
  ];
  assert.deepStrictEqual(tasks.countTasksByStatus(list), { total: 3, active: 2, completed: 1 });
  assert.strictEqual(tasks.getCompletionRatio({ total: 0, active: 0, completed: 0 }), 0);
  assert.strictEqual(tasks.getCompletionRatio({ total: 4, active: 3, completed: 1 }), 0.25);
  assert.strictEqual(tasks.getCompletionRatio({ total: 2, active: 0, completed: 5 }), 1);
  assert.strictEqual(math.clamp01(NaN), 0);
  assert.deepStrictEqual(ids(tasks.filterTasksByStatus(list, 'completed')), ['2']);
  assert.deepStrictEqual(ids(tasks.filterTasks(list, 'ЛАБОРАТ')), ['3']);
  assert.deepStrictEqual(ids(tasks.filterTasks(list, 'мобильная')), ['3']);
  assert.strictEqual(tasks.filterTasks(list, '   ').length, 3);
  assert.strictEqual(tasks.getNextStatus('active'), 'completed');
});

test('свайп: ограничение смещения и порог срабатывания', () => {
  assert.strictEqual(swipe.clampSwipeOffset(500, 128), 128);
  assert.strictEqual(swipe.clampSwipeOffset(-500, 128), -128);
  assert.strictEqual(swipe.getSwipeAction(88, 88), 'complete');
  assert.strictEqual(swipe.getSwipeAction(87, 88), 'none');
  assert.strictEqual(swipe.getSwipeAction(-88, 88), 'remove');
  assert.strictEqual(swipe.getSwipeAction(12, 88), 'none');
});

test('вход: проверка полей и имя пользователя', () => {
  assert.deepStrictEqual(auth.validateLoginValues({ login: '', password: '' }), { login: 'Введите логин', password: 'Введите пароль' });
  assert.deepStrictEqual(auth.validateLoginValues({ login: '  ', password: '  ' }), { login: 'Введите логин', password: 'Введите пароль' });
  assert.deepStrictEqual(auth.validateLoginValues({ login: 'a'.repeat(64), password: 'b'.repeat(200) }), {});
  assert.ok(auth.validateLoginValues({ login: 'a'.repeat(65), password: 'b' }).login);
  assert.ok(auth.validateLoginValues({ login: 'a', password: 'b'.repeat(201) }).password);
  assert.strictEqual(auth.getUserDisplayName({ id: '1', login: 'iv', name: ' Иван ' }), 'Иван');
  assert.strictEqual(auth.getUserDisplayName({ id: '1', login: 'iv', name: '  ' }), 'iv');
  assert.strictEqual(auth.getUserDisplayName(null), 'Пользователь');
});
