// src/widgets/EDrop/AlbumList.tsx
// Три альбоми релізу: обкладинка, назва, кнопки площадок. Контент — з shared/config/edrop.ts.
'use client';

import Image from 'next/image';
import { IconBrandApple, IconBrandSpotify, IconBrandYoutube } from '@tabler/icons-react';
import { EDROP, albumLinks, formatReleaseDate } from '@/shared/config/edrop';
import type { EDropAlbum, StreamingPlatform } from '@/shared/config/edrop';
import styles from './EDrop.module.scss';

// Tabler не має окремих значків YouTube Music та Apple Music — беремо значки брендів
const ICONS: Record<StreamingPlatform, typeof IconBrandSpotify> = {
  youtubeMusic: IconBrandYoutube,
  spotify: IconBrandSpotify,
  appleMusic: IconBrandApple,
};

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
        <p className={styles.kicker}>
          Альбом {index + 1} з {EDROP.albums.length} · {EDROP.artist}
        </p>
        <h2 className={styles.title}>{album.title}</h2>
        {album.subtitle && <p className={styles.subtitle}>{album.subtitle}</p>}
        {links.length > 0 ? (
          <ul className={styles.links} aria-label={`Слухати «${album.title}»`}>
            {links.map((link) => {
              const Icon = ICONS[link.platform];
              return (
                <li key={link.platform}>
                  <a className={styles.link} href={link.href} target="_blank" rel="noopener noreferrer">
                    <Icon size={20} stroke={1.75} aria-hidden="true" />
                    {link.label}
                  </a>
                </li>
              );
            })}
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
