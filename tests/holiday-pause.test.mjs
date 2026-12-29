// Пауза оплати на свята (власник 2026-12-24); розпродаж «Торчин» закрито 2026-12-28.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isHiddenShopPath } from '../src/shared/config/holiday-pause-rules.ts';

test('the pause is switched off: the shop reopened 2026-12-29', () => {
  const src = readFileSync(new URL('../src/shared/config/holiday-pause.ts', import.meta.url), 'utf8');
  assert.match(src, /enabled: false,/);
});

test('closed shop: catalog and showcase pages go home; release, cart and checkout stay', () => {
  for (const path of [
    '/catalog',
    '/catalog/',
    '/catalog/t-shirt-x',
    '/catalog/category/tees',
    '/v2/a/kepka-radio-tsybulia',
    '/telegram/catalog',
    '/prokliatyi',
    '/zlypni',
    '/polamav',
  ])
    assert.equal(isHiddenShopPath(path), true, path);
  for (const path of [
    '/',
    '/yedrop',
    '/cart',
    '/checkout',
    '/payment/success/x',
    '/zlypni/secret-key',
    '/admin',
    '/faq',
  ])
    assert.equal(isHiddenShopPath(path), false, path);
});

test('the catalog is shown again since 2026-12-29', () => {
  const src = readFileSync(new URL('../src/shared/config/holiday-pause.ts', import.meta.url), 'utf8');
  assert.match(src, /hideCatalog: false,/);
});

test('the closed sale page sends old ad links home', () => {
  const src = readFileSync(new URL('../src/app/rozprodazh/page.tsx', import.meta.url), 'utf8');
  assert.match(src, /permanentRedirect\('\/'\)/);
});
