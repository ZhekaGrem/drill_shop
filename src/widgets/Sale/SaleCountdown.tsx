// src/widgets/Sale/SaleCountdown.tsx
// Таймер до кінця розпродажу (Новий рік за Києвом). На сервері часу «зараз» немає, тож до монтування тримаємо
// порожнє місце, а після — тікаємо щосекунди; коли час вийшов, кажемо про це замість нулів.
'use client';

import { useEffect, useState } from 'react';
import { countdownTo, formatCountdown } from '@/shared/config/edrop';
import type { Countdown } from '@/shared/config/edrop';
import { SALE } from '@/shared/config/sale';

export const SaleCountdown = ({ className }: { className?: string }) => {
  /** undefined — ще не змонтовано; null — розпродаж закінчився */
  const [left, setLeft] = useState<Countdown | null | undefined>(undefined);

  useEffect(() => {
    const target = new Date(SALE.endsAt);
    const tick = () => setLeft(countdownTo(target, new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (left === undefined) {
    return (
      <span className={className} aria-hidden="true">
        &nbsp;
      </span>
    );
  }
  if (left === null) return <span className={className}>Розпродаж закінчився</span>;
  return (
    <span className={className}>
      До кінця розпродажу <time dateTime={SALE.endsAt}>{formatCountdown(left)}</time>
    </span>
  );
};
