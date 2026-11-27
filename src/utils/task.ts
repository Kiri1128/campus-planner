import {
  PRIORITY_WEIGHT,
  SortMode,
  StatusFilter,
  Task,
  TaskCounts,
  TaskStatus,
} from '../types/task';
import { fromApiDate, parseApiDate, startOfDay } from './date';
import { clamp01 } from './math';


export function getNextStatus(status: TaskStatus): TaskStatus {
  return status === 'active' ? 'completed' : 'active';
}


export function countTasksByStatus(tasks: readonly Task[]): TaskCounts {
  let active = 0;
  let completed = 0;
  for (const task of tasks) {
    if (task.status === 'completed') completed += 1;
    else active += 1;
  }
  return { total: tasks.length, active, completed };
}


export function getCompletionRatio(counts: TaskCounts): number {
  if (counts.total <= 0) return 0;
  return clamp01(counts.completed / counts.total);
}

function comparePriorityThenNewest(a: Task, b: Task): number {
  const byPriority = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
  if (byPriority !== 0) return byPriority;
  return b.createdAt.localeCompare(a.createdAt);
}

export function sortTasksByPriority(tasks: readonly Task[]): Task[] {
  return [...tasks].sort(comparePriorityThenNewest);
}

export function sortTasksByDueDate(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const byStatus = Number(a.status === 'completed') - Number(b.status === 'completed');
    if (byStatus !== 0) return byStatus;

    if (a.dueDate !== b.dueDate) {
      if (a.dueDate === null) return 1;
      if (b.dueDate === null) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    }
    return comparePriorityThenNewest(a, b);
  });
}

export function sortTasks(tasks: readonly Task[], mode: SortMode): Task[] {
  return mode === 'dueDate' ? sortTasksByDueDate(tasks) : sortTasksByPriority(tasks);
}

export function filterTasksByStatus(tasks: readonly Task[], filter: StatusFilter): Task[] {
  if (filter === 'all') return [...tasks];
  return tasks.filter((task) => task.status === filter);
}

export function filterTasks(tasks: readonly Task[], query: string): Task[] {
  const normalized = query.trim().toLowerCase();
  if (normalized === '') return [...tasks];
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(normalized) || task.subject.toLowerCase().includes(normalized)
  );
}


export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.status === 'completed' || task.dueDate === null) return false;
  const due = parseApiDate(task.dueDate);
  if (!due) return false;
  return due.getTime() < startOfDay(now).getTime();
}

export function getDueDateLabel(task: Pick<Task, 'dueDate'>): string {
  if (task.dueDate === null) return 'не указан';
  return fromApiDate(task.dueDate) || 'не указан';
}
