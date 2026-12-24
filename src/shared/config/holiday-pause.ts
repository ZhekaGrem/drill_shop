// src/shared/config/holiday-pause.ts
// Пауза оплати на основному сайті на свята (рішення власника 2026-12-24): замість «Додати в кошик» і
// «Замовити» — вікно з поясненням (features/holiday-pause). Розпродаж (/rozprodazh, sale.json) працює далі:
// його товари купуються як звичайно. Вимкнути після свят — одним рядком: enabled: false.
import sale from './sale.json';
import { purchasePausedFor } from './holiday-pause-rules';

export const HOLIDAY_PAUSE = {
  enabled: true,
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
