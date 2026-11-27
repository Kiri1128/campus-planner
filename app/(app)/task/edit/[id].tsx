import { router } from 'expo-router';
import React from 'react';
import { getErrorMessage } from '../../../../src/api/errors';
import TaskForm from '../../../../src/components/task/TaskForm';
import TaskLoadError from '../../../../src/components/task/TaskLoadError';
import LoadingState from '../../../../src/components/ui/LoadingState';
import Screen from '../../../../src/components/ui/Screen';
import { useUpdateTaskMutation } from '../../../../src/features/tasks/useTaskMutations';
import { useTaskFromRoute } from '../../../../src/hooks/useTaskFromRoute';
import { CreateTaskInput } from '../../../../src/types/task';
import { taskToFormValues } from '../../../../src/utils/taskForm';

export default function EditTaskScreen() {
  const { id, query } = useTaskFromRoute();
  const updateTask = useUpdateTaskMutation();

  if (query.isPending) {
    return (
      <Screen>
        <LoadingState label="Загружаем задачу…" />
      </Screen>
    );
  }

  if (query.isError) {
    return (
      <Screen>
        <TaskLoadError error={query.error} onRetry={() => void query.refetch()} />
      </Screen>
    );
  }

  const handleSubmit = (input: CreateTaskInput) => {
    if (updateTask.isPending) return; // защита от повторной отправки
    updateTask.mutate({ id, input }, { onSuccess: () => router.back() });
  };

  return (
    <Screen scroll>
      <TaskForm
        initialValues={taskToFormValues(query.data)}
        submitLabel="Сохранить изменения"
        onSubmit={handleSubmit}
        isSubmitting={updateTask.isPending}
        submitError={updateTask.error ? getErrorMessage(updateTask.error, 'Не удалось сохранить изменения.') : null}
      />
    </Screen>
  );
}
