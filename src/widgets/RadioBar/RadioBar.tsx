// src/widgets/RadioBar/RadioBar.tsx
//
// Тонка смуга Радіо Цибулі внизу кожної сторінки: зліва рядок «Зараз грає», що
// пливе, коли не влазить, справа дві кнопки — «Увімкнути/Пауза» і «Зашафлити».
// Плеєр — скрипт самого радіо (features/radio), тут лише кнопки до нього. Смуга
// живе в LayoutWrapper, тож музика не уривається при переходах між сторінками.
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
        {/* Видимий рядок пливе, лише поки радіо грає: «Пауза» зупиняє і його.
            Читачеві екрана — окремий тихий регіон: трек і збої, без
            «Вмикаємо…» на кожну буферизацію */}
        <div className={styles.now} aria-hidden="true">
          <Marquee text={radioLine(radio)} moving={radio.playing} />
        </div>
        <span className="sr-only" role="status">
          {radioAnnouncement(radio)}
        </span>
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
      </div>
    </section>
  );
}
