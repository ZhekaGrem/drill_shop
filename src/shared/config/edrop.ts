// src/shared/config/edrop.ts
// eDrop — сторінка релізу альбомів Ніжної Оксани (/edrop). Увесь контент сторінки тут: у день релізу власник
// міняє посилання-заглушки на справжні, назви альбомів і обкладинки в public/edrop/, ставить published: true.
// Файл без імпортів: його читають тести (tests/edrop.test.mjs).

export type StreamingPlatform = 'youtubeMusic' | 'spotify' | 'appleMusic';

export interface EDropAlbum {
  key: string;
  title: string;
  /** Обкладинка в public/edrop/, квадрат не менше 1200 px */
  cover: string;
  /** Посилання на площадки; порожнє поле — кнопка не показується */
  links: Partial<Record<StreamingPlatform, string>>;
}

export interface AlbumLink {
  platform: StreamingPlatform;
  label: string;
  href: string;
}

/** Три площадки, які реально слухають: рішення власника 2026-12-19. Порядок = порядок кнопок. */
export const PLATFORMS: ReadonlyArray<{ id: StreamingPlatform; label: string }> = [
  { id: 'youtubeMusic', label: 'YouTube Music' },
  { id: 'spotify', label: 'Spotify' },
  { id: 'appleMusic', label: 'Apple Music' },
];

// Заглушки до релізу — сторінки пошуку артистки на кожній площадці: чесні й працюють уже зараз
const query = encodeURIComponent('Ніжна Оксана');
const SEARCH_LINKS: Record<StreamingPlatform, string> = {
  youtubeMusic: `https://music.youtube.com/search?q=${query}`,
  spotify: `https://open.spotify.com/search/${query}`,
  appleMusic: `https://music.apple.com/ua/search?term=${query}`,
};

export const EDROP: {
  path: string;
  artist: string;
  title: string;
  description: string;
  /** ISO-дата релізу: до неї там, де посилань ще немає, сторінка каже, коли вони з'являться */
  releaseDate: string;
  /** false — сторінка живе лише за прямим посиланням (noindex); true — індексується */
  published: boolean;
  albums: EDropAlbum[];
} = {
  path: '/edrop',
  artist: 'Ніжна Оксана',
  title: 'Ніжна Оксана — Дріл, Vol. 1–3',
  description:
    'Трилогія «Дріл» Ніжної Оксани: Vol. 1, 2 і 3 на YouTube Music, Spotify та Apple Music, мерч на ye-dril.com.',
  releaseDate: '2027-01-01',
  published: false,
  albums: [
    { key: 'vol-1', title: 'Дріл, Vol. 1', cover: '/edrop/album-1.webp', links: { ...SEARCH_LINKS } },
    { key: 'vol-2', title: 'Дріл, Vol. 2', cover: '/edrop/album-2.webp', links: { ...SEARCH_LINKS } },
    { key: 'vol-3', title: 'Дріл, Vol. 3', cover: '/edrop/album-3.webp', links: { ...SEARCH_LINKS } },
  ],
};

/** Кнопки площадок у сталому порядку; порожні або ще не заповнені посилання пропускаємо */
export function albumLinks(album: Pick<EDropAlbum, 'links'>): AlbumLink[] {
  return PLATFORMS.flatMap((platform) => {
    const href = album.links[platform.id]?.trim();
    return href ? [{ platform: platform.id, label: platform.label, href }] : [];
  });
}

/**
 * N випадкових елементів без повторів (частковий Fisher–Yates). random підставний, щоб тести були
 * детерміновані; вихідний масив не змінюється.
 */
export function pickRandom<T>(items: readonly T[], count: number, random: () => number = Math.random): T[] {
  const pool = [...items];
  const picked: T[] = [];
  while (picked.length < count && pool.length > 0) {
    const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
    picked.push(pool.splice(index, 1)[0]);
  }
  return picked;
}

/** «1 січня 2027 р.» для підписів на сторінці */
export function formatReleaseDate(iso: string): string {
  return new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(`${iso}T00:00:00`)
  );
}
