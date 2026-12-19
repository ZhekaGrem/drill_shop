// src/widgets/EDrop/AlbumList.tsx
// Три альбоми релізу: обкладинка, артистка, назва, плитки площадок. Контент — з shared/config/edrop.ts.
'use client';

import Image from 'next/image';
import { EDROP, albumLinks, formatReleaseDate } from '@/shared/config/edrop';
import type { EDropAlbum } from '@/shared/config/edrop';
import { PlatformLogo } from './PlatformLogo';
import styles from './EDrop.module.scss';

const AlbumCard = ({ album, index }: { album: EDropAlbum; index: number }) => {
  const links = albumLinks(album);
  return (
    <li className={styles.album}>
      <Image
        className={styles.cover}
        src={album.cover}
        alt={`Обкладинка альбому «${album.title}»`}
        width={600}
        height={600}
        sizes="(min-width: 768px) 320px, 100vw"
        priority={index === 0}
      />
      <div className={styles.body}>
        <p className={styles.kicker}>{EDROP.artist}</p>
        <h2 className={styles.title}>{album.title}</h2>
        {links.length > 0 ? (
          <ul className={styles.links} aria-label={`Слухати «${album.title}»`}>
            {links.map((link) => (
              <li key={link.platform}>
                <a
                  className={styles.tile}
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
  <ol className={styles.albums}>
    {EDROP.albums.map((album, index) => (
      <AlbumCard key={album.key} album={album} index={index} />
    ))}
  </ol>
);
