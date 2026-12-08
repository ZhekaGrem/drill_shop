// src/shared/components/Marquee/marqueeTiming.ts
//
// Скільки і як довго їде бігучий рядок. Чиста функція — її ганяють тести
// (tests/radio.test.mjs), тому без `@/`-імпортів.

/** Проміжок між кінцем рядка і його копією, px. Дзеркалить gap у Marquee.module.scss */
export const MARQUEE_GAP = 48;
/** Швидкість, px/с: читається спокійно навіть на телефоні */
export const MARQUEE_SPEED = 40;
/** Частка циклу, коли рядок стоїть на старті. Дзеркалить 12% у @keyframes marquee */
export const MARQUEE_HOLD = 0.12;

export type MarqueeTiming = { shift: number; seconds: number };

/**
 * null — рядок влазить і стоїть. Інакше доріжка (рядок + проміжок + копія)
 * їде на `shift` px: тоді копія стає рівно туди, де був рядок, і цикл
 * повторюється без стрибка.
 */
export const marqueeTiming = (textWidth: number, boxWidth: number): MarqueeTiming | null => {
  if (textWidth <= boxWidth) return null;
  const shift = Math.ceil(textWidth) + MARQUEE_GAP;
  const seconds = Math.round((shift / MARQUEE_SPEED / (1 - MARQUEE_HOLD)) * 100) / 100;
  return { shift, seconds };
};
