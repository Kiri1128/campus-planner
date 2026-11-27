import { router } from 'expo-router';
import React from 'react';
import { getErrorMessage, isNotFoundError } from '../../api/errors';
import ErrorState from '../ui/ErrorState';
import TaskNotFound from './TaskNotFound';
import { ROUTES } from '../../types/navigation';

interface TaskLoadErrorProps {
  error: unknown;
  onRetry: () => void;
}

export default function TaskLoadError({ error, onRetry }: TaskLoadErrorProps) {
  if (isNotFoundError(error)) {
    return <TaskNotFound onBack={() => router.replace(ROUTES.home)} />;
  }
  return <ErrorState message={getErrorMessage(error, 'Не удалось загрузить задачу.')} onRetry={onRetry} />;
}
