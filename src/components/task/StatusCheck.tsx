import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useAppTheme } from '../../hooks/useAppTheme';
import { fontSize } from '../../theme/spacing';

interface StatusCheckProps {
  /** 0 — задача активна, 1 — завершена (пружинное значение, поэтому может ненадолго выходить за границы). */
  progress: SharedValue<number>;
  completed: boolean;
  onToggle: () => void;
}

const SIZE = 28;

/** Круглая отметка статуса: при завершении заливается цветом, а галочка «выпрыгивает» пружиной. */
export default function StatusCheck({ progress, completed, onToggle }: StatusCheckProps) {
  const { colors } = useAppTheme();

  const circleStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.card, colors.success]),
    borderColor: interpolateColor(progress.value, [0, 1], [colors.border, colors.success]),
  }));

  const checkStyle = useAnimatedStyle(() => ({
    // слева — зажимаем (масштаб не должен стать отрицательным), справа — разрешаем «перелёт» пружины
    transform: [
      {
        scale: interpolate(progress.value, [0, 1], [0, 1], {
          extrapolateLeft: Extrapolation.CLAMP,
          extrapolateRight: Extrapolation.EXTEND,
        }),
      },
    ],
  }));

  return (
    <Pressable
      onPress={onToggle}
      hitSlop={8}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: completed }}
      accessibilityLabel={completed ? 'Вернуть задачу в активные' : 'Отметить задачу выполненной'}
    >
      <Animated.View style={[styles.circle, circleStyle]}>
        <Animated.Text style={[styles.check, { color: colors.onPrimary }, checkStyle]}>✓</Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    fontSize: fontSize.md,
    fontWeight: '800',
    lineHeight: fontSize.md + 2,
  },
});
