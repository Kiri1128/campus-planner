import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, Extrapolation } from 'react-native-reanimated';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useSpringValue, useTimingValue } from '../../hooks/useAnimatedValue';
import { duration, spring } from '../../theme/animation';
import { fontSize, radius, spacing } from '../../theme/spacing';
import { PRIORITY_LABELS, STATUS_LABELS, Task } from '../../types/task';
import { getDueDateLabel, isTaskOverdue } from '../../utils/task';
import AppButton from '../ui/AppButton';
import Badge from '../ui/Badge';
import Collapsible from '../ui/Collapsible';
import StatusCheck from './StatusCheck';

interface TaskCardProps {
  task: Task;
  onOpen: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onToggleStatus: () => void;
}

export default function TaskCard({ task, onOpen, onEdit, onRemove, onToggleStatus }: TaskCardProps) {
  const { colors } = useAppTheme();
  const completed = task.status === 'completed';
  const overdue = isTaskOverdue(task);

  // Раскрыта ли карточка — чисто визуальное состояние интерфейса, после перезапуска не сохраняется.
  const [expanded, setExpanded] = useState(false);

  // Сценарий 1: смена статуса. Источник истины — task.status (контекст задач);
  // SharedValue лишь анимированно «догоняет» его пружиной и не хранит данных о задаче.
  const statusProgress = useSpringValue(completed ? 1 : 0, spring.bouncy);

  // Сценарий 2: раскрытие карточки (withTiming).
  const expandProgress = useTimingValue(expanded ? 1 : 0, duration.normal);

  const cardStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(statusProgress.value, [0, 1], [colors.card, colors.cardCompleted]),
    // у пружины возможен «перелёт» за 1 — для прозрачности обязательно зажимаем значение
    opacity: interpolate(statusProgress.value, [0, 1], [1, 0.7], Extrapolation.CLAMP),
  }));

  const titleStyle = useAnimatedStyle(() => ({
    color: interpolateColor(statusProgress.value, [0, 1], [colors.text, colors.textSecondary]),
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(expandProgress.value, [0, 1], [0, 180], Extrapolation.CLAMP)}deg` }],
  }));

  return (
    <Animated.View
      style={[styles.card, { borderColor: overdue ? colors.danger : colors.border }, cardStyle]}
    >
      <View style={styles.headerRow}>
        <StatusCheck progress={statusProgress} completed={completed} onToggle={onToggleStatus} />
        <Pressable style={styles.titleArea} onPress={onOpen} accessibilityRole="button">
          <Animated.Text
            numberOfLines={1}
            style={[styles.title, titleStyle, completed && styles.titleDone]}
          >
            {task.title}
          </Animated.Text>
        </Pressable>
        <Badge label={PRIORITY_LABELS[task.priority]} color={colors.priority[task.priority]} />
      </View>

      <View style={styles.footerRow}>
        <Text style={[styles.status, { color: overdue ? colors.danger : completed ? colors.success : colors.primary }]}>
          {overdue ? 'Просрочено' : STATUS_LABELS[task.status]}
        </Text>
        <Pressable
          onPress={() => setExpanded((prev) => !prev)}
          hitSlop={8}
          style={styles.moreButton}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
        >
          <Text style={[styles.moreText, { color: colors.primary }]}>{expanded ? 'Свернуть' : 'Подробнее'}</Text>
          <Animated.Text style={[styles.chevron, { color: colors.primary }, chevronStyle]}>▾</Animated.Text>
        </Pressable>
      </View>

      <Collapsible progress={expandProgress} expanded={expanded}>
        <View style={[styles.details, { borderTopColor: colors.border }]}>
          <DetailLine label="Предмет" value={task.subject} />
          <DetailLine label="Срок" value={getDueDateLabel(task)} />
          <View style={styles.actions}>
            <AppButton title="Открыть" variant="secondary" onPress={onOpen} style={styles.actionButton} />
            <AppButton title="Изменить" variant="secondary" onPress={onEdit} style={styles.actionButton} />
            <AppButton title="Удалить" variant="danger" onPress={onRemove} style={styles.actionButton} />
          </View>
        </View>
      </Collapsible>
    </Animated.View>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.detailLine}>
      <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg - 2,
    borderWidth: 1,
    padding: spacing.md - 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
  },
  titleArea: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.md + 1,
    fontWeight: '600',
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  footerRow: {
    marginTop: spacing.sm + 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  status: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  moreText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  chevron: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  details: {
    marginTop: spacing.sm + 2,
    paddingTop: spacing.sm + 2,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  detailLine: {
    flexDirection: 'row',
    marginBottom: spacing.xs + 2,
  },
  detailLabel: {
    width: 70,
    fontSize: fontSize.sm,
  },
  detailValue: {
    flex: 1,
    fontSize: fontSize.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingHorizontal: spacing.xs,
  },
});
