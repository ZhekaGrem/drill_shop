// src/shared/config/holiday-pause-rules.ts
// Чисте правило паузи (без JSON-імпорту, щоб тестуватись у node): коли покупку товару блокуємо.
// Конфіг і набір слагів розпродажу — у holiday-pause.ts.

/** true — замість кошика показати вікно про свята; товари розпродажу купуються і на паузі */
export const purchasePausedFor = (
  enabled: boolean,
  saleSlugs: ReadonlySet<string>,
  slug?: string | null
): boolean => enabled && !(!!slug && saleSlugs.has(slug));

/**
 * Сторінки, що на час закриття ведуть на головну: каталог і все, що є вітриною товарів основного сайту
 * (сторінки товарів, розділи «є. ***» і «є. Злипні»). Реліз, розпродаж, кошик і чекаут лишаються.
 */
const HIDDEN_PREFIXES = ['/catalog', '/v2/a', '/telegram/catalog'];
const HIDDEN_EXACT = ['/prokliatyi', '/zlypni', '/polamav'];

export const isHiddenShopPath = (pathname: string): boolean => {
  const path = pathname.replace(/\/+$/, '') || '/';
  return (
    HIDDEN_EXACT.includes(path) ||
    HIDDEN_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
  );
};
