// Червоне попередження в підсумку замовлення (власник 2026-12-24): святкова версія.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DELAY_NOTICE } from '../src/features/checkout/orderNotice.ts';

test("checkout warns in the owner's holiday words", () => {
  assert.equal(
    DELAY_NOTICE,
    'Доставка може зайняти кілька днів, бо зараз света. Тому беріт і живіт і бережіцці.'
  );
});

test('no free-order checkbox: «Служу українському народу» removed when the shop reopened 2026-12-29', () => {
  const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? walk(path) : [path];
    });
  const root = fileURLToPath(new URL('../src/', import.meta.url));
  for (const file of walk(root).filter((f) => /\.(ts|tsx|scss)$/.test(f)))
    assert.doesNotMatch(readFileSync(file, 'utf8'), /servesUkrainianPeople|Служу українському народу/, file);
});
