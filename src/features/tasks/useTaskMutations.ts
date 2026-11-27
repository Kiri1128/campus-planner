import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask, deleteTask, updateTask } from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import { CreateTaskInput, UpdateTaskInput } from '../../types/task';
import { invalidateAfterCreate, invalidateAfterDelete, invalidateAfterUpdate } from './invalidation';
import { requireToken } from './requireToken';

export function useCreateTaskMutation() {
  const { user, accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input, requireToken(accessToken)),
    onSuccess: () => invalidateAfterCreate(queryClient, user?.id),
  });
}

interface UpdateTaskVariables {
  id: string;
  input: UpdateTaskInput;
}

/** Изменение задачи (PATCH /tasks/:id): правка полей и смена статуса. */
export function useUpdateTaskMutation() {
  const { user, accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: UpdateTaskVariables) => updateTask(id, input, requireToken(accessToken)),
    onSuccess: (_task, { id }) => invalidateAfterUpdate(queryClient, user?.id, id),
  });
}

/** Удаление задачи (DELETE /tasks/:id). Переменная мутации — id задачи. */
export function useDeleteTaskMutation() {
  const { user, accessToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTask(id, requireToken(accessToken)),
    onSuccess: (_result, id) => invalidateAfterDelete(queryClient, user?.id, id),
  });
}
