// src/shared/config/sale.ts
// Різдвяний розпродаж «Проклятий ***» (/rozprodazh), рішення власника 2026-12-24: пʼять речей з наявності,
// ціни поки старі (футболка 1200, боба 2500). Джерело товарів — sale.json (назви, ціни, залишок на розмір;
// mapUrl/fallback пишуть scripts/sale/build-textures.py і publish-posters.cjs). Копія сторінки — тут.
import manifest from './sale.json';
import { SALE_ENDS_AT } from './sale-stock';
import type { SaleProduct, SaleSize } from './sale-stock';

export const SALE = {
  path: '/rozprodazh',
  /** Надзаголовок: бренд розділу, цензурою, як скрізь на сайті («є. ***») */
  eyebrow: 'Проклятий ***',
  title: 'Різдвяний розпродаж «Торчин»',
  lead: 'Розпродаж до Нового року',
  /** Кінець розпродажу: таймер у шапці тікає до цієї миті */
  endsAt: SALE_ENDS_AT,
  /** Метаопис сторінки */
  description: 'Проклятий ***: різдвяний розпродаж футболок і боб з наявності, кожна річ у 3D.',
  /** Перший блок головної зі знаком «Проклятий ***» у 3D (власник 2026-12-24); false — блоку нема */
  showOnHome: true,
  home: {
    title: 'Розпродаж «Торчин»',
    subtitle: 'Розпродаж тряпок групи Проклятий ***',
    cta: 'До розпродажу',
  },
  /** Підпис кнопки, поки колекції ще нема в БД (до фази activate) */
  soon: 'Скоро',
  collection: manifest.collection,
  sizes: manifest.sizes as SaleSize[],
  products: manifest.products as SaleProduct[],
} as const;
