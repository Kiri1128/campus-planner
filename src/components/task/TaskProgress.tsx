import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';
import { useTimingValue } from '../../hooks/useAnimatedValue';
import { useAppTheme } from '../../hooks/useAppTheme';
import { duration } from '../../theme/animation';
import { fontSize, radius, spacing } from '../../theme/spacing';
import { TaskCounts } from '../../types/task';
import { getCompletionRatio } from '../../utils/task';

const BAR_HEIGHT = 10;

export default function TaskProgress({ counts }: { counts: TaskCounts }) {
  const { colors } = useAppTheme();
  const ratio = getCompletionRatio(counts); // всегда в диапазоне 0..1, при отсутствии задач — 0
  const progress = useTimingValue(ratio, duration.slow);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
    // цвет полосы плавно «теплеет» от акцентного к зелёному по мере выполнения
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.primary, colors.success]),
  }));

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Прогресс</Text>
        <Text style={[styles.caption, { color: colors.textSecondary }]}>
          {counts.completed} из {counts.total} · {Math.round(ratio * 100)}%
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: radius.lg - 2,
    padding: spacing.md - 2,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  caption: {
    fontSize: fontSize.sm,
  },
  track: {
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    overflow: 'hidden',
  },
  fill: {
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
  },
});
