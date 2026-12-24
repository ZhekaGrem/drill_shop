// src/shared/config/sale-stock.ts
// Чисті помічники різдвяного розпродажу (без JSON-імпорту, щоб тестуватись у node): розміри сайту,
// залишок на розмір, модель за типом речі. Самі товари — sale.json через sale.ts.
export const SALE_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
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
