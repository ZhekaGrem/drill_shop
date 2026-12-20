// src/app/yedrop/EDropPage.tsx
// Склад сторінки /yedrop: альбоми (статика з конфігу) + усі видимі колекції мерчу з GET /collections у 3D.
// Сервер нічого не тягне — ISR-сторінка дешева, колекції приходять на клієнті.
'use client';

import { useMemo } from 'react';
import { Page } from '@/shared/components/Page/Page';
import { useDesign } from '@/shared/hooks/useDesign';
import { isHiddenCollection } from '@/shared/config/hidden-collections';
import { orderForHome } from '@/shared/config/home-collections';
import { AlbumList } from '@/widgets/EDrop/AlbumList';
import { AlbumListWin98 } from '@/widgets/EDrop/AlbumListWin98';
import { Hero } from '@/widgets/EDrop/Hero';
import { MerchGrid } from '@/widgets/EDrop/MerchGrid';
import { useCollections } from '@/widgets/ProductV2/useCollections';

const EDropPage = () => {
  const design = useDesign();
  const { data: collections } = useCollections();

  // Той самий порядок, що й на головній; приховані й архівні колекції не показуємо
  const merch = useMemo(
    () => orderForHome((collections ?? []).filter((col) => !isHiddenCollection(col.key) && !col.archivedAt)),
    [collections]
  );

  return (
    <Page>
      {design === 'win98' ? (
        <AlbumListWin98 />
      ) : (
        <>
          <Hero />
          <AlbumList />
        </>
      )}
      <MerchGrid collections={merch} />
    </Page>
  );
};

export default EDropPage;
