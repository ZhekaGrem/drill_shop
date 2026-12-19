// src/features/admin/model/refund.ts
// Правила кнопки «Повернути кошти» в адмінці. Гроші повертає бекенд через API mono з позиціями замовлення —
// лише так каса робить фіскальний чек повернення; кнопка в кабінеті mono чека не дає.
export type RefundableOrder = { status: string; paymentStatus: string };

export const REFUND_NOTE =
  'Гроші повернуться на картку покупця, чек повернення піде йому на email. Кнопкою «Повернути платіж» у кабінеті mono не користуйся: вона не створює чек.';

export function canRefundOrder(order: RefundableOrder): boolean {
  return order.paymentStatus === 'PAID' && order.status !== 'CANCELLED';
}

/** До відправки — скасування, після — статус «Повернено»; товар на склад в обох випадках */
export function refundConsequence(order: RefundableOrder): string {
  return order.status === 'SHIPPED' || order.status === 'DELIVERED'
    ? 'Замовлення отримає статус «Повернено», товар повернеться на склад.'
    : 'Замовлення буде скасовано, товар повернеться на склад.';
}
