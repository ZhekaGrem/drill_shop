// src/widgets/HomeHeroes/ReleaseHeroWin98.tsx
// Герой релізу в дизайні Windows 98: вікно з назвою в синій смузі, дата й кнопка ліворуч, вініл на білій робочій
// області праворуч. Стилі — як у HeroBlockWin98: спільна розкладка героя + windows-hero.module.scss.
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/shared/components/Button/Button';
import { ArrowRight } from '@/shared/components/Svg';
import { EDROP, formatReleaseDate } from '@/shared/config/edrop';
import { VinylStage } from '@/widgets/HeroVisual/VinylStage';
import type { VinylAlbum } from '@/widgets/HeroVisual/vinylTextures';
import { Windows98WindowBar } from '@/shared/components/Windows98/Windows98';
import windows from '@/shared/components/Windows98/windows-hero.module.scss';
import styles from './HomeHeroes.module.scss';

// Той самий набір, що й у ReleaseHero; продубльовано, щоб не імпортувати компонент заради константи
const VINYL_ALBUMS: VinylAlbum[] = EDROP.albums.map((album) => ({
  title: album.title,
  cover: album.cover,
  tracks: album.tracks,
}));

interface ReleaseHeroWin98Props {
  titleTag?: 'h1' | 'h2';
}

export const ReleaseHeroWin98 = ({ titleTag = 'h1' }: ReleaseHeroWin98Props) => {
  const router = useRouter();
  const TitleTag = titleTag;

  return (
    <section id="release" className={`${styles.hero} ${windows.hero}`} data-store-window="">
      <Windows98WindowBar>
        <TitleTag>{EDROP.headline}</TitleTag>
      </Windows98WindowBar>
      <div className={`${styles.heroText} ${windows.heroText}`}>
        <p className={`${styles.heroSubtitle} ${windows.heroSubtitle}`}>
          Три альбоми «Дріл». Реліз {formatReleaseDate(EDROP.releaseDate)}
        </p>
        <div className={`${styles.heroActions} ${windows.heroActions}`}>
          <Button size="lg" variant="primary" onClick={() => router.push(EDROP.path)}>
            До релізу <ArrowRight size={20} />
          </Button>
        </div>
      </div>
      <div className={`${styles.heroVisualWrap} ${windows.heroVisualWrap}`}>
        <VinylStage albums={VINYL_ALBUMS} label={`Вініл «${EDROP.artist}» — 3D-модель`} />
      </div>
    </section>
  );
};
