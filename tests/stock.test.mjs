// tests/stock.test.mjs — `npm test`. Node сам знімає типи з .ts, тож тест бере модуль як є.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isCollectionSoldOut, isProductSoldOut, stockOf } from '../src/widgets/ProductV2/stock.ts';

test('free stock is quantity minus reserved, as in BuyPanel', () => {
  assert.equal(stockOf({ quantity: 4, reservedQuantity: 6 }), -2);
  assert.equal(stockOf({}), 0);
});

test('a product without sizes is sold out when its own stock is used up', () => {
  // Хустинка на 2026-12-07: 4 на складі, 6 у резерві
  assert.equal(isProductSoldOut({ quantity: 4, reservedQuantity: 6, variants: [] }), true);
  assert.equal(isProductSoldOut({ quantity: 0, reservedQuantity: 0 }), true);
  assert.equal(isProductSoldOut({ quantity: 5, reservedQuantity: 0, variants: [] }), false);
});

test('with sizes only the sizes count: product.quantity is 0 for every seeded product', () => {
  // Кепка: сток живе в розмірі L, а product.quantity = 0 (рушій засіву)
  assert.equal(isProductSoldOut({ quantity: 0, variants: [{ quantity: 5, reservedQuantity: 0 }] }), false);
  assert.equal(
    isProductSoldOut({
      quantity: 7,
      variants: [
        { quantity: 1, reservedQuantity: 1 },
        { quantity: 0, reservedQuantity: 0 },
      ],
    }),
    true
  );
});

test('a collection is sold out only when every product is, and never when empty', () => {
  const gone = { quantity: 0, variants: [] };
  const left = { quantity: 2, variants: [] };
  assert.equal(isCollectionSoldOut([gone]), true);
  assert.equal(isCollectionSoldOut([gone, left]), false);
  assert.equal(isCollectionSoldOut([]), false);
});
