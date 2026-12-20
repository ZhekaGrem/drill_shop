// src/widgets/EDrop/AlbumList.tsx
// Три альбоми релізу: обкладинка і плитки площадок, без жодного тексту — назва й артистка вже на обкладинці
// (рішення власника). Назви лишаються в конфігу для alt і aria-label. Контент — з shared/config/edrop.ts.
'use client';

import Image from 'next/image';
import { EDROP, albumLinks, formatReleaseDate } from '@/shared/config/edrop';
import type { EDropAlbum } from '@/shared/config/edrop';
import { PlatformLogo } from './PlatformLogo';
import { SnippetButton } from './SnippetButton';
import styles from './EDrop.module.scss';

const AlbumCard = ({ album, index }: { album: EDropAlbum; index: number }) => {
  const links = albumLinks(album);
  return (
    <li className={styles.album}>
      <div className={styles.coverWrap}>
        <Image
          className={styles.cover}
          src={album.cover}
          alt={`Обкладинка альбому «${album.title}»`}
          width={600}
          height={600}
          sizes="(min-width: 768px) 33vw, 100vw"
          priority={index === 0}
        />
        <SnippetButton src={album.snippet} title={album.title} className={styles.play} />
      </div>
      <div className={styles.body}>
        {links.length > 0 ? (
          <ul className={styles.links} aria-label={`Слухати «${album.title}»`}>
            {links.map((link) => (
              <li key={link.platform}>
                <a
                  className={styles.tile}
                  data-platform={link.platform}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={link.label}
                  aria-label={`${link.label}: «${album.title}»`}>
                  <PlatformLogo platform={link.platform} />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.soon}>Посилання з'являться {formatReleaseDate(EDROP.releaseDate)}</p>
        )}
      </div>
    </li>
  );
};

export const AlbumList = () => (
  <>
    <ol className={styles.albums}>
      {EDROP.albums.map((album, index) => (
        <AlbumCard key={album.key} album={album} index={index} />
      ))}
    </ol>
    <p className={styles.note}>{EDROP.note}</p>
  </>
);
