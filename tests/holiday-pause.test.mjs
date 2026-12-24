// Пауза оплати на свята (власник 2026-12-24): основний сайт блокується, розпродаж купується далі.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { purchasePausedFor } from '../src/shared/config/holiday-pause-rules.ts';

const sale = JSON.parse(readFileSync(new URL('../src/shared/config/sale.json', import.meta.url), 'utf8'));
const SALE = new Set(sale.products.map((p) => p.slug));

test('on pause: main-site products are blocked, sale products are not', () => {
  assert.equal(purchasePausedFor(true, SALE, 'kepka-radio-tsybulia'), true);
  assert.equal(purchasePausedFor(true, SALE, 'rozprodazh-tee-vershnyk'), false);
  assert.equal(purchasePausedFor(true, SALE, undefined), true, 'no slug = main-site product');
  assert.equal(purchasePausedFor(true, SALE, null), true);
});

test('pause off: nothing is blocked', () => {
  assert.equal(purchasePausedFor(false, SALE, 'kepka-radio-tsybulia'), false);
  assert.equal(purchasePausedFor(false, SALE, undefined), false);
});

test('the pause is switched on in the config', () => {
  const src = readFileSync(new URL('../src/shared/config/holiday-pause.ts', import.meta.url), 'utf8');
  assert.match(src, /enabled: true,/);
});
