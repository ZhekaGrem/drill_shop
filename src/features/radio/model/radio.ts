// src/features/radio/model/radio.ts
//
// Що пише рядок смуги радіо. Чиста функція: її ганяють тести
// (tests/radio.test.mjs), тож тут жодних `@/`-імпортів.
import type { TsybuliaChange } from './types';

/** Стан до першого натискання. Його ж віддає сервер — гідрація сходиться. */
export const IDLE_CHANGE: TsybuliaChange = { playing: false, state: 'paused', track: null };

/** Рядок «Зараз грає» для смуги: стан + назва й джерело треку одним рядком */
export const radioLine = ({ state, track }: TsybuliaChange): string => {
  // Ці два стани кажуть, що робити, — назва треку тут лише заважала б
  if (state === 'blocked') return 'Браузер не дав звук — натисни ▶ ще раз';
  if (state === 'error') return 'Не вдалося увімкнути радіо — спробуй ще раз';
  if (!track) return state === 'loading' ? 'Вмикаємо радіо…' : 'Радіо Цибуля · натисни ▶, щоб слухати';
  const song = `${track.title} · ${track.source}`;
  if (state === 'loading') return `Вмикаємо: ${song}`;
  if (state === 'paused') return `На паузі: ${song}`;
  return `Зараз грає: ${song}`;
};
