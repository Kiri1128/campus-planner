export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

/** Задача в том виде, в котором её хранит и отдаёт сервер. */
export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  /** Срок в формате YYYY-MM-DD или null, если срока нет. */
  dueDate: string | null;
  /** Время создания и последнего изменения: строки ISO 8601 в UTC. */
  createdAt: string;
  updatedAt: string;
}

/** Тело POST /tasks. id, createdAt, updatedAt выставляет сервер. */
export interface CreateTaskInput {
  title: string;
  subject: string;
  priority: TaskPriority;
  status?: TaskStatus;
  dueDate?: string | null;
}

/** Тело PATCH /tasks/:id: передаются только изменяемые поля; dueDate: null убирает срок. */
export type UpdateTaskInput = Partial<CreateTaskInput>;

/** Значения полей формы (все — строки, как в TextInput). */
export type TaskFormValues = Pick<CreateTaskInput, 'title' | 'subject' | 'priority'> & {
  dueDate: string;
};

export type TaskFormField = 'title' | 'subject' | 'dueDate';
export type TaskFormErrors = Partial<Record<TaskFormField, string>>;

export type StatusFilter = TaskStatus | 'all';

/** Порядок задач в списке: по приоритету или по ближайшему сроку. */
export type SortMode = 'priority' | 'dueDate';

export const SORT_MODES: readonly SortMode[] = ['priority', 'dueDate'];

export const SORT_LABELS: Record<SortMode, string> = {
  priority: 'По приоритету',
  dueDate: 'По сроку',
};

export interface TaskCounts {
  total: number;
  active: number;
  completed: number;
}

export const TASK_PRIORITIES: readonly TaskPriority[] = ['low', 'medium', 'high'];
export const TASK_STATUSES: readonly TaskStatus[] = ['active', 'completed'];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  active: 'Активна',
  completed: 'Завершена',
};
