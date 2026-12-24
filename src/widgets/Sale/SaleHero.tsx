// src/widgets/Sale/SaleHero.tsx
// Шапка /rozprodazh: бренд розділу, назва, один рядок про що це і рядок цін з кількістю штук.
import { SALE } from '@/shared/config/sale';
import { stockTotal } from '@/shared/config/sale-stock';
import { formatPrice } from '@/shared/utils/format';
import styles from './Sale.module.scss';

export const saleTotal = () => SALE.products.reduce((n, p) => n + stockTotal(p.stock), 0);

const priceOf = (garment: 'tshirt' | 'hoodie') =>
  Math.min(...SALE.products.filter((p) => p.garment === garment).map((p) => p.price));

export const SaleHero = () => (
  <header className={styles.hero}>
    <p className={styles.eyebrow}>{SALE.eyebrow}</p>
    <h1 className={styles.title}>{SALE.title}</h1>
    <p className={styles.lead}>{SALE.lead}</p>
    <p className={styles.meta}>
      {saleTotal()} шт. · футболки {formatPrice(priceOf('tshirt'))} · боби {formatPrice(priceOf('hoodie'))}
    </p>
  </header>
);
