// Вініл «Дріл I–III» на головній: альбом міняється, лише коли платівка стоїть ребром і вертається лицем.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  VINYL_FLIP_SECONDS,
  trackColumns,
  vinylCameraDistance,
  vinylPoseAt,
  vinylShowsFront,
} from '../src/widgets/HeroVisual/vinylMotion.ts';

test('the first album faces the viewer at the start and the back shows after a quarter turn', () => {
  const start = vinylPoseAt(0, 3);
  assert.equal(start.album, 0);
  assert.equal(vinylShowsFront(start), true);
  const half = vinylPoseAt(VINYL_FLIP_SECONDS / 2, 3);
  assert.equal(half.album, 0);
  assert.equal(vinylShowsFront(half), false);
});

test('the album changes exactly when the record comes back face-on, one album per full turn', () => {
  const threeQuarters = VINYL_FLIP_SECONDS * 0.75;
  assert.equal(vinylPoseAt(threeQuarters - 0.01, 3).album, 0);
  assert.equal(vinylPoseAt(threeQuarters + 0.01, 3).album, 1);
  assert.equal(vinylPoseAt(VINYL_FLIP_SECONDS, 3).album, 1);
  assert.equal(vinylPoseAt(VINYL_FLIP_SECONDS * 1.75 + 0.01, 3).album, 2);
  assert.equal(vinylPoseAt(VINYL_FLIP_SECONDS * 2.75 + 0.01, 3).album, 0);
});

test('the record spins steadily and the swap moment is always edge-on', () => {
  const a = vinylPoseAt(1, 3);
  const b = vinylPoseAt(2, 3);
  assert.ok(b.spin > a.spin);
  const swap = vinylPoseAt(VINYL_FLIP_SECONDS * 0.75, 3);
  assert.ok(Math.abs(Math.cos(swap.flip)) < 1e-9);
});

test('the camera backs off for narrow (portrait) canvases', () => {
  const landscape = vinylCameraDistance(16 / 9, 35);
  const portrait = vinylCameraDistance(9 / 16, 35);
  assert.ok(portrait > landscape);
  assert.ok(landscape > 2);
});

test('track columns are balanced and never longer than the limit', () => {
  const tracks = Array.from({ length: 56 }, (_, i) => `Трек ${i + 1}`);
  const columns = trackColumns(tracks, 20);
  assert.deepEqual(
    columns.map((column) => column.length),
    [19, 19, 18]
  );
  assert.equal(columns.flat().length, 56);
  assert.deepEqual(trackColumns([], 20), []);
  assert.deepEqual(trackColumns(['a', 'b'], 20), [['a', 'b']]);
});
