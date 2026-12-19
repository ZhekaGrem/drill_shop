// src/widgets/EDrop/Countdown.tsx
// Таймер до релізу. На сервері часу «зараз» немає, тож до монтування тримаємо порожнє місце, а після — тікаємо
// щосекунди; коли реліз настав, кажемо про це замість нулів.
'use client';

import { useEffect, useState } from 'react';
import { EDROP, countdownTo, formatCountdown } from '@/shared/config/edrop';
import type { Countdown as CountdownLeft } from '@/shared/config/edrop';

/** undefined — ще не змонтовано; null — реліз настав */
function useCountdown(targetIso: string): CountdownLeft | null | undefined {
  const [left, setLeft] = useState<CountdownLeft | null | undefined>(undefined);

  useEffect(() => {
    const target = new Date(targetIso);
    const tick = () => setLeft(countdownTo(target, new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return left;
}

export const Countdown = ({ className }: { className?: string }) => {
  const left = useCountdown(EDROP.releaseAt);

  if (left === undefined) {
    return (
      <span className={className} aria-hidden="true">
        &nbsp;
      </span>
    );
  }
  if (left === null) return <span className={className}>Уже вийшло</span>;

  return (
    <span className={className}>
      До релізу <time dateTime={EDROP.releaseAt}>{formatCountdown(left)}</time>
    </span>
  );
};
