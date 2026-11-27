import { useLocalSearchParams } from 'expo-router';
import { useTaskQuery } from '../features/tasks/useTaskQuery';
import { TaskRouteParams } from '../types/navigation';

/** Достаёт id из маршрута и загружает задачу с сервера (useQuery). */
export function useTaskFromRoute() {
  const { id } = useLocalSearchParams<TaskRouteParams>();
  const query = useTaskQuery(id);
  return { id, query };
}
