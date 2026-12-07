// src/widgets/HeroVisual/dragSpin.ts
// Інерція після драгу, однакова для всіх 3D-моделей сайту: числа кепки «Радіо Цибуля» (cap-3d.js радіо).
// Поки модель тримають, кут веде рука, а сцена сама зупиняє свій рух. Після релізу модель крутиться зі швидкістю
// руки, і надлишок над власним рухом сцени згасає. Без three і React: модуль бере кожна сцена й тести.
import type { DragState } from './useDragRotation';

/** Найбільша швидкість руки (рад/с) і згасання інерції (1/с) */
export const DRAG_SPIN = { maxOmega: 8, decay: 2.2 };
/** Рука стояла довше перед релізом — модель відпустили, а не кинули */
const STILL_HAND_MS = 100;

export type DragSpin = { momentum: number; held: boolean };

export const createDragSpin = (): DragSpin => ({ momentum: 0, held: false });

export const clampOmega = (v: number) => Math.max(-DRAG_SPIN.maxOmega, Math.min(DRAG_SPIN.maxOmega, v));

/**
 * Швидкість руки на релізі: остання швидкість жесту, якщо рука ще рухалась. Pointercancel (пінч-зум, браузер
 * забрав жест) скасовує оберт без кидка.
 */
export const releaseVelocity = (velocity: number, msSinceLastMove: number, eventType: string) =>
  eventType === 'pointercancel' || msSinceLastMove > STILL_HAND_MS ? 0 : velocity;

/**
 * Кут, який рука додає за кадр поверх власного руху сцени. ownSpeed — швидкість, з якою сцена крутить модель сама
 * (рад/с); dt = 0 — пауза: нічого не рухається й не згасає.
 */
export const stepDragSpin = (
  spin: DragSpin,
  drag: DragState | null | undefined,
  ownSpeed: number,
  dt: number
) => {
  // Спільний канал драгу: кут споживаємо рівно раз, навіть якщо pointermove прийшов уже після релізу
  const pending = drag?.pendingAngle ?? 0;
  if (drag) drag.pendingAngle = 0;
  if (drag?.active) {
    spin.held = true;
    return pending;
  }
  if (spin.held) {
    spin.momentum = clampOmega(drag?.velocity ?? 0) - ownSpeed;
    spin.held = false;
  }
  spin.momentum *= Math.exp(-DRAG_SPIN.decay * dt);
  return pending + spin.momentum * dt;
};
