// src/widgets/Sale/SaleHero.tsx
// Шапка /rozprodazh: бренд розділу, назва одним рядком, «Розпродаж до Нового року» і таймер — більше нічого
// (поправки власника 2026-12-24).
import { SALE } from '@/shared/config/sale';
import { stockTotal } from '@/shared/config/sale-stock';
import { SaleCountdown } from './SaleCountdown';
import styles from './Sale.module.scss';

export const saleTotal = () => SALE.products.reduce((n, p) => n + stockTotal(p.stock), 0);

export const SaleHero = () => (
  <header className={styles.hero}>
    <p className={styles.eyebrow}>{SALE.eyebrow}</p>
    <h1 className={styles.title}>{SALE.title}</h1>
    <p className={styles.lead}>{SALE.lead}</p>
    <p className={styles.countdown}>
      <SaleCountdown />
    </p>
  </header>
);
