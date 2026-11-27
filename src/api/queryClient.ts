import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError, isUnauthorizedError } from './errors';

/**
 * Повторять запрос имеет смысл только при сбое связи (нет сети, таймаут), и то один раз.
 * Ответ сервера (400, 401, 404, 500) от повтора не изменится, поэтому ошибку показываем сразу.
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  const isConnectionProblem = error instanceof ApiError && (error.kind === 'network' || error.kind === 'timeout');
  return isConnectionProblem && failureCount < 1;
}

/**
 * Создаёт QueryClient приложения. onUnauthorized вызывается, когда ЛЮБОЙ запрос или мутация
 * получили ответ 401: так сессия завершается в одном месте, а не в каждом экране.
 * Сетевые ошибки, 400 и 500 выход не вызывают: они показываются как ошибка запроса.
 */
export function createAppQueryClient(onUnauthorized: () => void): QueryClient {
  const handleError = (error: unknown) => {
    if (isUnauthorizedError(error)) onUnauthorized();
  };

  return new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        staleTime: 30_000, // 30 секунд данные считаются свежими: список не перезапрашивается при каждом показе экрана
      },
      mutations: {
        retry: false, // повтор создания мог бы породить дубликат задачи
      },
    },
  });
}
