// src/widgets/EDrop/scene-slots.ts
// Черга слотів для 3D-сцен мерчу на /yedrop (без React — щоб тестувалась у node).
// Кожна сцена — окремий WebGL-контекст і свій цикл кадрів, а браузери гасять старі контексти після ~16.
// Картка просить слот, лише коли вона на екрані (scene-budget.ts); без слота вона стає в чергу і бере
// перший звільнений — попередня версія просто мовчала, і на десктопі два ряди футболок лишались постерами.

/**
 * Стільки сцен одночасно. Три колонки на моніторі 996 px заввишки тримають у полі зору три ряди (9 карток),
 * тож менша межа лишала б частину мерчу картинками. Запас до 16 — межі WebGL-контекстів у Chrome і Safari.
 * На телефоні колонка одна, і реальний обмежувач — сама видимість: 2–3 сцени.
 */
export const MAX_LIVE_SCENES = 12;

const live = new Set<string>();
/** Хто просив слот, коли все було зайнято, — у порядку звернення */
const waiting = new Set<string>();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

export const subscribeScenes = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const isSceneLive = (id: string) => live.has(id);

/** Картка на екрані: дати слот зараз або поставити в чергу */
export function claimScene(id: string) {
  if (live.has(id) || waiting.has(id)) return;
  if (live.size >= MAX_LIVE_SCENES) {
    waiting.add(id);
    return;
  }
  live.add(id);
  notify();
}

/** Картка поїхала з екрана: звільнити слот і віддати його першому в черзі */
export function releaseScene(id: string) {
  waiting.delete(id);
  if (!live.delete(id)) return;
  const next = waiting.values().next().value;
  if (next !== undefined) {
    waiting.delete(next);
    live.add(next);
  }
  notify();
}
