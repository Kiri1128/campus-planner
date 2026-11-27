import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import { fontSize, spacing } from '../../theme/spacing';
import { PRIORITY_LABELS, STATUS_LABELS, Task } from '../../types/task';
import { formatDateTime } from '../../utils/date';
import { getDueDateLabel, isTaskOverdue } from '../../utils/task';
import Badge from '../ui/Badge';

function DetailRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: valueColor ?? colors.text }]}>{value}</Text>
    </View>
  );
}

export default function TaskDetails({ task }: { task: Task }) {
  const { colors } = useAppTheme();
  const overdue = isTaskOverdue(task);

  return (
    <View>
      <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>
      <View style={styles.badges}>
        <Badge label={PRIORITY_LABELS[task.priority]} color={colors.priority[task.priority]} />
        <Badge
          label={STATUS_LABELS[task.status]}
          color={task.status === 'completed' ? colors.success : colors.primary}
        />
        {overdue ? <Badge label="Просрочена" color={colors.danger} /> : null}
      </View>

      <DetailRow label="Предмет" value={task.subject} />
      <DetailRow
        label="Срок"
        value={getDueDateLabel(task)}
        valueColor={overdue ? colors.danger : undefined}
      />
      <DetailRow label="Создана" value={formatDateTime(task.createdAt)} />
      <DetailRow label="Изменена" value={formatDateTime(task.updatedAt)} />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: fontSize.xl,
    fontWeight: '700',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md - 4,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  rowLabel: {
    width: 90,
    fontSize: fontSize.sm + 1,
  },
  rowValue: {
    flexShrink: 1,
    fontSize: fontSize.sm + 1,
  },
});
