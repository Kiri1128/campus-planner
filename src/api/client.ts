import { getApiBaseUrl } from './config';
import { ApiError } from './errors';

const DEFAULT_TIMEOUT_MS = 15000;

interface RequestOptions {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  body?: unknown;
  token?: string;
  unauthorizedMessage?: string;
  timeoutMs?: number;
}

function messageForStatus(status: number): string {
  if (status === 401) return 'Требуется авторизация.';
  if (status === 404) return 'Запись не найдена.';
  if (status >= 500) return 'Сервер временно недоступен. Попробуйте позже.';
  if (status === 400 || status === 422) return 'Сервер не принял данные. Проверьте введённые значения.';
  return `Не удалось выполнить запрос (код ${status}).`;
}

export async function requestJson(options: RequestOptions): Promise<unknown> {
  const { method, path, body, token, unauthorizedMessage, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
  const url = `${getApiBaseUrl()}${path}`;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;


  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });


    if (!response.ok) {
      const message =
        response.status === 401 && unauthorizedMessage ? unauthorizedMessage : messageForStatus(response.status);
      throw new ApiError('http', message, response.status);
    }

    if (response.status === 204) return undefined; // у 204 нет тела: response.json() вызывать нельзя

    try {
      return await response.json();
    } catch (error) {
      if (controller.signal.aborted) throw error; // это таймаут, обработаем ниже
      throw new ApiError('invalid-response', 'Сервер вернул некорректный ответ.');
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (controller.signal.aborted) {
      throw new ApiError('timeout', 'Сервер не отвечает. Проверьте подключение и попробуйте снова.');
    }
    throw new ApiError('network', 'Не удалось подключиться к серверу. Проверьте интернет и адрес API.');
  } finally {
    clearTimeout(timer);
  }
}
