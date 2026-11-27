/** Параметры маршрутов с динамическим сегментом [id]. */
export type TaskRouteParams = {
  id: string;
};

/** Пути статических маршрутов — в одном месте, чтобы не разбрасывать строки по экранам. */
export const ROUTES = {
  home: '/',
  settings: '/settings',
  newTask: '/task/new',
} as const;

/** Переход к деталям: передаём только идентификатор. */
export function taskDetailsRoute(id: string) {
  return { pathname: '/task/[id]', params: { id } } as const;
}

/** Переход к редактированию: тоже только идентификатор. */
export function taskEditRoute(id: string) {
  return { pathname: '/task/edit/[id]', params: { id } } as const;
}
