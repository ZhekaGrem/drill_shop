// src/features/checkout/paymentMethods.ts
// Способи оплати в чекауті. Картка онлайн (monobank) зʼявляється лише з прапорцем cardPaymentEnabled: його
// вмикаємо, коли токен еквайрингу ФОП уже на сервері, інакше покупець упирався б у помилку оплати.

export type CheckoutPaymentMethod = 'monobank' | 'cash_on_delivery';

type PaymentMethodOption = { value: CheckoutPaymentMethod; label: string; description: string };

const CARD: PaymentMethodOption = {
  value: 'monobank',
  label: 'Карткою онлайн',
  description: 'Apple Pay, Google Pay або карткою на захищеній сторінці monobank. Чек прийде на пошту.',
};

const ON_DELIVERY: PaymentMethodOption = {
  value: 'cash_on_delivery',
  label: 'Оплата при отриманні',
  description: 'Готівкою або карткою у відділенні Нової Пошти.',
};

export const paymentMethodsFor = (cardPayment: boolean): PaymentMethodOption[] =>
  cardPayment ? [CARD, ON_DELIVERY] : [ON_DELIVERY];

export const defaultPaymentMethod = (cardPayment: boolean): CheckoutPaymentMethod =>
  cardPayment ? 'monobank' : 'cash_on_delivery';
