import { useQuery } from '@tanstack/react-query';
import { getTasks } from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import { requireToken } from './requireToken';
import { tasksKeys } from './queryKeys';

export function useTasksQuery() {
  const { user, accessToken } = useAuth();

  return useQuery({
    queryKey: tasksKeys.list(user?.id),
    queryFn: () => getTasks(requireToken(accessToken)),
    enabled: Boolean(accessToken && user),
  });
}
