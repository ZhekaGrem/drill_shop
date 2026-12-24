// Червоне попередження в підсумку замовлення (власник 2026-12-24): святкова версія.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DELAY_NOTICE } from '../src/features/checkout/orderNotice.ts';
import { SERVES_PEOPLE, payableTotal } from '../src/features/checkout/servesPeople.ts';

test("checkout warns in the owner's holiday words", () => {
  assert.equal(
    DELAY_NOTICE,
    'Доставка може зайняти кілька днів, бо зараз света. Тому беріт і живіт і бережіцці.'
  );
});

test('«Служу українському народу»: ticked — nothing to pay, the button and thanks change', () => {
  assert.equal(payableTotal(1332, false), 1332);
  assert.equal(payableTotal(1332, true), 0);
  assert.equal(SERVES_PEOPLE.label, 'Служу українському народу');
  assert.equal(SERVES_PEOPLE.thanks, 'Пудєкували, дріл безплатно');
  assert.equal(SERVES_PEOPLE.button, 'Замовити безкоштовно');
});
