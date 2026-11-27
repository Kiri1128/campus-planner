import { router } from 'expo-router';
import React from 'react';
import { getErrorMessage } from '../../../src/api/errors';
import DraftRestorePrompt from '../../../src/components/task/DraftRestorePrompt';
import TaskForm from '../../../src/components/task/TaskForm';
import Screen from '../../../src/components/ui/Screen';
import { useCreateTaskMutation } from '../../../src/features/tasks/useTaskMutations';
import { useTaskDraft } from '../../../src/hooks/useTaskDraft';
import { CreateTaskInput } from '../../../src/types/task';

export default function NewTaskScreen() {
  const createTask = useCreateTaskMutation();
  const { phase, initialValues, restoreDraft, discardDraft, saveDraft, clearDraft } = useTaskDraft();

  const handleSubmit = (input: CreateTaskInput) => {
    if (createTask.isPending) return; // защита от повторной отправки
    createTask.mutate(input, {
      onSuccess: () => {
        clearDraft(); // черновик больше не нужен: задача создана на сервере
        router.back();
      },
    });
  };

  if (phase === 'checking') {
    return <Screen />;
  }

  if (phase === 'asking') {
    return (
      <Screen>
        <DraftRestorePrompt onRestore={restoreDraft} onDiscard={discardDraft} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <TaskForm
        initialValues={initialValues}
        submitLabel="Создать задачу"
        onSubmit={handleSubmit}
        onChangeValues={saveDraft}
        isSubmitting={createTask.isPending}
        submitError={createTask.error ? getErrorMessage(createTask.error, 'Не удалось создать задачу.') : null}
      />
    </Screen>
  );
}
