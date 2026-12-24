// src/widgets/Sale/SaleHero.tsx
// Шапка /rozprodazh: бренд розділу, назва, рядок про що це, таймер до Нового року і рядок цін з кількістю штук.
import { SALE } from '@/shared/config/sale';
import { formatUah, stockTotal } from '@/shared/config/sale-stock';
import { SaleCountdown } from './SaleCountdown';
import styles from './Sale.module.scss';

export const saleTotal = () => SALE.products.reduce((n, p) => n + stockTotal(p.stock), 0);

const priceOf = (garment: 'tshirt' | 'hoodie') =>
  Math.min(...SALE.products.filter((p) => p.garment === garment).map((p) => p.price));

export const SaleHero = () => (
  <header className={styles.hero}>
    <p className={styles.eyebrow}>{SALE.eyebrow}</p>
    <h1 className={styles.title}>{SALE.title}</h1>
    <p className={styles.lead}>{SALE.lead}</p>
    <p className={styles.countdown}>
      <SaleCountdown />
    </p>
    <p className={styles.meta}>
      {saleTotal()} шт. · футболки {formatUah(priceOf('tshirt'))} · боби {formatUah(priceOf('hoodie'))}
    </p>
  </header>
);
