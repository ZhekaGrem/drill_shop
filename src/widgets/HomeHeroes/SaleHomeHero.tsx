// src/widgets/HomeHeroes/SaleHomeHero.tsx
// Перший блок головної (власник 2026-12-24): «Розпродаж «Торчин»», знак групи «Проклятий ***» у 3D, що крутиться,
// і кнопка на /rozprodazh. Розкладка та сама, що в героя релізу; Windows 98 — у вікні.
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/shared/components/Button/Button';
import { ArrowRight } from '@/shared/components/Svg';
import { SALE } from '@/shared/config/sale';
import { useDesign } from '@/shared/hooks/useDesign';
import { Windows98WindowBar } from '@/shared/components/Windows98/Windows98';
import windows from '@/shared/components/Windows98/windows-hero.module.scss';
import { SaleLogoStage } from '@/widgets/HeroVisual/ChristmasStage';
import styles from './HomeHeroes.module.scss';

const LABEL = 'Знак групи «Проклятий» — 3D-модель';

export const SaleHomeHero = () => {
  const router = useRouter();
  const win98 = useDesign() === 'win98';
  const { title, subtitle, cta } = SALE.home;
  const action = (
    <Button size="lg" variant="primary" onClick={() => router.push(SALE.path)}>
      {cta} <ArrowRight size={20} />
    </Button>
  );

  if (win98) {
    return (
      <section id="sale" className={`${styles.hero} ${windows.hero}`} data-store-window="">
        <Windows98WindowBar>
          <h1>{title}</h1>
        </Windows98WindowBar>
        <div className={`${styles.heroText} ${windows.heroText}`}>
          <p className={`${styles.heroSubtitle} ${windows.heroSubtitle}`}>{subtitle}</p>
          <div className={`${styles.heroActions} ${windows.heroActions}`}>{action}</div>
        </div>
        <div className={`${styles.heroVisualWrap} ${windows.heroVisualWrap}`}>
          <SaleLogoStage label={LABEL} />
        </div>
      </section>
    );
  }

  return (
    <section id="sale" className={`${styles.hero} ${styles.heroCompact}`}>
      <div className={styles.heroText}>
        <h1 className={styles.heroTitle}>{title}</h1>
        <p className={styles.heroSubtitle}>{subtitle}</p>
        <div className={styles.heroActions}>{action}</div>
      </div>
      <div className={styles.heroVisualWrap}>
        <SaleLogoStage label={LABEL} />
      </div>
    </section>
  );
};
