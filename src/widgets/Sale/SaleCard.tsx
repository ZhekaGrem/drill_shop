// src/widgets/Sale/SaleCard.tsx
// Картка речі розпродажу: 3D-сцена (поки картка на екрані й є слот, як у мерчі /yedrop), назва, ціна,
// розміри з залишком і «Додати в кошик». Залишок і id — живі з БД (useSaleLive), до активації — з конфігу
// й кнопка неактивна («Скоро»). Усе розібрали — табличка «Продано» над сценою, як на героях головної.
'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { IconShoppingBag } from '@tabler/icons-react';
import { useInView } from 'react-intersection-observer';
import { Button } from '@/shared/components/Button/Button';
import { useCart } from '@/features/cart/hooks/useCart';
import { SALE } from '@/shared/config/sale';
import { discountPercent, formatUah, modelFor, sizesInStock, stockTotal } from '@/shared/config/sale-stock';
import type { SaleProduct, SaleSize } from '@/shared/config/sale-stock';
import { useSceneBudget } from '@/widgets/EDrop/scene-budget';
import { HeroVisual } from '@/widgets/HeroVisual/HeroVisual';
import type { Design } from '@/widgets/HeroVisual/designs';
import { SoldOutPlate } from '@/widgets/HomeHeroes/SoldOutPlate';
import type { LiveProduct } from './useSaleLive';
import styles from './Sale.module.scss';

/** Свотч тканини для сцени (перемикача в картці нема, але Design його вимагає) */
const SWATCH: Record<string, string> = { чорна: '#080808', біла: '#f4f4f4', сіра: '#787878' };

export const SaleCard = ({ product, live }: { product: SaleProduct; live?: LiveProduct }) => {
  // Без triggerOnce: картка, що поїхала з екрана, віддає сцену і повертається до постера
  const { ref, inView } = useInView({ threshold: 0.3, rootMargin: '80px 0px' });
  const sceneLive = useSceneBudget(inView);
  const { addItem, isAddingItem } = useCart();
  const [picked, setPicked] = useState<SaleSize | null>(null);
  const [added, setAdded] = useState(false);

  const stock = live?.stock ?? product.stock;
  const price = live?.price ?? product.price;
  const total = stockTotal(stock);
  const soldOut = total <= 0;
  // Вибраний розмір, а коли його розібрали або ще не вибирали — перший із залишком
  const selected = picked && (stock[picked] ?? 0) > 0 ? picked : (sizesInStock(stock)[0] ?? null);
  const variant = live?.variants.find((v) => v.size === selected);
  const canBuy = Boolean(variant && variant.stock > 0);
  const discount = discountPercent(price, product.oldPrice);

  const design = useMemo<Design>(
    () => ({
      label: product.name,
      swatch: SWATCH[product.color] ?? '#080808',
      fallback: product.fallback,
      mapUrl: product.mapUrl,
      modelUrl: modelFor(product.garment),
    }),
    [product]
  );

  const handleAdd = () => {
    if (!live || !variant) return;
    // Кількість завжди 1 (як на сторінці товару); докупити можна степером у кошику
    addItem(live.id, 1, variant.id, live.snapshot);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const label = soldOut ? 'Продано' : !live ? SALE.soon : added ? 'Додано в кошик ✓' : 'Додати в кошик';

  return (
    <li ref={ref} className={styles.card} data-sold-out={soldOut ? '' : undefined}>
      <div className={styles.stage}>
        {soldOut && <SoldOutPlate />}
        <div className={styles.scene}>
          {sceneLive ? (
            <HeroVisual
              designs={{ [product.slug]: design }}
              switcher="none"
              value={product.slug}
              stageSize="100%"
              compact
            />
          ) : (
            <Image
              src={product.fallback}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            />
          )}
        </div>
      </div>

      <div className={styles.body}>
        <h2 className={styles.name}>{product.name}</h2>
        <p className={styles.priceRow}>
          {product.oldPrice != null && <s className={styles.oldPrice}>{formatUah(product.oldPrice)}</s>}
          <span className={styles.price}>{formatUah(price)}</span>
          {/* Знижка у відсотках, червоним — щоб люди бачили (власник 2026-12-24) */}
          {discount != null && <span className={styles.discount}>−{discount}%</span>}
        </p>
        <p className={styles.left}>{soldOut ? 'Усе розібрали' : `Лишилось ${total} шт.`}</p>

        <div className={styles.sizes} role="group" aria-label="Розмір">
          {SALE.sizes.map((size) => {
            const qty = stock[size] ?? 0;
            return (
              <button
                key={size}
                type="button"
                className={styles.size}
                aria-pressed={selected === size}
                disabled={qty <= 0}
                onClick={() => setPicked(size)}>
                <span className={styles.sizeLabel}>{size}</span>
                {qty > 0 && <small className={styles.count}>×{qty}</small>}
              </button>
            );
          })}
        </div>

        <Button
          size="lg"
          variant="primary"
          fullWidth
          disabled={soldOut || !canBuy || isAddingItem}
          onClick={handleAdd}>
          <IconShoppingBag size={20} stroke={2} aria-hidden="true" /> {label}
        </Button>
      </div>
    </li>
  );
};
