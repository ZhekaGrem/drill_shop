// Інерція після драгу однакова для всіх 3D-моделей: числа кепки «Радіо Цибуля» (cap-3d.js радіо).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDragSpin, releaseVelocity, stepDragSpin } from '../src/widgets/HeroVisual/dragSpin.ts';
import { presetTurnSpeed } from '../src/widgets/HeroVisual/motionPresets.ts';

const DT = 1 / 60;
const OWN = 0.22;

// Модель тримають, рука щойно відпустила її зі швидкістю velocity
const released = (velocity) => {
  const spin = createDragSpin();
  const drag = { active: true, pendingAngle: 0.3, velocity };
  stepDragSpin(spin, drag, OWN, DT);
  drag.active = false;
  return { spin, drag };
};

test('while held, the hand turns the model and the pending angle is consumed', () => {
  const spin = createDragSpin();
  const drag = { active: true, pendingAngle: 0.3, velocity: 5 };
  assert.equal(stepDragSpin(spin, drag, OWN, DT), 0.3);
  assert.equal(drag.pendingAngle, 0);
});

test('right after release the model turns at the hand speed', () => {
  const { spin, drag } = released(6);
  const speed = stepDragSpin(spin, drag, OWN, DT) / DT + OWN;
  assert.ok(Math.abs(speed - 6) < 0.25, `speed ${speed}`);
});

test('three seconds after release the model is back to its own turn', () => {
  const { spin, drag } = released(6);
  let extra = 0;
  for (let i = 0; i < 180; i++) extra = stepDragSpin(spin, drag, OWN, DT) / DT;
  assert.ok(Math.abs(extra) < 0.01, `extra speed ${extra}`);
});

test('a flick faster than 8 rad/s is capped at 8', () => {
  const { spin, drag } = released(50);
  const speed = stepDragSpin(spin, drag, OWN, DT) / DT + OWN;
  assert.ok(speed <= 8 && speed > 7.5, `speed ${speed}`);
});

test('a paused scene (dt 0) does not move and keeps its inertia', () => {
  const { spin, drag } = released(6);
  assert.equal(stepDragSpin(spin, drag, OWN, 0), 0);
  assert.ok(stepDragSpin(spin, drag, OWN, DT) / DT > 5);
});

test('a drag angle that lands after release is still applied once', () => {
  const { spin, drag } = released(0);
  drag.pendingAngle = 0.1;
  const angle = stepDragSpin(spin, drag, OWN, DT);
  assert.ok(Math.abs(angle - (0.1 + (0 - OWN) * Math.exp(-2.2 * DT) * DT)) < 1e-9, `angle ${angle}`);
  assert.equal(drag.pendingAngle, 0);
});

test('a hand that stood still before letting go throws nothing', () => {
  assert.equal(releaseVelocity(6, 400), 0);
  assert.equal(releaseVelocity(6, 20), 6);
});

test('site presets report their own turn speed', () => {
  assert.ok(Math.abs(presetTurnSpeed('turntable', 3) - (2 * Math.PI) / 12) < 1e-3);
  assert.equal(presetTurnSpeed('showcase', 1), 0);
  assert.ok(presetTurnSpeed('showcase', 3) > 1);
  // На 12 с поза перескакує з 2π на 0: це той самий кут, швидкість лишається скінченною
  assert.ok(Math.abs(presetTurnSpeed('showcase', 11.9999)) < 1e-3);
  const pendulum = ((35 * Math.PI) / 180) * ((2 * Math.PI) / 8);
  assert.ok(Math.abs(presetTurnSpeed('pendulum', 0) - pendulum) < 1e-3);
});
