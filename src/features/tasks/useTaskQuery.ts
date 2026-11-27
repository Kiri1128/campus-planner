import { useQuery } from '@tanstack/react-query';
import { getTaskById } from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import { requireToken } from './requireToken';
import { tasksKeys } from './queryKeys';

export function useTaskQuery(id: string) {
  const { user, accessToken } = useAuth();

  return useQuery({
    queryKey: tasksKeys.detail(user?.id, id),
    queryFn: () => getTaskById(id, requireToken(accessToken)),
    enabled: Boolean(accessToken && user && id),
  });
}
