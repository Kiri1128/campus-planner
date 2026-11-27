import type { User } from '../api/types';
import { isUnauthorizedError } from '../api/errors';

export interface Session {
  user: User;
  accessToken: string;
}

interface RestoreSessionDeps {
  readToken: () => Promise<string | null>;
  getCurrentUser: (token: string) => Promise<User>;
  removeToken: () => Promise<void>;
}

/**
 * Восстановление сессии при запуске приложения.
 *  - токена нет → пользователь не вошёл;
 *  - токен есть и /auth/me вернул пользователя → сессия восстановлена;
 *  - /auth/me ответил 401 → токен недействителен, удаляем его;
 *  - другая ошибка (нет сети, сервер упал) → токен НЕ удаляем: он может быть ещё действителен,
 *    просто в этот запуск проверить его не удалось.
 *
 * Зависимости передаются параметром, поэтому функцию можно проверить без телефона и без сервера.
 */
export async function restoreSession(deps: RestoreSessionDeps): Promise<Session | null> {
  const token = await deps.readToken();
  if (!token) return null;

  try {
    const user = await deps.getCurrentUser(token);
    return { user, accessToken: token };
  } catch (error) {
    if (isUnauthorizedError(error)) {
      try {
        await deps.removeToken();
      } catch {
        console.warn('Не удалось удалить недействительный токен.');
      }
    }
    return null;
  }
}
