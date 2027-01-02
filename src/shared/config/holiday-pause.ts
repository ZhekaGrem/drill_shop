// src/shared/config/holiday-pause.ts
// Святковий режим сайту (рішення власника 2026-12-24) — опція з двох прапорців:
//   enabled      — оплата на основному сайті на паузі: замість «Додати в кошик» і «Замовити» вікно з поясненням
//                  (features/holiday-pause).
//   hideCatalog  — каталог схований: middleware веде сторінки вітрини на головну, у хедері нема «Каталогу»,
//                  на головній лише реліз і різдвяний блок «Ми зачинені», на /yedrop моделі без кнопок покупки.
// Відкритися після свят — обидва прапорці в false. Відкрито 2026-12-29, знову зачинено 2026-12-30, відкрито 2027-01-02 (власник: «відкриваємо магазин наново»).
import { isHiddenShopPath } from './holiday-pause-rules';

export const HOLIDAY_PAUSE = {
  enabled: false,
  hideCatalog: false,
  /** Різдвяний блок на головній під релізом */
  closed: {
    title: 'Ми зачинені',
    text: 'І відчинимося, коли буде треба. А поки — сніг, кутя і свята.',
  },
  title: 'Ми на святах',
  text:
    'Зараз файний сніг, кутя і свята, тож оплату на сайті поставили на паузу. ' +
    'Відкриємося після свят: з 1-го, а може з 2-го, 3-го чи 4-го січня. Але вже точно після свят.',
  button: 'Добре, після свят',
} as const;

/** Чи блокувати покупку зараз: на паузі — будь-який товар (розпродаж «Торчин» закрито 2026-12-28) */
export const isPurchasePaused = (): boolean => HOLIDAY_PAUSE.enabled;

/** Сторінка вітрини, яку на час закриття ведемо на головну */
export const isShopPathHidden = (pathname: string): boolean =>
  HOLIDAY_PAUSE.hideCatalog && isHiddenShopPath(pathname);

/** Каталог схований — для хедера, головної й /yedrop */
export const CATALOG_HIDDEN: boolean = HOLIDAY_PAUSE.hideCatalog;
