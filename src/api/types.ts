/*
 * Типы JSON на границе клиента и сервера Campus API (разделы 3–4 справочника).
 * Сами типы задач (Task, CreateTaskInput, UpdateTaskInput) лежат в src/types/task.ts:
 * они описывают то, что приходит с сервера, и используются во всём приложении.
 */

import type { Task } from '../types/task';

export interface User {
  id: string;
  login: string;
  name: string;
}

export interface LoginInput {
  login: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  /** Срок жизни токена в секундах (43200 = 12 часов). Продления и refresh-токена нет. */
  expiresIn: number;
  user: User;
}

export interface UserResponse {
  user: User;
}

/** Форма ошибок приложения. Основную логику строим по HTTP-статусу, а error — пояснение для пользователя. */
export interface ApiErrorResponse {
  error: string;
}

export interface HealthResponse {
  status: 'ok';
}

/** GET /tasks */
export interface TaskListResponse {
  items: Task[];
}

/** GET /tasks/:id, POST /tasks, PATCH /tasks/:id */
export interface TaskResponse {
  item: Task;
}
