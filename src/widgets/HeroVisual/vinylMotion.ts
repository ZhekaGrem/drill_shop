// src/widgets/HeroVisual/vinylMotion.ts
// Рух вінілу «Дріл I–III» на головній. Без three: модуль чистий, його бере і VinylScene, і tests/vinyl-motion.test.mjs.
//
// Платівка крутиться довкола своєї осі (як на програвачі) і водночас повільно перевертається довкола вертикалі:
// лицем — обкладинка, зворотом — список треків. Альбом міняється рівно тоді, коли платівка стоїть ребром і
// повертається лицем до глядача, тож підміна текстур невидима, а один оберт = один альбом (лице + зворот).

/** Повний переворот платівки, с: половину бачимо обкладинку, половину — треки */
export const VINYL_FLIP_SECONDS = 12;
/** Обертання довкола власної осі, рад/с (повільніше за 33⅓, щоб зворот можна було прочитати) */
export const VINYL_SPIN_RAD_S = 0.35;
/** Нахил верхнього краю від глядача, рад: платівка не стоїть струнко, а трохи «лежить» */
export const VINYL_TILT = 0.2;
/** Запас кадру довкола платівки (радіус 1): відсоток поля зору */
const FRAME_MARGIN = 1.18;

export interface VinylPose {
  /** Кут перевороту довкола вертикалі, рад (0 — лицем до глядача) */
  flip: number;
  /** Кут обертання довкола власної осі, рад */
  spin: number;
  /** Нахил, рад */
  tilt: number;
  /** Легке погойдування по вертикалі */
  bob: number;
  /** Який альбом зараз на платівці, 0..count-1 */
  album: number;
}

export const VINYL_STILL: VinylPose = { flip: 0, spin: 0, tilt: VINYL_TILT, bob: 0, album: 0 };

/** Поза платівки в мить t (с) для count альбомів */
export function vinylPoseAt(t: number, count: number): VinylPose {
  const flip = (t * 2 * Math.PI) / VINYL_FLIP_SECONDS;
  // Лице видно, поки cos(flip) > 0: новий альбом стає на платівку, щойно вона знову повертається лицем,
  // тобто на кожному flip = -π/2 + 2πk
  const turn = Math.floor((flip + Math.PI / 2) / (2 * Math.PI));
  return {
    flip,
    spin: t * VINYL_SPIN_RAD_S,
    tilt: VINYL_TILT,
    bob: Math.sin(t * 0.9) * 0.04,
    album: ((turn % count) + count) % count,
  };
}

/** Чи бачимо зараз лицевий бік (обкладинку) */
export const vinylShowsFront = (pose: VinylPose): boolean => Math.cos(pose.flip) > 0;

/**
 * Відстань камери, щоб платівка радіусом 1 вмістилась і по ширині, і по висоті з запасом;
 * aspect — ширина/висота канвасу, fovDeg — вертикальний кут камери.
 */
export function vinylCameraDistance(aspect: number, fovDeg: number): number {
  const halfFov = (fovDeg * Math.PI) / 360;
  const vertical = FRAME_MARGIN / Math.tan(halfFov);
  const horizontal = FRAME_MARGIN / (Math.tan(halfFov) * aspect);
  return Math.max(vertical, horizontal);
}

/** Треки на зворотному боці: колонки не довші за maxRows, збалансовані за висотою */
export function trackColumns(tracks: readonly string[], maxRows: number): string[][] {
  if (tracks.length === 0) return [];
  const columns = Math.ceil(tracks.length / maxRows);
  const rows = Math.ceil(tracks.length / columns);
  const result: string[][] = [];
  for (let i = 0; i < columns; i++) result.push(tracks.slice(i * rows, (i + 1) * rows));
  return result;
}
