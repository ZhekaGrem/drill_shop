// src/shared/config/sale-stock.ts
// Чисті помічники різдвяного розпродажу (без JSON-імпорту, щоб тестуватись у node): розміри сайту,
// залишок на розмір, модель за типом речі. Самі товари — sale.json через sale.ts.
export const SALE_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
/** Розпродаж триває до Нового року за Києвом (рішення власника 2026-12-24) */
export const SALE_ENDS_AT = '2027-01-01T00:00:00+02:00';
export type SaleSize = (typeof SALE_SIZES)[number];
export type SaleGarment = 'tshirt' | 'hoodie';
/** Залишок на розмір; розміру нема в обʼєкті — нема в наявності */
export type SaleStock = Partial<Record<SaleSize, number>>;

export interface SaleProduct {
  slug: string;
  name: string;
  garment: SaleGarment;
  /** Колір тканини словом для підпису картки («чорна», «біла», «сіра») */
  color: string;
  price: number;
  /** Стара ціна для закресленої (власник вписує, коли дасть ціни розпродажу) */
  oldPrice: number | null;
  /** Ключ нової текстури зі scripts/sale/build-textures.py; null — чинна текстура «Проклятого» */
  texture: string | null;
  mapUrl: string;
  fallback: string;
  stock: SaleStock;
}

export const stockTotal = (stock: SaleStock): number =>
  SALE_SIZES.reduce((n, size) => n + (stock[size] ?? 0), 0);

/** Розміри з залишком у порядку сайту (S → XXL) */
export const sizesInStock = (stock: SaleStock): SaleSize[] =>
  SALE_SIZES.filter((size) => (stock[size] ?? 0) > 0);

/** Худі — своя модель; футболка — дефолтна tshirt.glb сцени (modelUrl не передаємо, як у useCollections) */
export const modelFor = (garment: SaleGarment): string | undefined =>
  garment === 'hoodie' ? '/3d/models/hoodie-3.glb' : undefined;

/**
 * «1 666 грн» з нерозривними пробілами. Не Intl: Node на Vercel віддає «₴», а Chrome — «грн» для тієї самої
 * локалі, і сторінка з цінами в розмітці падала на гідратації (React #418).
 */
export const formatUah = (n: number): string =>
  `${Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0грн`;

/** Знижка в цілих відсотках від старої ціни; null — старої ціни нема або вона не вища */
export const discountPercent = (price: number, oldPrice: number | null): number | null => {
  if (!oldPrice || oldPrice <= price) return null;
  // Цілими числами: 1 - 666/1200 у float дає 44.4999…, а має бути 44.5 → 45
  return Math.round(((oldPrice - price) * 100) / oldPrice);
};

/**
 * Вільний залишок розміру на розпродажі — сама quantity. Бекенд при замовленні робить quantity −n і
 * reserved +n, а відправка резерв не знімає, тож «quantity − reserved» віднімає продане вдруге
 * (2026-12-25 сайт показував 2 речі з 9). Замовлення бекенд теж пускає по quantity.
 */
export const saleStockOf = (v: { quantity?: number; reservedQuantity?: number }): number =>
  Math.max(0, v.quantity || 0);
