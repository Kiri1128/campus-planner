/** Что нужно сделать, когда пользователь отпустил карточку. */
export type SwipeAction = 'complete' | 'remove' | 'none';

/*
 * Обе функции помечены 'worklet': их вызывают прямо из обработчиков жеста,
 * которые выполняются на UI-потоке. При этом они остаются обычными чистыми функциями
 * (ничего не знают ни про React, ни про состояние) и легко проверяются тестами.
 */

/** Ограничивает смещение карточки диапазоном [-max, max]. */
export function clampSwipeOffset(value: number, max: number): number {
  'worklet';
  return Math.min(max, Math.max(-max, value));
}

/** Свайп вправо дальше порога — «выполнить», влево дальше порога — «удалить», иначе ничего. */
export function getSwipeAction(offset: number, threshold: number): SwipeAction {
  'worklet';
  if (offset >= threshold) return 'complete';
  if (offset <= -threshold) return 'remove';
  return 'none';
}
