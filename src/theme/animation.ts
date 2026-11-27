import { Easing } from 'react-native-reanimated';

/** Длительности (мс) для withTiming. */
export const duration = {
  fast: 200,
  normal: 300,
  slow: 600,
} as const;

/** Параметры withSpring. */
export const spring = {
  /** Заметный «пружинистый» отклик на действие пользователя. */
  bouncy: { damping: 11, stiffness: 190, mass: 0.8 },
  /** Мягкая пружина без лишних колебаний. */
  soft: { damping: 20, stiffness: 180 },
} as const;

export const easing = {
  standard: Easing.out(Easing.cubic),
} as const;
