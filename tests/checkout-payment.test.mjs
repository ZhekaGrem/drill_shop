// Оплата карткою онлайн вмикається прапорцем, коли токен monobank уже на сервері; реквізити ФОП — з env Vercel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultPaymentMethod, paymentMethodsFor } from '../src/features/checkout/paymentMethods.ts';
import { sellerRows, telHref } from '../src/shared/config/seller.ts';

test('without the card flag checkout offers only payment on delivery', () => {
  assert.deepEqual(
    paymentMethodsFor(false).map((method) => method.value),
    ['cash_on_delivery']
  );
  assert.equal(defaultPaymentMethod(false), 'cash_on_delivery');
});

test('with the card flag card payment comes first and is preselected', () => {
  assert.deepEqual(
    paymentMethodsFor(true).map((method) => method.value),
    ['monobank', 'cash_on_delivery']
  );
  assert.equal(defaultPaymentMethod(true), 'monobank');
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
