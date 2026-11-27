import React from 'react';
import EmptyState from '../ui/EmptyState';

export default function TaskNotFound({ onBack }: { onBack: () => void }) {
  return (
    <EmptyState
      icon="🤷"
      title="Задача не найдена"
      description="Возможно, она была удалена."
      actionLabel="Назад к списку"
      onAction={onBack}
    />
  );
}
