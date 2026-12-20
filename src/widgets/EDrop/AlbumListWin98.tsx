// src/widgets/EDrop/AlbumListWin98.tsx
// Ті самі три альбоми у дизайні Windows 98: вікно Провідника, обкладинки як значки, плитки площадок в опуклих рамках.
'use client';

import Image from 'next/image';
import { Win98Window } from '@/shared/components/Windows98/Win98Window';
import { EDROP, albumLinks, formatReleaseDate } from '@/shared/config/edrop';
import { Countdown } from './Countdown';
import { PlatformLogo } from './PlatformLogo';
import { SnippetButton } from './SnippetButton';
import styles from './EDrop.module.scss';

export const AlbumListWin98 = () => (
  <Win98Window
    as="h1"
    title={EDROP.headline}
    status={
      <>
        Реліз {formatReleaseDate(EDROP.releaseDate)} · <Countdown />
      </>
    }>
    <ol className={styles.winList}>
      {EDROP.albums.map((album) => {
        const links = albumLinks(album);
        return (
          <li key={album.key} className={styles.winRow}>
            <div className={styles.coverWrap}>
              <Image src={album.cover} alt={`Обкладинка альбому «${album.title}»`} width={160} height={160} />
              <SnippetButton src={album.snippet} title={album.title} className={styles.winPlay} />
            </div>
            <div className={styles.winBody}>
              <div className={styles.winButtons}>
                {links.length > 0 ? (
                  links.map((link) => (
                    <a
                      key={link.platform}
                      className={styles.winTile}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={link.label}
                      aria-label={`${link.label}: «${album.title}»`}>
                      <PlatformLogo platform={link.platform} size={28} />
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
    <p className={styles.winNote}>{EDROP.note}</p>
  </Win98Window>
);
