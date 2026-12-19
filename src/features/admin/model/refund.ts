// src/features/admin/model/refund.ts
// Правила кнопки «Повернути кошти» в адмінці. Гроші повертає бекенд через API mono з позиціями замовлення —
// лише так каса робить фіскальний чек повернення; кнопка в кабінеті mono чека не дає.
export type RefundableOrder = { status: string; paymentStatus: string };

export const REFUND_NOTE =
  'Гроші повернуться на картку покупця, чек повернення піде йому на email. Кнопкою «Повернути платіж» у кабінеті mono не користуйся: вона не створює чек.';

/** Поки гроші в нас — повертати можна, навіть якщо замовлення вже скасували вручну */
export function canRefundOrder(order: RefundableOrder): boolean {
  return order.paymentStatus === 'PAID';
}

/** До відправки — скасування, після — «Повернено»; склад вертається, якщо його ще не повернуло скасування */
export function refundConsequence(order: RefundableOrder): string {
  if (order.status === 'CANCELLED') {
    return 'Замовлення вже скасоване, товар на складі: повертаємо лише гроші.';
  }
  return order.status === 'SHIPPED' || order.status === 'DELIVERED' || order.status === 'REFUNDED'
    ? 'Замовлення отримає статус «Повернено», товар повернеться на склад.'
    : 'Замовлення буде скасовано, товар повернеться на склад.';
}
