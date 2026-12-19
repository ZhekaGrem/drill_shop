// Кнопка «Повернути кошти» в адмінці: коли її показувати і що вона обіцяє власнику.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canRefundOrder, refundConsequence, REFUND_NOTE } from '../src/features/admin/model/refund.ts';

test('only a paid, not yet cancelled order can be refunded', () => {
  assert.equal(canRefundOrder({ status: 'PENDING', paymentStatus: 'PAID' }), true);
  assert.equal(canRefundOrder({ status: 'DELIVERED', paymentStatus: 'PAID' }), true);
  assert.equal(canRefundOrder({ status: 'PENDING', paymentStatus: 'PENDING' }), false);
  assert.equal(canRefundOrder({ status: 'CANCELLED', paymentStatus: 'PAID' }), false);
  assert.equal(canRefundOrder({ status: 'CANCELLED', paymentStatus: 'REFUNDED' }), false);
});

test('the owner is told what happens to the order and the stock', () => {
  assert.match(refundConsequence({ status: 'PENDING', paymentStatus: 'PAID' }), /скасовано/);
  assert.match(refundConsequence({ status: 'PENDING', paymentStatus: 'PAID' }), /склад/);
  assert.match(refundConsequence({ status: 'DELIVERED', paymentStatus: 'PAID' }), /Повернено/);
  assert.match(REFUND_NOTE, /кабінеті mono/);
});
