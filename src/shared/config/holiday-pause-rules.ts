// src/shared/config/holiday-pause-rules.ts
// Чисте правило закриття (без імпортів конфігу, щоб тестуватись у node). Конфіг — у holiday-pause.ts.

/**
 * Сторінки, що на час закриття ведуть на головну: каталог і все, що є вітриною товарів основного сайту
 * (сторінки товарів, розділи «є. ***» і «є. Злипні»). Реліз, кошик і чекаут лишаються.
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
