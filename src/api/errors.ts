/** Что именно пошло не так при обращении к серверу. */
export type ApiErrorKind = 'config' | 'network' | 'timeout' | 'http' | 'invalid-response';

/**
 * Ошибка работы с API. Поле message уже написано для пользователя (по-русски),
 * его можно показывать в интерфейсе как есть. Пароли и токены в сообщения не попадают.
 */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message);
    Object.setPrototypeOf(this, ApiError.prototype);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

/** Сервер ответил 401: токен недействителен (или неверны логин и пароль при входе). */
export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.kind === 'http' && error.status === 401;
}

/** Сервер ответил 404: записи нет (или она чужая). */
export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.kind === 'http' && error.status === 404;
}

export function getErrorMessage(error: unknown, fallback = 'Что-то пошло не так. Попробуйте ещё раз.'): string {
  return error instanceof ApiError ? error.message : fallback;
}
