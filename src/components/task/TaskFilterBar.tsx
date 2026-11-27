import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../../theme/spacing';
import { StatusFilter, TaskCounts } from '../../types/task';
import Chip from '../ui/Chip';

interface TaskFilterBarProps {
  value: StatusFilter;
  counts: TaskCounts;
  onChange: (filter: StatusFilter) => void;
}

export default function TaskFilterBar({ value, counts, onChange }: TaskFilterBarProps) {
  const options: { filter: StatusFilter; label: string }[] = [
    { filter: 'all', label: `Все (${counts.total})` },
    { filter: 'active', label: `Активные (${counts.active})` },
    { filter: 'completed', label: `Завершённые (${counts.completed})` },
  ];

  return (
    <View style={styles.row}>
      {options.map((option) => (
        <Chip
          key={option.filter}
          label={option.label}
          selected={value === option.filter}
          onPress={() => onChange(option.filter)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
});
