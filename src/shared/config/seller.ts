// src/shared/config/seller.ts
// Реквізити продавця — ФОП власника, на якого йдуть оплати. Їх вимагає закон «Про електронну комерцію» (ст. 7),
// і monobank перевіряє їх на сайті перед підключенням еквайрингу. Репозиторій публічний, тож значення лише з env
// Vercel, не з коду. Поки змінну не задано, рядок просто не показується: жодних заглушок на сайті.

export type Seller = { name: string; taxId: string; address: string; phone: string };

export const seller: Seller = {
  name: process.env.NEXT_PUBLIC_SELLER_NAME ?? '',
  taxId: process.env.NEXT_PUBLIC_SELLER_TAX_ID ?? '',
  address: process.env.NEXT_PUBLIC_SELLER_ADDRESS ?? '',
  phone: process.env.NEXT_PUBLIC_SELLER_PHONE ?? '',
};

/** Оплата карткою онлайн: вмикати, коли токен monobank ФОП уже на сервері */
export const cardPaymentEnabled = process.env.NEXT_PUBLIC_CARD_PAYMENT === 'on';

export const sellerRows = (details: Seller, email: string) =>
  [
    { label: 'Продавець', value: details.name },
    { label: 'РНОКПП', value: details.taxId },
    { label: 'Адреса', value: details.address },
    { label: 'Телефон', value: details.phone },
    { label: 'Email', value: email },
  ].filter((row) => row.value);

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
