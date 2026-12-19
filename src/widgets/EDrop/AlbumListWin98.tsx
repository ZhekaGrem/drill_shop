// src/widgets/EDrop/AlbumListWin98.tsx
// Ті самі три альбоми у дизайні Windows 98: вікно Провідника, рядки з мініатюрою, опуклі кнопки площадок.
'use client';

import Image from 'next/image';
import { Win98Window } from '@/shared/components/Windows98/Win98Window';
import { EDROP, albumLinks, formatReleaseDate } from '@/shared/config/edrop';
import styles from './EDrop.module.scss';

export const AlbumListWin98 = () => (
  <Win98Window as="h1" title={`${EDROP.artist} — три альбоми`} status={`Альбомів: ${EDROP.albums.length}`}>
    <ol className={styles.winList}>
      {EDROP.albums.map((album, index) => {
        const links = albumLinks(album);
        return (
          <li key={album.key} className={styles.winRow}>
            <Image src={album.cover} alt="" width={96} height={96} />
            <div className={styles.winBody}>
              <strong>{album.title}</strong>
              <span className={styles.winMeta}>
                Альбом {index + 1} · {EDROP.artist}
                {album.subtitle ? ` · ${album.subtitle}` : ''}
              </span>
              <div className={styles.winButtons}>
                {links.length > 0 ? (
                  links.map((link) => (
                    <a
                      key={link.platform}
                      className={styles.winButton}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer">
                      {link.label}
                    </a>
                  ))
                ) : (
                  <span className={styles.winMeta}>
                    Посилання з'являться {formatReleaseDate(EDROP.releaseDate)}
                  </span>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  </Win98Window>
);
