import type { QueryClient } from '@tanstack/react-query';
import { tasksKeys } from './queryKeys';

export function invalidateAfterCreate(queryClient: QueryClient, userId: string | undefined): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: tasksKeys.list(userId), exact: true });
}

export async function invalidateAfterUpdate(
  queryClient: QueryClient,
  userId: string | undefined,
  taskId: string
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: tasksKeys.list(userId), exact: true }),
    queryClient.invalidateQueries({ queryKey: tasksKeys.detail(userId, taskId), exact: true }),
  ]);
}

export async function invalidateAfterDelete(
  queryClient: QueryClient,
  userId: string | undefined,
  taskId: string
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: tasksKeys.list(userId), exact: true }),
    queryClient.invalidateQueries({
      queryKey: tasksKeys.detail(userId, taskId),
      exact: true,
      refetchType: 'none',
    }),
  ]);
}
