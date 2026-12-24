// src/widgets/HomeHeroes/ClosedHero.tsx
// Різдвяний блок «Ми зачинені» на головній під релізом (святковий режим, config/holiday-pause): текст ліворуч,
// ялинка, що крутиться, праворуч — та сама розкладка, що в героя релізу, але без кнопок: купувати поки нічого.
'use client';

import { HOLIDAY_PAUSE } from '@/shared/config/holiday-pause';
import { useDesign } from '@/shared/hooks/useDesign';
import { Windows98WindowBar } from '@/shared/components/Windows98/Windows98';
import windows from '@/shared/components/Windows98/windows-hero.module.scss';
import { ChristmasStage } from '@/widgets/HeroVisual/ChristmasStage';
import styles from './HomeHeroes.module.scss';

const LABEL = 'Різдвяна ялинка — 3D-модель';

export const ClosedHero = () => {
  const win98 = useDesign() === 'win98';
  const { title, text } = HOLIDAY_PAUSE.closed;

  if (win98) {
    return (
      <section id="closed" className={`${styles.hero} ${windows.hero}`} data-store-window="">
        <Windows98WindowBar>
          <h2>{title}</h2>
        </Windows98WindowBar>
        <div className={`${styles.heroText} ${windows.heroText}`}>
          <p className={`${styles.heroSubtitle} ${windows.heroSubtitle}`}>{text}</p>
        </div>
        <div className={`${styles.heroVisualWrap} ${windows.heroVisualWrap}`}>
          <ChristmasStage label={LABEL} />
        </div>
      </section>
    );
  }

  return (
    <section id="closed" className={`${styles.hero} ${styles.heroCompact}`}>
      <div className={styles.heroText}>
        <h2 className={styles.heroTitle}>{title}</h2>
        <p className={styles.heroSubtitle}>{text}</p>
      </div>
      <div className={styles.heroVisualWrap}>
        <ChristmasStage label={LABEL} />
      </div>
    </section>
  );
};
