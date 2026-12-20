// src/widgets/EDrop/design-cycle.ts
// Картка мерчу на /yedrop гортає дизайни колекції по колу (рішення власника 2026-12-20: щосекунди). Зміна принта
// на тій самій моделі — миттєва підміна текстури; зміна моделі (брілоки — три різні GLB) перемонтовує сцену,
// тож їй даємо більше часу, інакше замість брілока частіше видно спінер. Без імпортів — модуль читають тести.

export const DESIGN_CYCLE_MS = 1000;
export const MODEL_SWAP_CYCLE_MS = 2500;

/** Наступний ключ дизайну по колу; невідомий поточний — починаємо спочатку */
export function nextDesignKey(keys: readonly string[], current: string): string {
  if (keys.length === 0) return current;
  const index = keys.indexOf(current);
  return keys[(index + 1) % keys.length];
}

/** Скільки тримати поточний дизайн, перш ніж показати next */
export function cycleDelay(
  designs: Record<string, { modelUrl?: string }>,
  current: string,
  next: string
): number {
  const sameModel = (designs[current]?.modelUrl ?? '') === (designs[next]?.modelUrl ?? '');
  return sameModel ? DESIGN_CYCLE_MS : MODEL_SWAP_CYCLE_MS;
}
