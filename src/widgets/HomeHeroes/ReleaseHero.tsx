// src/widgets/HomeHeroes/ReleaseHero.tsx
// Герой релізу на головній: «Ніжна Оксана», дата, кнопка «До релізу» (/yedrop) і 3D-вініл, на якому альбоми
// «Дріл I–III» міняються самі. Та сама розкладка, що й у героїв колекцій (HomeHeroes.module.scss), але без
// перемикача товарів і «Поділитися»: тут нічого не вибирають. Windows 98 — окремий ReleaseHeroWin98.
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/shared/components/Button/Button';
import { ArrowRight } from '@/shared/components/Svg';
import { useDesign } from '@/shared/hooks/useDesign';
import { EDROP, formatReleaseDate } from '@/shared/config/edrop';
import { VinylStage } from '@/widgets/HeroVisual/VinylStage';
import type { VinylAlbum } from '@/widgets/HeroVisual/vinylTextures';
import { ReleaseHeroWin98 } from './ReleaseHeroWin98';
import styles from './HomeHeroes.module.scss';

/** Платівці потрібні лише обкладинка, назва й треки; стабільний масив, щоб сцена не перезавантажувалась */
export const VINYL_ALBUMS: VinylAlbum[] = EDROP.albums.map((album) => ({
  title: album.title,
  cover: album.cover,
  tracks: album.tracks,
}));

export const RELEASE_HERO_LABEL = `Вініл «${EDROP.artist}» — 3D-модель`;

interface ReleaseHeroProps {
  /** Перший герой сторінки — h1 */
  titleTag?: 'h1' | 'h2';
}

export const ReleaseHero = ({ titleTag = 'h1' }: ReleaseHeroProps) => {
  const router = useRouter();
  const design = useDesign();
  const TitleTag = titleTag;

  if (design === 'win98') return <ReleaseHeroWin98 titleTag={titleTag} />;

  return (
    <section id="release" className={`${styles.hero} ${styles.heroCompact}`}>
      <div className={styles.heroText}>
        <TitleTag className={`${styles.heroTitle} ${styles.heroTitleOneLine}`}>{EDROP.headline}</TitleTag>
        <p className={styles.heroSubtitle}>Три альбоми «Дріл». Реліз {formatReleaseDate(EDROP.releaseDate)}</p>
        <div className={styles.heroActions}>
          <Button size="lg" variant="primary" onClick={() => router.push(EDROP.path)}>
            До релізу <ArrowRight size={20} />
          </Button>
        </div>
      </div>
      <div className={styles.heroVisualWrap}>
        <VinylStage albums={VINYL_ALBUMS} label={RELEASE_HERO_LABEL} />
      </div>
    </section>
  );
};
