// src/shared/config/holiday-pause-rules.ts
// Чисте правило паузи (без JSON-імпорту, щоб тестуватись у node): коли покупку товару блокуємо.
// Конфіг і набір слагів розпродажу — у holiday-pause.ts.

/** true — замість кошика показати вікно про свята; товари розпродажу купуються і на паузі */
export const purchasePausedFor = (
  enabled: boolean,
  saleSlugs: ReadonlySet<string>,
  slug?: string | null
): boolean => enabled && !(!!slug && saleSlugs.has(slug));
