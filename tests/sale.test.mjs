// Різдвяний розпродаж (2026-12-24): конфіг sale.json узгоджений зі списком власника і придатний для сторінки й сиду.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SALE_ENDS_AT,
  SALE_SIZES,
  discountPercent,
  formatUah,
  modelFor,
  sizesInStock,
  stockTotal,
} from '../src/shared/config/sale-stock.ts';

const sale = JSON.parse(readFileSync(new URL('../src/shared/config/sale.json', import.meta.url), 'utf8'));
const by = Object.fromEntries(sale.products.map((p) => [p.slug, p]));

test("five garments, 23 pieces, the owner's stock per size", () => {
  assert.equal(sale.products.length, 5);
  assert.equal(
    sale.products.reduce((n, p) => n + stockTotal(p.stock), 0),
    23
  );
  assert.deepEqual(by['rozprodazh-hoodie-vershnyk'].stock, { S: 3, M: 3, L: 4 });
  assert.deepEqual(by['rozprodazh-hoodie-vershnyk-sira'].stock, { L: 1 });
  assert.deepEqual(by['rozprodazh-tee-shchilnyi-dril'].stock, { S: 2, L: 5 });
  assert.deepEqual(by['rozprodazh-tee-vershnyk'].stock, { L: 1 });
  assert.deepEqual(by['rozprodazh-tee-shchilnyi-dril-bila'].stock, { M: 1, L: 2, XL: 1 });
});

test('sale prices (owner 2026-12-24): tees 666, hoodies 1666, old prices struck through', () => {
  for (const p of sale.products) {
    assert.equal(p.price, p.garment === 'hoodie' ? 1666 : 666, p.slug);
    assert.equal(p.oldPrice, p.garment === 'hoodie' ? 2500 : 1200, p.slug);
  }
});

test('discount in whole percent next to the price; prices formatted the same on server and client', () => {
  assert.equal(discountPercent(1666, 2500), 33);
  assert.equal(discountPercent(666, 1200), 45);
  assert.equal(discountPercent(666, null), null);
  assert.equal(discountPercent(1200, 1200), null);
  assert.equal(formatUah(1666), '1\u00a0666\u00a0грн');
  assert.equal(formatUah(666), '666\u00a0грн');
  assert.equal(formatUah(12345), '12\u00a0345\u00a0грн');
});

test('the sale ends at New Year, Kyiv time', () => {
  assert.equal(new Date(SALE_ENDS_AT).toISOString(), '2026-12-31T22:00:00.000Z');
});

test('every product has a versioned texture and poster, a model and only known sizes', () => {
  assert.deepEqual(sale.sizes, SALE_SIZES);
  const slugs = new Set();
  for (const p of sale.products) {
    assert.ok(!slugs.has(p.slug), `duplicate ${p.slug}`);
    slugs.add(p.slug);
    assert.match(p.mapUrl, /^\/3d\/textures\/.+\.webp\?v=[0-9a-f]{12}$/, p.slug);
    assert.match(p.fallback, /^\/assets\/img\/.+\.webp\?v=[0-9a-f]{12}$/, p.slug);
    assert.equal(modelFor(p.garment), p.garment === 'hoodie' ? '/3d/models/hoodie-3.glb' : undefined, p.slug);
    for (const size of Object.keys(p.stock)) assert.ok(SALE_SIZES.includes(size), `${p.slug}: ${size}`);
  }
});

test('sizes in stock keep the site order and skip empty ones', () => {
  assert.deepEqual(sizesInStock({ L: 2, S: 1, XL: 0 }), ['S', 'L']);
  assert.equal(stockTotal({ L: 2, S: 1, XL: 0 }), 3);
  assert.equal(stockTotal({}), 0);
});
