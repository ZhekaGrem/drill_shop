// src/features/radio/model/radio.ts
//
// Модель смуги радіо: що вона пише, що чує читач екрана і як натискання
// доходять до плеєра. Усе тут чисте (браузер передається ззовні, store.ts),
// бо модуль ганяють тести (tests/radio.test.mjs) — тож і жодних `@/`-імпортів.
import type { TsybuliaChange, TsybuliaRadioApi } from './types';

/** Стан до першого натискання. Його ж віддає сервер — гідрація сходиться. */
export const IDLE_CHANGE: TsybuliaChange = { playing: false, state: 'paused', track: null };

/** Рядок «Зараз грає» для смуги: стан + назва й джерело треку одним рядком */
export const radioLine = ({ state, track }: TsybuliaChange): string => {
  // Ці два стани кажуть, що робити, — назва треку тут лише заважала б
  if (state === 'blocked') return 'Браузер не дав звук — спробуй ще раз';
  if (state === 'error') return 'Не вдалося увімкнути радіо — спробуй ще раз';
  // Без «натисни ▶»: кнопка й так поруч
  if (!track) return state === 'loading' ? 'Вмикаємо радіо…' : 'Радіо Цибуля';
  const song = `${track.title} · ${track.source}`;
  if (state === 'loading') return `Вмикаємо: ${song}`;
  if (state === 'paused') return `На паузі: ${song}`;
  return `Зараз грає: ${song}`;
};

/**
 * Що озвучує читач екрана (живий регіон смуги). Лише трек і біда: плеєр
 * кидає 'loading' на кожну буферизацію, і рядок «Вмикаємо: X» ↔ «Зараз грає: X»
 * озвучувався б щоразу. Тут текст міняється тільки з новим треком чи збоєм.
 */
export const radioAnnouncement = (change: TsybuliaChange): string => {
  if (change.state === 'blocked' || change.state === 'error') return radioLine(change);
  return change.track ? `Зараз грає: ${change.track.title} · ${change.track.source}` : '';
};

export type RadioCommand = 'toggle' | 'shuffle';

export type RadioStoreEnv = {
  getApi: () => TsybuliaRadioApi | undefined;
  load: () => Promise<TsybuliaRadioApi>;
  /** Підписатися на зміни плеєра (подія 'tsybulia-radio:change') */
  listen: (onChange: (change: TsybuliaChange) => void) => void;
};

/**
 * Стан смуги і її натискання. Джерело правди — сам плеєр радіо: на кожну зміну
 * він кидає подію, а ми тримаємо останню.
 *
 * Свій стан буває лише до приходу скрипта: натиснули ▶, а плеєра ще нема.
 * Тоді «Вмикаємо…» і бажання (грати / шафлити) чекає на скрипт. Ще одне ▶
 * за цей час бажання скасовує. Тому, коли скрипт прийде, кличемо play(), а
 * не toggle(): перемикач після кількох натискань дав би навпаки.
 */
export const createRadioStore = (env: RadioStoreEnv) => {
  let snapshot: TsybuliaChange = IDLE_CHANGE;
  const subscribers = new Set<() => void>();
  let wired = false;
  let wish: 'play' | 'shuffle' | null = null;
  let loading = false;

  const set = (next: TsybuliaChange) => {
    snapshot = next;
    subscribers.forEach((notify) => notify());
  };

  const subscribe = (notify: () => void) => {
    if (!wired) {
      wired = true;
      env.listen(set);
    }
    subscribers.add(notify);
    return () => {
      subscribers.delete(notify);
    };
  };

  /** Викликати лише з обробника click: браузер дає звук тільки після дотику */
  const command = (asked: RadioCommand) => {
    // Після збою плеєра ▶ бере інший трек: radio.js пам'ятає лічильник невдач,
    // і той самий зламаний файл одразу впав би знову
    const name: RadioCommand = asked === 'toggle' && snapshot.state === 'error' && snapshot.track ? 'shuffle' : asked;
    const api = env.getApi();
    if (api) {
      api[name]();
      return;
    }
    if (name === 'toggle' && wish) {
      wish = null;
      set({ ...snapshot, playing: false, state: 'paused' });
      return;
    }
    wish = name === 'shuffle' ? 'shuffle' : 'play';
    set({ ...snapshot, playing: true, state: 'loading' });
    if (loading) return;
    loading = true;
    env.load().then(
      (radio) => {
        loading = false;
        const wanted = wish;
        wish = null;
        if (wanted === 'shuffle') radio.shuffle();
        else if (wanted === 'play') radio.play();
      },
      () => {
        loading = false;
        if (!wish) return;
        wish = null;
        set({ ...snapshot, playing: false, state: 'error' });
      }
    );
  };

  return { subscribe, getSnapshot: () => snapshot, command };
};
