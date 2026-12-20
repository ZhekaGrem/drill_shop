// Слоти 3D-сцен мерчу на /yedrop: картка, якій слота не вистачило, отримує перший звільнений,
// а не лишається постером назавжди (2026-12-20: на десктопі два ряди футболок так і стояли картинками).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_LIVE_SCENES,
  claimScene,
  isSceneLive,
  releaseScene,
} from '../src/widgets/EDrop/scene-slots.ts';

const fill = (prefix) => {
  const ids = Array.from({ length: MAX_LIVE_SCENES }, (_, i) => `${prefix}-${i}`);
  ids.forEach(claimScene);
  return ids;
};
const releaseAll = (...groups) => groups.flat().forEach(releaseScene);

test('a card that asked while every slot was taken gets the first one freed', () => {
  const ids = fill('a');
  claimScene('a-late');
  assert.equal(isSceneLive('a-late'), false);
  assert.equal(isSceneLive(ids[0]), true);

  releaseScene(ids[0]);
  assert.equal(isSceneLive('a-late'), true);
  releaseAll(ids, ['a-late']);
});

test('freed slots go to waiting cards in the order they asked', () => {
  const ids = fill('b');
  claimScene('b-first');
  claimScene('b-second');

  releaseScene(ids[0]);
  assert.equal(isSceneLive('b-first'), true);
  assert.equal(isSceneLive('b-second'), false);
  releaseScene(ids[1]);
  assert.equal(isSceneLive('b-second'), true);
  releaseAll(ids, ['b-first', 'b-second']);
});

test('a waiting card that scrolls away leaves the queue; claiming twice is harmless', () => {
  const ids = fill('c');
  claimScene('c-gone');
  claimScene('c-stays');
  claimScene('c-stays');
  releaseScene('c-gone');

  releaseScene(ids[0]);
  assert.equal(isSceneLive('c-gone'), false);
  assert.equal(isSceneLive('c-stays'), true);
  releaseScene('c-stays');
  assert.equal(isSceneLive('c-stays'), false);
  releaseAll(ids);
});

test('the cap covers a whole three-column desktop grid of the current collections and stays under the WebGL limit', () => {
  // 8 колекцій у трьох колонках на моніторі 996 px заввишки — усі в полі зору разом із rootMargin
  assert.ok(MAX_LIVE_SCENES >= 9, `cap ${MAX_LIVE_SCENES} would leave desktop cards as posters`);
  assert.ok(MAX_LIVE_SCENES < 16, 'browsers drop WebGL contexts past 16');
});
