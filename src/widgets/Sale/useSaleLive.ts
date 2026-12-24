// src/widgets/Sale/useSaleLive.ts
// Живий бік розпродажу з GET /collections: id товару й варіантів для кошика, залишок після резервів, ціна.
// Поки колекції нема в БД (до фази activate сид-скрипта) — картки живуть з конфігу sale.json і кнопка
// неактивна. Той самий кеш запиту, що й у решти проєкцій (RAW_COLLECTIONS_QUERY_KEY).
'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchRawCollections, RAW_COLLECTIONS_QUERY_KEY } from '@/shared/api/collections';
import { SALE } from '@/shared/config/sale';
import { SALE_SIZES, type SaleSize, type SaleStock } from '@/shared/config/sale-stock';
import { stockOf } from '@/widgets/ProductV2/stock';

interface ApiVariant {
  id: string;
  sku: string;
  name?: string | null;
  price: number;
  quantity: number;
  reservedQuantity: number;
  options?: { size?: string } | null;
  promoType?: string | null;
  promoConfig?: unknown;
  promoEndsAt?: string | null;
}

interface ApiProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  unitValue?: number | null;
  images: { url: string; isPrimary?: boolean }[];
  variants?: ApiVariant[];
  promoType?: string | null;
  promoConfig?: unknown;
  promoEndsAt?: string | null;
}

interface ApiSaleCollection {
  slug: string;
  products: ApiProduct[];
}

export interface LiveVariant {
  id: string;
  size: SaleSize;
  stock: number;
  price: number;
}

export interface LiveProduct {
  id: string;
  price: number;
  stock: SaleStock;
  variants: LiveVariant[];
  /** Снапшот для гостьового кошика — та сама форма, що buildCartSnapshot на сторінці товару */
  snapshot: Record<string, unknown>;
}

const isSaleSize = (size: string): size is SaleSize => (SALE_SIZES as readonly string[]).includes(size);

const toLive = (p: ApiProduct): LiveProduct => {
  const variants: LiveVariant[] = [];
  for (const v of p.variants ?? []) {
    const size = String(v.options?.size ?? '');
    if (isSaleSize(size)) variants.push({ id: v.id, size, stock: stockOf(v), price: v.price || p.price });
  }
  const stock: SaleStock = {};
  for (const v of variants) stock[v.size] = (stock[v.size] ?? 0) + Math.max(0, v.stock);
  return {
    id: p.id,
    price: variants[0]?.price ?? p.price,
    stock,
    variants,
    snapshot: {
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      unitValue: p.unitValue,
      primaryImage: p.images?.find((img) => img.isPrimary) ?? p.images?.[0] ?? null,
      variants: p.variants,
      promoType: p.promoType,
      promoConfig: p.promoConfig,
      promoEndsAt: p.promoEndsAt,
    },
  };
};

/** undefined — ще вантажиться; {} — колекції нема в БД; інакше товари розпродажу за slug */
export const useSaleLive = (): Record<string, LiveProduct> | undefined => {
  const { data } = useQuery({ queryKey: RAW_COLLECTIONS_QUERY_KEY, queryFn: fetchRawCollections });
  if (!data) return undefined;
  const col = (data as unknown as ApiSaleCollection[]).find((c) => c.slug === SALE.collection.slug);
  if (!col) return {};
  return Object.fromEntries(col.products.map((p) => [p.slug, toLive(p)]));
};
