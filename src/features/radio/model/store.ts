// src/features/radio/model/store.ts
//
// Стан радіо для React. Джерело правди — сам плеєр радіо: він кидає на window
// подію 'tsybulia-radio:change' на кожну зміну, а ми лише тримаємо останню.
// Модуль живе стільки, скільки сторінка, тож і стан переживає переходи.
//
// Один локальний стан таки буває: натискання прийшло, а скрипта ще нема.
// Тоді показуємо «Вмикаємо…» (або «Не вдалося…», якщо скрипт так і не прийшов),
// поки плеєр не заговорить сам.
import { IDLE_CHANGE } from './radio';
import { loadTsybuliaRadio } from './loader';
import type { TsybuliaChange } from './types';

let snapshot: TsybuliaChange = IDLE_CHANGE;
const subscribers = new Set<() => void>();
let wired = false;
let waiting = false;

const set = (next: TsybuliaChange) => {
  snapshot = next;
  subscribers.forEach((notify) => notify());
};

export const subscribeRadio = (notify: () => void) => {
  if (!wired) {
    wired = true;
    window.addEventListener('tsybulia-radio:change', (event) => set(event.detail));
  }
  subscribers.add(notify);
  return () => {
    subscribers.delete(notify);
  };
};

export const getRadioSnapshot = () => snapshot;
export const getRadioServerSnapshot = () => IDLE_CHANGE;

/**
 * Натискання кнопки смуги. Викликати лише з обробника click: браузер дає звук
 * тільки після дотику. Скрипт зазвичай уже завантажений у простої — тоді
 * виклик синхронний і звук гарантовано дозволений.
 */
export const radioCommand = (command: 'toggle' | 'shuffle') => {
  const api = window.TsybuliaRadio;
  if (api) {
    api[command]();
    return;
  }
  // Друге натискання, поки скрипт іще йде, проковтуємо: інакше «Включити» двічі
  // поспіль дорівнювало б «увімкнути й одразу на паузу»
  if (waiting) return;
  waiting = true;
  set({ ...snapshot, playing: true, state: 'loading' });
  loadTsybuliaRadio()
    .then(
      (radio) => radio[command](),
      () => set({ ...snapshot, playing: false, state: 'error' })
    )
    .finally(() => {
      waiting = false;
    });
};

/** Завантажити плеєр заздалегідь, коли сторінці нема чим зайнятись */
export const preloadRadio = (): (() => void) => {
  const load = () => {
    loadTsybuliaRadio().catch(() => undefined);
  };
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(load, { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(load, 2000);
  return () => clearTimeout(id);
};
