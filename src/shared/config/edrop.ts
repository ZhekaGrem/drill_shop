// src/shared/config/edrop.ts
// eDrop — сторінка релізу альбомів Ніжної Оксани (/yedrop). Увесь контент сторінки тут: у день релізу власник
// міняє посилання-заглушки на справжні, назви альбомів і обкладинки в public/yedrop/, ставить published: true.
// Файл без імпортів: його читають тести (tests/edrop.test.mjs).

export type StreamingPlatform = 'youtubeMusic' | 'spotify' | 'appleMusic';

export interface EDropAlbum {
  key: string;
  title: string;
  /** Обкладинка в public/yedrop/, квадрат не менше 1200 px */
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
  /** Мить релізу — північ за Києвом; від неї рахує таймер у шапці */
  releaseAt: string;
  /** false — сторінка живе лише за прямим посиланням (noindex); true — індексується */
  published: boolean;
  albums: EDropAlbum[];
} = {
  path: '/yedrop',
  artist: 'Ніжна Оксана',
  title: 'Ніжна Оксана — Дріл I, II, III',
  description:
    'Трилогія «Дріл» Ніжної Оксани: I, II і III на YouTube Music, Spotify та Apple Music, мерч на ye-dril.com.',
  releaseDate: '2027-01-01',
  releaseAt: '2027-01-01T00:00:00+02:00',
  published: false,
  albums: [
    { key: 'vol-1', title: 'Дріл I', cover: '/yedrop/album-1.webp', links: { ...SEARCH_LINKS } },
    { key: 'vol-2', title: 'Дріл II', cover: '/yedrop/album-2.webp', links: { ...SEARCH_LINKS } },
    { key: 'vol-3', title: 'Дріл III', cover: '/yedrop/album-3.webp', links: { ...SEARCH_LINKS } },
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

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Скільки лишилось до target; null — реліз уже настав */
export function countdownTo(target: Date, now: Date): Countdown | null {
  const left = Math.floor((target.getTime() - now.getTime()) / 1000);
  if (left <= 0) return null;
  return {
    days: Math.floor(left / 86400),
    hours: Math.floor((left % 86400) / 3600),
    minutes: Math.floor((left % 3600) / 60),
    seconds: left % 60,
  };
}

/** «12 дн · 03:14:05»; в останню добу — лише годинник */
export function formatCountdown(left: Countdown): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const clock = `${pad(left.hours)}:${pad(left.minutes)}:${pad(left.seconds)}`;
  return left.days > 0 ? `${left.days} дн · ${clock}` : clock;
}

/** «1 січня 2027 р.» для підписів на сторінці */
export function formatReleaseDate(iso: string): string {
  return new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(`${iso}T00:00:00`)
  );
}
