// src/shared/config/holiday-pause.ts
// Святковий режим сайту (рішення власника 2026-12-24) — опція з двох прапорців:
//   enabled      — оплата на основному сайті на паузі: замість «Додати в кошик» і «Замовити» вікно з поясненням
//                  (features/holiday-pause). Розпродаж (/rozprodazh, sale.json) купується далі.
//   hideCatalog  — каталог схований: middleware веде сторінки вітрини на головну, у хедері нема «Каталогу»,
//                  на головній лише реліз і різдвяний блок «Ми зачинені», на /yedrop моделі без кнопок покупки.
// Відкритися після свят — обидва прапорці в false.
import sale from './sale.json';
import { isHiddenShopPath, purchasePausedFor } from './holiday-pause-rules';

export const HOLIDAY_PAUSE = {
  enabled: true,
  hideCatalog: true,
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

const SALE_SLUGS: ReadonlySet<string> = new Set(sale.products.map((p) => p.slug));

/** Товар з розпродажу купується і на паузі */
export const isSaleSlug = (slug?: string | null): boolean => !!slug && SALE_SLUGS.has(slug);

/** Чи блокувати покупку цього товару зараз (без слага — блокуємо: це товар основного сайту) */
export const isPurchasePaused = (slug?: string | null): boolean =>
  purchasePausedFor(HOLIDAY_PAUSE.enabled, SALE_SLUGS, slug);

/** Сторінка вітрини, яку на час закриття ведемо на головну */
export const isShopPathHidden = (pathname: string): boolean =>
  HOLIDAY_PAUSE.hideCatalog && isHiddenShopPath(pathname);

/** Каталог схований — для хедера, головної й /yedrop */
export const CATALOG_HIDDEN: boolean = HOLIDAY_PAUSE.hideCatalog;
