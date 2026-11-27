import React, { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useAppTheme } from '../../hooks/useAppTheme';
import { spring } from '../../theme/animation';
import {
  SWIPE_ACTION_THRESHOLD,
  SWIPE_ACTIVE_OFFSET_X,
  SWIPE_FAIL_OFFSET_Y,
  SWIPE_MAX_TRANSLATE,
} from '../../theme/gesture';
import { fontSize, radius, spacing } from '../../theme/spacing';
import { Task } from '../../types/task';
import { clampSwipeOffset, getSwipeAction } from '../../utils/swipe';
import { confirmDestructive } from '../ui/confirmDialog';
import TaskCard from './TaskCard';

interface SwipeableTaskCardProps {
  task: Task;
  onOpen: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onToggleStatus: () => void;
  /** Над задачей выполняется запрос к серверу: жесты и кнопки блокируются, карточка слегка бледнеет. */
  busy?: boolean;
}

const CARD_RADIUS = radius.lg - 2;

/**
 * Карточка задачи со свайпом: вправо — сменить статус, влево — удалить (после подтверждения).
 * Внутри лежит обычный TaskCard из ЛР №4 со всеми его анимациями.
 */
export default function SwipeableTaskCard({
  task,
  onOpen,
  onEdit,
  onRemove,
  onToggleStatus,
  busy = false,
}: SwipeableTaskCardProps) {
  const { colors } = useAppTheme();
  const completed = task.status === 'completed';

  const translateX = useSharedValue(0); // текущее смещение карточки
  const startX = useSharedValue(0); // смещение в момент начала жеста

  // Эти функции — обычная React-логика. Из обработчиков жеста (UI-поток) их вызывает runOnJS.
  const requestRemove = useCallback(() => {
    confirmDestructive({
      title: 'Удалить задачу?',
      message: `«${task.title}» будет удалена без возможности восстановления.`,
      confirmLabel: 'Удалить',
      onConfirm: onRemove,
    });
  }, [task.title, onRemove]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .enabled(!busy)
        // жест включается только после заметного горизонтального движения — короткий тап остаётся тапом
        .activeOffsetX([-SWIPE_ACTIVE_OFFSET_X, SWIPE_ACTIVE_OFFSET_X])
        // если палец пошёл вверх или вниз — это прокрутка списка, жест уступает
        .failOffsetY([-SWIPE_FAIL_OFFSET_Y, SWIPE_FAIL_OFFSET_Y])
        .onStart(() => {
          startX.value = translateX.value;
        })
        .onUpdate((event) => {
          translateX.value = clampSwipeOffset(startX.value + event.translationX, SWIPE_MAX_TRANSLATE);
        })
        .onEnd((_event, success) => {
          const action = success ? getSwipeAction(translateX.value, SWIPE_ACTION_THRESHOLD) : 'none';

          if (action === 'complete') {
            runOnJS(onToggleStatus)();
          } else if (action === 'remove') {
            runOnJS(requestRemove)();
          }

          // В любом случае карточка пружиной возвращается на место:
          // при недостаточном свайпе — «отмена», при срабатывании — пока открыт диалог.
          translateX.value = withSpring(0, spring.soft);
        }),
    [busy, onToggleStatus, requestRemove, startX, translateX]
  );

  // Карточка двигается вместе с пальцем.
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // Зелёная область под карточкой проявляется при свайпе вправо: чем дальше, тем ярче.
  const completeAreaStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_ACTION_THRESHOLD], [0, 1], Extrapolation.CLAMP),
  }));
  const completeLabelStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(translateX.value, [0, SWIPE_ACTION_THRESHOLD], [0.8, 1.05], Extrapolation.CLAMP) },
    ],
  }));

  // Красная область — при свайпе влево.
  const removeAreaStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-SWIPE_ACTION_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
  }));
  const removeLabelStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(translateX.value, [-SWIPE_ACTION_THRESHOLD, 0], [1.05, 0.8], Extrapolation.CLAMP) },
    ],
  }));

  return (
    <View style={[styles.container, busy && styles.busy]}>
      <Animated.View
        style={[styles.area, styles.areaStart, { backgroundColor: colors.success }, completeAreaStyle]}
      >
        <Animated.Text style={[styles.label, { color: colors.onPrimary }, completeLabelStyle]}>
          {completed ? '↺ Вернуть' : '✓ Выполнить'}
        </Animated.Text>
      </Animated.View>

      <Animated.View style={[styles.area, styles.areaEnd, { backgroundColor: colors.danger }, removeAreaStyle]}>
        <Animated.Text style={[styles.label, { color: colors.onDanger }, removeLabelStyle]}>Удалить ✕</Animated.Text>
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.foreground, { backgroundColor: colors.background }, cardStyle]}>
          <TaskCard
            task={task}
            onOpen={onOpen}
            onEdit={onEdit}
            onRemove={requestRemove}
            onToggleStatus={onToggleStatus}
          />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
  },
  foreground: {
    borderRadius: CARD_RADIUS,
  },
  busy: {
    opacity: 0.6,
    pointerEvents: 'none',
  },
  area: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    pointerEvents: 'none',
  },
  areaStart: {
    alignItems: 'flex-start',
  },
  areaEnd: {
    alignItems: 'flex-end',
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '800',
  },
});
