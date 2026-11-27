import { useEffect } from 'react';
import { SharedValue, useSharedValue, withSpring, withTiming, WithSpringConfig } from 'react-native-reanimated';
import { duration as durations, easing } from '../theme/animation';

/**
 * SharedValue, которое плавно (withTiming) следует за целевым числом.
 * Целевое число вычисляется из данных (например, из task.status), а сама SharedValue —
 * лишь «визуальная копия» для анимации: источником истины остаются данные приложения.
 * Начальное значение равно target, поэтому при первом рендере анимации нет.
 */
export function useTimingValue(target: number, duration: number = durations.normal): SharedValue<number> {
  const value = useSharedValue(target);

  useEffect(() => {
    value.value = withTiming(target, { duration, easing: easing.standard });
  }, [target, duration, value]);

  return value;
}

/** То же, но с пружиной (withSpring): значение может чуть «перелетать» цель и возвращаться. */
export function useSpringValue(target: number, config?: WithSpringConfig): SharedValue<number> {
  const value = useSharedValue(target);

  useEffect(() => {
    value.value = withSpring(target, config);
  }, [target, config, value]);

  return value;
}
