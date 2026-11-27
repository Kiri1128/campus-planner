/** Ограничивает число диапазоном [0, 1]. NaN и бесконечности превращаются в 0 / 1 соответственно. */
export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}
