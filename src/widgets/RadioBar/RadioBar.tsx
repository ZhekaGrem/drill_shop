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
import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  IconArrowsShuffle,
  IconLoader2,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
} from '@tabler/icons-react';
import { radioAnnouncement, radioLine, useTsybuliaRadio } from '@/features/radio';
import { EDROP } from '@/shared/config/edrop';
import { Marquee } from '@/shared/components/Marquee';
import styles from './RadioBar.module.scss';

/** Скільки смуга ще видна на сторінці релізу, перш ніж відпливти */
const DOCK_AFTER_MS = 1400;

/**
 * На сторінці релізу (/yedrop) смуга за мить відпливає вниз і ховається, а місце під нею звільняється
 * (html[data-radio-bar='hidden'] у globals.css). Якщо радіо в цей момент грає — ставимо на паузу: музика без
 * кнопок була б пасткою, а на сторінці є свої тізери. Повернувся на інші сторінки — смуга знову на місці.
 */
function useDockedOnRelease(playing: boolean, toggle: () => void): boolean {
  const pathname = usePathname();
  const onRelease = pathname === EDROP.path;
  // Запамʼятовуємо, НА ЯКІЙ сторінці смуга відпливла: зміна шляху сама повертає її без setState в ефекті
  const [dockedAt, setDockedAt] = useState<string | null>(null);
  // Таймер читає свіжі playing/toggle через ref, щоб не перезапускатись від кожного тіку плеєра
  const latest = useRef({ playing, toggle });
  useEffect(() => {
    latest.current = { playing, toggle };
  });

  useEffect(() => {
    if (!onRelease) return;
    const timer = window.setTimeout(() => {
      if (latest.current.playing) latest.current.toggle();
      setDockedAt(pathname);
      document.documentElement.dataset.radioBar = 'hidden';
    }, DOCK_AFTER_MS);
    return () => {
      window.clearTimeout(timer);
      delete document.documentElement.dataset.radioBar;
    };
  }, [onRelease, pathname]);

  return onRelease && dockedAt === pathname;
}

export function RadioBar() {
  const radio = useTsybuliaRadio();
  const docked = useDockedOnRelease(radio.playing, radio.toggle);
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
      data-playing={radio.playing ? '' : undefined}
      data-docked={docked ? '' : undefined}
      aria-hidden={docked || undefined}>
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
