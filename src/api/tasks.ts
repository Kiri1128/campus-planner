import { requestJson } from './client';
import { ApiError } from './errors';
import type { TaskListResponse, TaskResponse } from './types';
import {
  CreateTaskInput,
  Task,
  TASK_PRIORITIES,
  TASK_STATUSES,
  UpdateTaskInput,
} from '../types/task';

const SESSION_EXPIRED = 'Сессия истекла. Войдите снова.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function invalidResponse(): ApiError {
  return new ApiError('invalid-response', 'Сервер вернул некорректные данные задачи.');
}

function parseTask(raw: unknown): Task {
  if (!isRecord(raw)) throw invalidResponse();
  const { id, title, subject, priority, status, dueDate, createdAt, updatedAt } = raw;

  if (
    typeof id !== 'string' ||
    typeof title !== 'string' ||
    typeof subject !== 'string' ||
    !TASK_PRIORITIES.some((value) => value === priority) ||
    !TASK_STATUSES.some((value) => value === status) ||
    (dueDate !== null && typeof dueDate !== 'string') ||
    typeof createdAt !== 'string' ||
    typeof updatedAt !== 'string'
  ) {
    throw invalidResponse();
  }

  return {
    id,
    title,
    subject,
    priority: priority as Task['priority'],
    status: status as Task['status'],
    dueDate,
    createdAt,
    updatedAt,
  };
}

function parseTaskResponse(body: unknown): Task {
  if (!isRecord(body)) throw invalidResponse();
  return parseTask((body as Partial<TaskResponse>).item);
}


function taskPath(id: string): string {
  return `/tasks/${encodeURIComponent(id)}`;
}


export async function getTasks(token: string): Promise<Task[]> {
  const body = await requestJson({ method: 'GET', path: '/tasks', token, unauthorizedMessage: SESSION_EXPIRED });
  if (!isRecord(body) || !Array.isArray((body as Partial<TaskListResponse>).items)) throw invalidResponse();
  const items: unknown[] = (body as { items: unknown[] }).items;
  return items.map(parseTask);
}

export async function getTaskById(id: string, token: string): Promise<Task> {
  const body = await requestJson({ method: 'GET', path: taskPath(id), token, unauthorizedMessage: SESSION_EXPIRED });
  return parseTaskResponse(body);
}

export async function createTask(input: CreateTaskInput, token: string): Promise<Task> {
  const body = await requestJson({
    method: 'POST',
    path: '/tasks',
    body: input,
    token,
    unauthorizedMessage: SESSION_EXPIRED,
  });
  return parseTaskResponse(body);
}

export async function updateTask(id: string, input: UpdateTaskInput, token: string): Promise<Task> {
  const body = await requestJson({
    method: 'PATCH',
    path: taskPath(id),
    body: input,
    token,
    unauthorizedMessage: SESSION_EXPIRED,
  });
  return parseTaskResponse(body);
}

export async function deleteTask(id: string, token: string): Promise<void> {
  await requestJson({ method: 'DELETE', path: taskPath(id), token, unauthorizedMessage: SESSION_EXPIRED });
}
