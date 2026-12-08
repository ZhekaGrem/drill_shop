// src/widgets/RadioBar/RadioBar.tsx
//
// Тонка смуга Радіо Цибулі внизу кожної сторінки: «Увімкнути/Пауза»,
// «Зашафлити» і рядок «Зараз грає», що пливе, коли не влазить. Плеєр — скрипт
// самого радіо (features/radio), тут лише кнопки до нього. Смуга живе в
// LayoutWrapper, тож музика не уривається при переходах між сторінками.
//
// Розмітка одна на всі дизайни сайту; вигляд кожного — скін у
// RadioBar.module.scss за атрибутом data-design на <html>.
'use client';
import React from 'react';
import {
  IconArrowsShuffle,
  IconLoader2,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
} from '@tabler/icons-react';
import { radioAnnouncement, radioLine, useTsybuliaRadio } from '@/features/radio';
import { Marquee } from '@/shared/components/Marquee';
import styles from './RadioBar.module.scss';

/** Цибуля — логотип радіо, той самий контур, що в його власному плеєрі (radio.js) */
const OnionLogo = () => (
  <svg
    className={styles.logo}
    viewBox="0 0 70 80"
    fill="none"
    stroke="currentColor"
    strokeWidth="4"
    strokeLinecap="round"
    aria-hidden="true">
    <path d="M35 27C26 21 27 9 22 5M35 27C33 13 42 8 43 2M35 27C40 15 48 15 52 9M35 27C28 35 8 37 8 55c0 14 12 22 27 22s27-8 27-22c0-18-20-20-27-28Z" />
    <path d="M35 29C22 41 20 49 20 58c0 10 6 17 15 19M35 29c13 12 15 20 15 29 0 10-6 17-15 19M35 29c-6 15-7 29 0 48M35 29c6 15 7 29 0 48" />
  </svg>
);

export function RadioBar() {
  const radio = useTsybuliaRadio();
  const loading = radio.state === 'loading';
  const PlayIcon = loading ? IconLoader2 : radio.playing ? IconPlayerPauseFilled : IconPlayerPlayFilled;
  const playLabel = radio.playing ? 'Пауза' : 'Увімкнути радіо';

  return (
    <section
      className={styles.bar}
      // Смуга не їде разом зі сторінкою під час переходу — як хедер і футер
      // (правила site-radio в globals.css). Inline, бо в SCSS-модулі імʼя захешувалось би.
      style={{ viewTransitionName: 'site-radio' }}
      aria-label="Радіо Цибуля"
      data-state={radio.state}
      data-playing={radio.playing ? '' : undefined}>
      <div className={styles.inner}>
        <OnionLogo />
        <button
          type="button"
          className={styles.play}
          onClick={radio.toggle}
          aria-label={playLabel}
          title={playLabel}>
          <PlayIcon size={18} aria-hidden="true" className={loading ? styles.spin : undefined} />
        </button>
        <button
          type="button"
          className={styles.shuffle}
          onClick={radio.shuffle}
          aria-label="Зашафлити — інший трек"
          title="Зашафлити">
          <IconArrowsShuffle size={18} aria-hidden="true" />
        </button>
        {/* Наліпку видно лише в стрітвірі, еквалайзер — у всіх; обидва — оздоба */}
        <span className={styles.sticker} aria-hidden="true">
          Ефір
        </span>
        <span className={styles.eq} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {/* Видимий рядок пливе, лише поки радіо грає: «Пауза» зупиняє і його.
            Читачеві екрана — окремий тихий регіон: трек і збої, без
            «Вмикаємо…» на кожну буферизацію */}
        <div className={styles.now} aria-hidden="true">
          <Marquee text={radioLine(radio)} moving={radio.playing} />
        </div>
        <span className="sr-only" role="status">
          {radioAnnouncement(radio)}
        </span>
      </div>
    </section>
  );
}
