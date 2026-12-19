// src/app/edrop/EDropPage.tsx
// Склад сторінки /edrop: альбоми (статика з конфігу) + три випадкові колекції мерчу з GET /collections.
// Сервер нічого не тягне — ISR-сторінка дешева, колекції приходять на клієнті.
'use client';

import { useMemo } from 'react';
import { Page } from '@/shared/components/Page/Page';
import { PageHeader } from '@/shared/components/PageHeader/PageHeader';
import { useDesign } from '@/shared/hooks/useDesign';
import { isHiddenCollection } from '@/shared/config/hidden-collections';
import { EDROP, formatReleaseDate, pickRandom } from '@/shared/config/edrop';
import { AlbumList } from '@/widgets/EDrop/AlbumList';
import { AlbumListWin98 } from '@/widgets/EDrop/AlbumListWin98';
import { OtherCollections } from '@/widgets/ProductV2/OtherCollections';
import { OtherCollectionsWin98 } from '@/widgets/ProductV2/win98/OtherCollectionsWin98';
import { useCollections } from '@/widgets/ProductV2/useCollections';

const MERCH_COUNT = 3;
const MERCH_TITLE = 'Мерч до альбомів';

const EDropPage = () => {
  const design = useDesign();
  const { data: collections } = useCollections();

  // Щоразу інші три колекції; вибираємо лише коли дані є, тож SSR (без даних) і клієнт не розходяться
  const merch = useMemo(
    () =>
      pickRandom(
        (collections ?? []).filter((col) => !isHiddenCollection(col.key) && !col.archivedAt),
        MERCH_COUNT
      ),
    [collections]
  );

  if (design === 'win98') {
    return (
      <Page>
        <AlbumListWin98 />
        <OtherCollectionsWin98 collections={merch} currentKey={undefined} title={MERCH_TITLE} />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title={EDROP.artist}
        description={EDROP.intro}
        aside={<span>Реліз {formatReleaseDate(EDROP.releaseDate)}</span>}
      />
      <AlbumList />
      <OtherCollections collections={merch} currentKey={undefined} title={MERCH_TITLE} />
    </Page>
  );
};

export default EDropPage;
