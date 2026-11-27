import { router } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';
import { getErrorMessage } from '../../../src/api/errors';
import TaskDetails from '../../../src/components/task/TaskDetails';
import TaskLoadError from '../../../src/components/task/TaskLoadError';
import AppButton from '../../../src/components/ui/AppButton';
import ErrorBanner from '../../../src/components/ui/ErrorBanner';
import { confirmDestructive } from '../../../src/components/ui/confirmDialog';
import LoadingState from '../../../src/components/ui/LoadingState';
import Screen from '../../../src/components/ui/Screen';
import { useDeleteTaskMutation, useUpdateTaskMutation } from '../../../src/features/tasks/useTaskMutations';
import { useTaskFromRoute } from '../../../src/hooks/useTaskFromRoute';
import { spacing } from '../../../src/theme/spacing';
import { taskEditRoute } from '../../../src/types/navigation';
import { getNextStatus } from '../../../src/utils/task';

export default function TaskDetailsScreen() {
  const { id, query } = useTaskFromRoute();
  const updateTask = useUpdateTaskMutation();
  const deleteTask = useDeleteTaskMutation();

  // Задача удалена на сервере: пока экран закрывается, ничего не показываем
  // (иначе мелькнуло бы «Задача не найдена»).
  if (deleteTask.isSuccess) {
    return <Screen />;
  }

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

  const task = query.data;

  // Удаление необратимо, поэтому всегда спрашиваем подтверждение (как и при свайпе в списке).
  const handleRemove = () => {
    confirmDestructive({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена без возможности восстановления.`,
      confirmLabel: 'Удалить',
      onConfirm: () => deleteTask.mutate(id, { onSuccess: () => router.back() }),
    });
  };

  const isBusy = updateTask.isPending || deleteTask.isPending;
  const actionError = updateTask.error ?? deleteTask.error;

  return (
    <Screen scroll>
      {actionError ? <ErrorBanner message={getErrorMessage(actionError, 'Не удалось выполнить действие.')} /> : null}

      <TaskDetails task={task} />

      <AppButton
        title={
          updateTask.isPending ? 'Сохранение…' : task.status === 'active' ? 'Отметить выполненной' : 'Вернуть в активные'
        }
        onPress={() => updateTask.mutate({ id, input: { status: getNextStatus(task.status) } })}
        disabled={isBusy}
        style={styles.firstButton}
      />
      <AppButton
        title="Редактировать"
        variant="secondary"
        onPress={() => router.push(taskEditRoute(id))}
        disabled={isBusy}
        style={styles.button}
      />
      <AppButton
        title={deleteTask.isPending ? 'Удаление…' : 'Удалить задачу'}
        variant="danger"
        onPress={handleRemove}
        disabled={isBusy}
        style={styles.button}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  firstButton: {
    marginTop: spacing.lg,
  },
  button: {
    marginTop: spacing.sm + 4,
  },
});
