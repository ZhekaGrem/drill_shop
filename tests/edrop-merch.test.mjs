// Картки мерчу на /yedrop: дизайни колекції міняються по колу щосекунди; зміна моделі — повільніше.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DESIGN_CYCLE_MS,
  MODEL_SWAP_CYCLE_MS,
  cycleDelay,
  nextDesignKey,
} from '../src/widgets/EDrop/design-cycle.ts';

const tees = {
  'tee-a': { modelUrl: '/3d/models/tshirt.glb' },
  'tee-b': { modelUrl: '/3d/models/tshirt.glb' },
  'tee-c': { modelUrl: '/3d/models/tshirt.glb' },
};

test('designs cycle in order and wrap around; a single design stays put', () => {
  assert.equal(nextDesignKey(['a', 'b', 'c'], 'a'), 'b');
  assert.equal(nextDesignKey(['a', 'b', 'c'], 'c'), 'a');
  assert.equal(nextDesignKey(['a', 'b', 'c'], 'zzz'), 'a');
  assert.equal(nextDesignKey(['only'], 'only'), 'only');
});

test('a print swap on the same model takes a second; a model swap gets more time to load', () => {
  assert.equal(DESIGN_CYCLE_MS, 1000);
  assert.equal(cycleDelay(tees, 'tee-a', 'tee-b'), DESIGN_CYCLE_MS);
  const briloks = { green: { modelUrl: '/3d/models/brilok-green.glb' }, purple: { modelUrl: '/3d/models/brilok-purple.glb' } };
  assert.equal(cycleDelay(briloks, 'green', 'purple'), MODEL_SWAP_CYCLE_MS);
  assert.ok(MODEL_SWAP_CYCLE_MS > DESIGN_CYCLE_MS);
  assert.equal(cycleDelay({ a: {}, b: {} }, 'a', 'b'), DESIGN_CYCLE_MS);
});
