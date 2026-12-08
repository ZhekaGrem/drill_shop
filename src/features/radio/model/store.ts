// src/features/radio/model/store.ts
//
// Стан радіо на справжній сторінці: модель (radio.ts) з браузером усередині.
// Модуль живе стільки, скільки сторінка, тож і стан переживає переходи.
import { IDLE_CHANGE, createRadioStore, type RadioCommand } from './radio';
import { loadTsybuliaRadio } from './loader';

const store = createRadioStore({
  getApi: () => window.TsybuliaRadio,
  load: loadTsybuliaRadio,
  listen: (onChange) => window.addEventListener('tsybulia-radio:change', (event) => onChange(event.detail)),
});

export const subscribeRadio = store.subscribe;
export const getRadioSnapshot = store.getSnapshot;
export const getRadioServerSnapshot = () => IDLE_CHANGE;
export const radioCommand = (command: RadioCommand) => store.command(command);

/** Пауза ззовні смуги — напр., на сторінках без неї (гра /moto), де її нема чим зупинити */
export const pauseRadio = () => window.TsybuliaRadio?.pause();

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
