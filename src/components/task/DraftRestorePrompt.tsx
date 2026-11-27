import React from 'react';
import { StyleSheet } from 'react-native';
import { spacing } from '../../theme/spacing';
import AppButton from '../ui/AppButton';
import EmptyState from '../ui/EmptyState';

interface DraftRestorePromptProps {
  onRestore: () => void;
  onDiscard: () => void;
}

export default function DraftRestorePrompt({ onRestore, onDiscard }: DraftRestorePromptProps) {
  return (
    <EmptyState
      icon="📝"
      title="Найден черновик"
      description="Вы начали создавать задачу, но не завершили. Восстановить введённые данные?"
    >
      <AppButton title="Восстановить черновик" onPress={onRestore} style={styles.first} />
      <AppButton title="Начать заново" variant="secondary" onPress={onDiscard} style={styles.second} />
    </EmptyState>
  );
}

const styles = StyleSheet.create({
  first: {
    marginTop: spacing.lg,
    alignSelf: 'stretch',
  },
  second: {
    marginTop: spacing.sm + 4,
    alignSelf: 'stretch',
  },
});
