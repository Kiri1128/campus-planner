import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import { fontSize, spacing } from '../../theme/spacing';
import { SORT_LABELS, SORT_MODES, SortMode } from '../../types/task';
import Chip from '../ui/Chip';

interface TaskSortBarProps {
  value: SortMode;
  onChange: (mode: SortMode) => void;
}

export default function TaskSortBar({ value, onChange }: TaskSortBarProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>Сортировка</Text>
      {SORT_MODES.map((mode) => (
        <Chip key={mode} label={SORT_LABELS[mode]} selected={value === mode} onPress={() => onChange(mode)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
