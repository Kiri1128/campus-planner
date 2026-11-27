import React from 'react';
import EmptyState from './EmptyState';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ title = 'Не удалось загрузить данные', message, onRetry }: ErrorStateProps) {
  return <EmptyState icon="⚠️" title={title} description={message} actionLabel="Повторить" onAction={onRetry} />;
}
