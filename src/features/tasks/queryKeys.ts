
export const tasksKeys = {
  /** Список задач: ['tasks', userId] */
  list: (userId: string | undefined) => ['tasks', userId] as const,
  /** Одна задача: ['tasks', userId, taskId] */
  detail: (userId: string | undefined, taskId: string) => ['tasks', userId, taskId] as const,
};
