// src/widgets/EDrop/MerchGrid.tsx
// «Мерч» на /yedrop: усі видимі колекції, кожна — 3D-сцена, що крутиться, як герої на головній, і гортає свої
// дизайни по колу щосекунди (рішення власника 2026-12-20). Без підписів і без мініатюр: у правому верхньому
// куті картки маленька кругла кнопка з торбинкою (та сама, що й кошик у шапці), яка веде на той товар, що зараз на сцені. Навести курсор або
// сфокусувати — гортання стає, щоб клікнути саме те, що бачиш.
// Щоб не класти телефон, сцена живе лише поки картка на екрані й поки є слот (scene-budget.ts).
'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { IconShoppingBag } from '@tabler/icons-react';
import { useInView } from 'react-intersection-observer';
import { Section } from '@/shared/components/Section/Section';
import { Win98Window } from '@/shared/components/Windows98/Win98Window';
import { useDesign } from '@/shared/hooks/useDesign';
import { CATALOG_HIDDEN } from '@/shared/config/holiday-pause';
import { HeroVisual } from '@/widgets/HeroVisual/HeroVisual';
import { SoldOutPlate } from '@/widgets/HomeHeroes/SoldOutPlate';
import type { CollectionDef } from '@/widgets/ProductV2/collections';
import { cycleDelay, nextDesignKey } from './design-cycle';
import { useSceneBudget } from './scene-budget';
import styles from './EDrop.module.scss';

// Святковий режим: без посилання на каталог
const CATALOG = CATALOG_HIDDEN ? undefined : { href: '/catalog', label: 'Весь каталог' };

const MerchCard = ({ col }: { col: CollectionDef }) => {
  // Без triggerOnce: картка, що поїхала з екрана, віддає сцену і повертається до постера
  const { ref, inView } = useInView({ threshold: 0.3, rootMargin: '80px 0px' });
  const live = useSceneBudget(inView);
  const keys = useMemo(() => Object.keys(col.designs), [col.designs]);
  const [active, setActive] = useState(keys[0]);
  const [held, setHeld] = useState(false);

  // Гортання йде лише поки сцена жива, дизайнів більше одного і картку не тримають
  useEffect(() => {
    if (!live || held || keys.length < 2) return;
    const next = nextDesignKey(keys, active);
    const timer = window.setTimeout(() => setActive(next), cycleDelay(col.designs, active, next));
    return () => window.clearTimeout(timer);
  }, [live, held, keys, active, col.designs]);

  const design = col.designs[active] ?? col.designs[keys[0]];

  return (
    <li
      ref={ref}
      className={styles.merchCard}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}>
      <h3 className="sr-only">{col.title}</h3>
      <div className={styles.merchStage}>
        {col.soldOut && <SoldOutPlate />}
        {/* Кнопка веде на той дизайн, що зараз на сцені; поки курсор на картці, гортання стоїть */}
        {/* Святковий режим: каталог схований — моделі крутяться без кнопки покупки */}
        {!CATALOG_HIDDEN && (
          <Link
            href={`/v2/a/${active}`}
            className={styles.merchGo}
            aria-label={`${col.title}${design ? ` — ${design.label}` : ''}: до товару`}
            title="Купити">
            <IconShoppingBag size={20} stroke={2} aria-hidden="true" />
          </Link>
        )}
        <div className={styles.merchScene}>
          {live && design ? (
            <HeroVisual
              designs={col.designs}
              switcher="none"
              value={active}
              onChange={setActive}
              stageSize="100%"
              compact
            />
          ) : (
            <Image
              src={design?.fallback ?? col.cover}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            />
          )}
        </div>
      </div>
    </li>
  );
};

export const MerchGrid = ({ collections }: { collections: CollectionDef[] }) => {
  const design = useDesign();
  if (collections.length === 0) return null;

  const grid = (
    <ul className={styles.merchGrid}>
      {collections.map((col) => (
        <MerchCard key={col.key} col={col} />
      ))}
    </ul>
  );

  if (design === 'win98') {
    return (
      <Win98Window title="Мерч" action={CATALOG} status={`Колекцій: ${collections.length}`}>
        {grid}
      </Win98Window>
    );
  }
  return (
    <Section title="Мерч" action={CATALOG}>
      {grid}
    </Section>
  );
};
