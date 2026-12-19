// src/widgets/EDrop/Hero.tsx
// Шапка /edrop: по центру ім'я артистки і дата релізу — більше нічого (рішення власника 2026-12-19).
import { EDROP, formatReleaseDate } from '@/shared/config/edrop';
import styles from './EDrop.module.scss';

export const Hero = () => (
  <header className={styles.hero}>
    <h1 className={styles.heroTitle}>{EDROP.artist}</h1>
    <p className={styles.heroDate}>Реліз {formatReleaseDate(EDROP.releaseDate)}</p>
  </header>
);
