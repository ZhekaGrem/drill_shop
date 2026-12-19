// Оплата в чекауті: з 2026-12-19 лише картка онлайн (накладений платіж власник прибрав); реквізити ФОП — з env Vercel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PAYMENT_METHOD, PAYMENT_METHODS } from '../src/features/checkout/paymentMethods.ts';
import { sellerRows, telHref } from '../src/shared/config/seller.ts';

test('checkout offers only card payment online, already selected', () => {
  assert.deepEqual(
    PAYMENT_METHODS.map((method) => method.value),
    ['monobank']
  );
  assert.equal(DEFAULT_PAYMENT_METHOD, 'monobank');
});

test('seller details skip what is not filled in yet, never show placeholders', () => {
  const rows = sellerRows(
    { name: 'ФОП Тест', taxId: '', address: 'м. Львів', phone: '' },
    'team@ye-dril.com'
  );
  assert.deepEqual(rows, [
    { label: 'Продавець', value: 'ФОП Тест' },
    { label: 'Адреса', value: 'м. Львів' },
    { label: 'Email', value: 'team@ye-dril.com' },
  ]);
});

test('a phone link keeps only the plus and digits', () => {
  assert.equal(telHref('+38 (093) 123-45-67'), 'tel:+380931234567');
});
