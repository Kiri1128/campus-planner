import type { User } from '../api/types';

/** Ограничения сервера (после удаления пробелов по краям): раздел 4 справочника. */
export const LOGIN_MAX_LENGTH = 64;
export const PASSWORD_MAX_LENGTH = 200;

export interface LoginValues {
  login: string;
  password: string;
}

export type LoginErrors = Partial<Record<keyof LoginValues, string>>;

export const EMPTY_LOGIN_VALUES: LoginValues = { login: '', password: '' };

/**
 * Проверка перед отправкой. Сервер сам удаляет пробелы по краям логина и пароля,
 * поэтому пустоту и длину мы тоже считаем по значению без краевых пробелов.
 */
export function validateLoginValues(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {};
  const login = values.login.trim();
  const password = values.password.trim();

  if (login === '') errors.login = 'Введите логин';
  else if (login.length > LOGIN_MAX_LENGTH) errors.login = `Логин не длиннее ${LOGIN_MAX_LENGTH} символов`;

  if (password === '') errors.password = 'Введите пароль';
  else if (password.length > PASSWORD_MAX_LENGTH) errors.password = `Пароль не длиннее ${PASSWORD_MAX_LENGTH} символов`;

  return errors;
}

/** Имя для показа в интерфейсе: name, а если оно пустое — login. */
export function getUserDisplayName(user: User | null): string {
  if (!user) return 'Пользователь';
  return user.name.trim() || user.login.trim() || 'Пользователь';
}
