// src/features/checkout/paymentMethods.ts
// Способи оплати в чекауті. З 2026-12-19 ye-dril.com приймає лише картку онлайн (monobank): накладений платіж
// власник прибрав, а бекенд відхиляє інші способи для цього бренду. Список лишається списком, щоб новий спосіб
// додавався одним рядком.

export type CheckoutPaymentMethod = 'monobank';

type PaymentMethodOption = { value: CheckoutPaymentMethod; label: string; description: string };

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    value: 'monobank',
    label: 'Карткою онлайн',
    description: 'Apple Pay, Google Pay або карткою на захищеній сторінці monobank. Чек прийде на пошту.',
  },
];

export const DEFAULT_PAYMENT_METHOD: CheckoutPaymentMethod = 'monobank';
