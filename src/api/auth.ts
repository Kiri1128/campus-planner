import { ApiError } from './errors';
import { requestJson } from './client';
import type { LoginInput, LoginResponse, User, UserResponse } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Проверяет, что значение из ответа сервера действительно похоже на User, и возвращает его уже типизированным. */
function parseUser(raw: unknown): User | null {
  if (!isRecord(raw)) return null;
  const { id, login, name } = raw;
  if (typeof id !== 'string' || typeof login !== 'string' || typeof name !== 'string') return null;
  return { id, login, name };
}

/** POST /auth/login */
export async function signIn(credentials: LoginInput): Promise<LoginResponse> {
  const body = await requestJson({
    method: 'POST',
    path: '/auth/login',
    body: credentials,
    unauthorizedMessage: 'Неверный логин или пароль.',
  });

  if (!isRecord(body) || typeof body.accessToken !== 'string' || body.accessToken === '') {
    throw new ApiError('invalid-response', 'Сервер не вернул токен доступа.');
  }
  const user = parseUser(body.user);
  if (!user) {
    throw new ApiError('invalid-response', 'Сервер вернул некорректные данные пользователя.');
  }

  return {
    accessToken: body.accessToken,
    expiresIn: typeof body.expiresIn === 'number' ? body.expiresIn : 0,
    user,
  };
}

/** GET /auth/me (нужен Bearer-токен). Сервер отвечает { user: {...} }. */
export async function getCurrentUser(token: string): Promise<User> {
  const body = await requestJson({
    method: 'GET',
    path: '/auth/me',
    token,
    unauthorizedMessage: 'Сессия истекла. Войдите снова.',
  });

  const user = isRecord(body) ? parseUser((body as Partial<UserResponse>).user) : null;
  if (!user) {
    throw new ApiError('invalid-response', 'Сервер вернул некорректные данные пользователя.');
  }
  return user;
}
