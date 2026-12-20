// src/widgets/EDrop/MerchGrid.tsx
// «Мерч» на /yedrop: усі видимі колекції, кожна — 3D-сцена, що крутиться, як герої на головній (рішення власника
// 2026-12-20). Щоб не класти телефон, сцена живе лише поки картка на екрані й поки є слот (scene-budget.ts);
// решту часу на місці сцени стоїть постер колекції.
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useInView } from 'react-intersection-observer';
import { Section } from '@/shared/components/Section/Section';
import { Win98Window } from '@/shared/components/Windows98/Win98Window';
import { useDesign } from '@/shared/hooks/useDesign';
import { HeroVisual } from '@/widgets/HeroVisual/HeroVisual';
import { pluralDesigns, type CollectionDef } from '@/widgets/ProductV2/collections';
import { useSceneBudget } from './scene-budget';
import styles from './EDrop.module.scss';

const CATALOG = { href: '/catalog', label: 'Весь каталог' };
const noop = () => {};

const MerchCard = ({ col }: { col: CollectionDef }) => {
  // Без triggerOnce: картка, що поїхала з екрана, віддає сцену і повертається до постера
  const { ref, inView } = useInView({ threshold: 0.3, rootMargin: '80px 0px' });
  const live = useSceneBudget(inView);
  const first = Object.keys(col.designs)[0];
  const count = col.items.length;

  return (
    <li ref={ref} className={styles.merchCard}>
      <div className={styles.merchStage}>
        {live && first ? (
          <HeroVisual designs={col.designs} switcher="none" value={first} onChange={noop} stageSize="100%" compact />
        ) : (
          <Image src={col.cover} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" />
        )}
      </div>
      <Link href={col.href} className={styles.merchCaption}>
        <strong>{col.title}</strong>
        <span>
          {count} {pluralDesigns(count)}
        </span>
      </Link>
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
