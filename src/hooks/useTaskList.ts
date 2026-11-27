import { useCallback, useMemo, useState } from 'react';
import { getErrorMessage } from '../api/errors';
import { useTasksQuery } from '../features/tasks/useTasksQuery';
import { SortMode, StatusFilter, Task, TaskCounts } from '../types/task';
import { countTasksByStatus, filterTasks, filterTasksByStatus, sortTasks } from '../utils/task';

export interface UseTaskListResult {
  visibleTasks: Task[];
  counts: TaskCounts;
  query: string;
  setQuery: (query: string) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (filter: StatusFilter) => void;
  sortMode: SortMode;
  setSortMode: (mode: SortMode) => void;
  resetFilters: () => void;
  /** Первая загрузка: данных ещё нет. */
  isLoading: boolean;
  /** Ошибка первой загрузки (данных нет, показываем экран ошибки с кнопкой «Повторить»). */
  loadError: string | null;
  /** Ошибка обновления: прежний список остаётся на экране, сверху показывается баннер. */
  refreshError: string | null;
  /** Идёт обновление свайпом вниз (pull-to-refresh). */
  isRefreshing: boolean;
  onRefresh: () => void;
  retry: () => void;
}

const NO_TASKS: readonly Task[] = [];

/**
 * Серверный список задач (useQuery) + локальное состояние поиска и фильтра.
 * Серверные данные берутся из кэша TanStack Query и нигде не дублируются в состоянии.
 */
export function useTaskList(): UseTaskListResult {
  const tasksQuery = useTasksQuery();
  const { data, error, isError, isFetching, isPending, refetch } = tasksQuery;
  const tasks = data ?? NO_TASKS;

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('priority');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const counts = useMemo(() => countTasksByStatus(tasks), [tasks]);

  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(filterTasksByStatus(tasks, statusFilter), query), sortMode),
    [tasks, statusFilter, query, sortMode]
  );

  const resetFilters = useCallback(() => {
    setQuery('');
    setStatusFilter('all');
  }, []);

  // Спиннер pull-to-refresh показываем только когда пользователь сам потянул список,
  // а не при каждом фоновом обновлении после мутации.
  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    refetch().finally(() => setIsRefreshing(false));
  }, [refetch]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const hasData = data !== undefined;

  return {
    visibleTasks,
    counts,
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    sortMode,
    setSortMode,
    resetFilters,
    isLoading: !hasData && (isPending || isFetching),
    loadError: !hasData && isError && !isFetching ? getErrorMessage(error, 'Не удалось загрузить задачи.') : null,
    refreshError: hasData && isError ? getErrorMessage(error, 'Не удалось обновить список.') : null,
    isRefreshing,
    onRefresh,
    retry,
  };
}
