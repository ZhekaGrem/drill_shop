// src/features/radio/model/loader.ts
//
// Довантаження скрипта радіо. Один <script> на всю сторінку, скільки б разів
// не питали. Якщо скрипт не прийшов (адблок, мережа), тег прибирається, і
// наступне натискання пробує знову.
//
// Сам завантажувач не знає про document: середовище передається ззовні, тож
// тести (tests/radio.test.mjs) ганяють його без браузера.
import type { TsybuliaRadioApi } from './types';

export const RADIO_SRC = 'https://tsybulia.radio.fm/src/embed/radio.js';

export type RadioLoaderEnv = {
  getApi: () => TsybuliaRadioApi | undefined;
  /** Вставити скрипт і сказати done(true/false), коли він завантажився чи впав */
  inject: (src: string, done: (ok: boolean) => void) => void;
};

export const createRadioLoader = (env: RadioLoaderEnv) => {
  let pending: Promise<TsybuliaRadioApi> | null = null;
  return (): Promise<TsybuliaRadioApi> => {
    const ready = env.getApi();
    if (ready) return Promise.resolve(ready);
    if (!pending) {
      pending = new Promise((resolve, reject) => {
        env.inject(RADIO_SRC, (ok) => {
          const api = env.getApi();
          if (ok && api) return resolve(api);
          pending = null;
          reject(new Error('Радіо Цибуля не завантажилось'));
        });
      });
    }
    return pending;
  };
};

/** Той самий завантажувач на справжній сторінці */
export const loadTsybuliaRadio = createRadioLoader({
  getApi: () => window.TsybuliaRadio,
  inject: (src, done) => {
    const script = document.createElement('script');
    script.src = src;
    script.defer = true;
    script.addEventListener('load', () => done(true), { once: true });
    script.addEventListener('error', () => {
      script.remove();
      done(false);
    });
    document.head.append(script);
  },
});
