// tests/cap-motion.test.mjs — `npm test`. Числа кепки з теки радіо radio-zubylia/кепка/3d-для-іншого-сайту (07.12.2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAP_START_ANGLE, capCameraDistance, capIdlePose } from '../src/widgets/HeroVisual/capMotion.ts';

// Габарит кепки, м (cap-radio-tsybulia.glb): ширина × висота × глибина з козирком
const CAP = { x: 0.2, y: 0.12, z: 0.27 };
const FOV = 35;

test('the cap starts three-quarters to the front and still', () => {
  assert.equal(CAP_START_ANGLE, 0.4);
  const pose = capIdlePose(0, CAP.y);
  assert.equal(pose.x, 0);
  assert.equal(pose.z, 0);
  assert.equal(pose.bob, 0);
});

test('it turns unevenly at about 0.22 rad/s, a full turn in roughly 30 s', () => {
  let angle = 0;
  let slowest = Infinity;
  let fastest = 0;
  for (let t = 0; t < 600; t += 0.01) {
    const { speed } = capIdlePose(t, CAP.y);
    angle += speed * 0.01;
    slowest = Math.min(slowest, speed);
    fastest = Math.max(fastest, speed);
  }
  const turn = (2 * Math.PI) / (angle / 600);
  assert.ok(turn > 26 && turn < 32, `full turn ${turn.toFixed(1)} s`);
  assert.ok(slowest > 0.1 && fastest < 0.34, `speed ${slowest.toFixed(3)}…${fastest.toFixed(3)}`);
});

test('the bob is a fraction of the model height, not of the tee', () => {
  let bob = 0;
  for (let t = 0; t < 22; t += 0.01) bob = Math.max(bob, Math.abs(capIdlePose(t, CAP.y).bob));
  assert.ok(Math.abs(bob - 0.006 * CAP.y) < 1e-5, `bob ${bob}`);
});

test('the camera keeps the turning cap inside the frame on every stage shape', () => {
  const half = Math.tan(((FOV / 2) * Math.PI) / 180);
  const r = Math.hypot(CAP.x, CAP.z) / 2;
  for (const aspect of [0.6, 1, 1.6]) {
    const d = capCameraDistance(CAP, aspect, FOV);
    // Найширша точка сліду на обертанні: ближчий край кола радіуса r
    assert.ok(r / Math.sqrt(d * d - r * r) < half * aspect, `width clipped at aspect ${aspect}`);
    assert.ok(CAP.y / 2 / (d - r) < half, `height clipped at aspect ${aspect}`);
  }
});
