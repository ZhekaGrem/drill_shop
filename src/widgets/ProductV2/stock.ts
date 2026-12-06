// src/widgets/ProductV2/stock.ts
// Вільний залишок і «розпродано». Один рахунок на панель покупки (BuyPanel) і табличку
// «Продано» на героях головної: табличка не може стояти там, де кнопка ще продає, і навпаки.

interface Stocked {
  quantity?: number;
  reservedQuantity?: number;
}

interface StockedProduct extends Stocked {
  variants?: Stocked[];
}

/** Вільний залишок: кількість мінус резерв під незакриті замовлення */
export const stockOf = (v: Stocked) => (v.quantity || 0) - (v.reservedQuantity || 0);

/** Купити нема чого. Є розміри — рахуються лише вони (product.quantity засів тримає нулем), нема — сам товар */
export const isProductSoldOut = (p: StockedProduct) =>
  p.variants?.length ? p.variants.every((v) => stockOf(v) <= 0) : stockOf(p) <= 0;

/** Розпродана вся колекція; порожня — ні (там нема що продавати, а не все продано) */
export const isCollectionSoldOut = (products: StockedProduct[]) =>
  products.length > 0 && products.every(isProductSoldOut);
