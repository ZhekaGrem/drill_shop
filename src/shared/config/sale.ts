// src/shared/config/sale.ts
// Різдвяний розпродаж «Проклятий ***» (/rozprodazh), рішення власника 2026-12-24: пʼять речей з наявності,
// ціни поки старі (футболка 1200, боба 2500). Джерело товарів — sale.json (назви, ціни, залишок на розмір;
// mapUrl/fallback пишуть scripts/sale/build-textures.py і publish-posters.cjs). Копія сторінки — тут.
import manifest from './sale.json';
import type { SaleProduct, SaleSize } from './sale-stock';

export const SALE = {
  path: '/rozprodazh',
  /** Надзаголовок: бренд розділу, цензурою, як скрізь на сайті («є. ***») */
  eyebrow: 'Проклятий ***',
  title: 'Різдвяний розпродаж «Торчин»',
  lead: 'Останні штуки з наявності. Що є, те є — хто перший.',
  /** Метаопис сторінки */
  description: 'Проклятий ***: різдвяний розпродаж футболок і боб з наявності, кожна річ у 3D.',
  /** Підпис кнопки, поки колекції ще нема в БД (до фази activate) */
  soon: 'Скоро',
  collection: manifest.collection,
  sizes: manifest.sizes as SaleSize[],
  products: manifest.products as SaleProduct[],
} as const;
