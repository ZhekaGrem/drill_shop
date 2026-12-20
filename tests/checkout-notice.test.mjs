// Червоне попередження в підсумку замовлення (власник 2026-12-20): виготовлення і доставка до 14 днів.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DELAY_NOTICE } from '../src/features/checkout/orderNotice.ts';

test("checkout warns in the owner's words that an order can take up to 14 days", () => {
  assert.equal(
    DELAY_NOTICE,
    'Виготовлення і доставка вашого замовлення може зайняти до 14 днів ' +
      "(у зв'язку з відсутністю світла, війною і голодом). " +
      'Перепрошуємо страшно, але то ваш вибір. Але ми пошлемо. Амінь.'
  );
});
