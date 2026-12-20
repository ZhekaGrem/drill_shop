// src/widgets/EDrop/Hero.tsx
// Шапка /yedrop: по центру ім'я артистки, дата релізу і таймер до нього — більше нічого (рішення власника).
'use client';

import { EDROP, formatReleaseDate } from '@/shared/config/edrop';
import { Countdown } from './Countdown';
import styles from './EDrop.module.scss';

export const Hero = () => (
  <header className={styles.hero}>
    <h1 className={styles.heroTitle}>{EDROP.headline}</h1>
    <p className={styles.heroDate}>Реліз {formatReleaseDate(EDROP.releaseDate)}</p>
    <p className={styles.heroCountdown}>
      <Countdown />
    </p>
  </header>
);
