import { ApiError } from './errors';

/**
 * Базовый адрес API берётся из переменной окружения EXPO_PUBLIC_API_URL (файл .env).
 * Expo подставляет её в код при сборке, поэтому обращение должно быть именно process.env.EXPO_PUBLIC_API_URL.
 */
export function getApiBaseUrl(): string {
  const raw = process.env.EXPO_PUBLIC_API_URL;
  if (!raw || raw.trim() === '') {
    throw new ApiError(
      'config',
      'Не задан адрес API. Укажите EXPO_PUBLIC_API_URL в файле .env и перезапустите приложение (npx expo start -c).'
    );
  }
  return raw.trim().replace(/\/+$/, ''); // убираем «/» в конце, чтобы не получить «//auth/login»
}
