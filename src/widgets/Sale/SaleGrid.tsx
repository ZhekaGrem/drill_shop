// src/widgets/Sale/SaleGrid.tsx
// Сітка речей розпродажу в порядку sale.json (список власника): стовпчик на телефоні, 2–3 колонки ширше.
'use client';

import { SALE } from '@/shared/config/sale';
import { SaleCard } from './SaleCard';
import { useSaleLive } from './useSaleLive';
import styles from './Sale.module.scss';

export const SaleGrid = () => {
  const live = useSaleLive();
  return (
    <ul className={styles.grid}>
      {SALE.products.map((product) => (
        <SaleCard key={product.slug} product={product} live={live?.[product.slug]} />
      ))}
    </ul>
  );
};
