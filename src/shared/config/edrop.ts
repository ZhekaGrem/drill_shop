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
  /** Сніпет (mp3) у public/yedrop/; кнопка play на обкладинці з'являється, щойно файл є на сервері */
  snippet: string;
  /** Треки по порядку (TuneCore, 2026-12-19) — для зворотного боку вінілу на головній */
  tracks: string[];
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
  /** Артистка — для метаданих, alt і aria */
  artist: string;
  /** Що написано великими літерами в шапці /yedrop і в герої на головній (рішення власника 2026-12-20) */
  headline: string;
  title: string;
  description: string;
  /** ISO-дата релізу: до неї там, де посилань ще немає, сторінка каже, коли вони з'являться */
  releaseDate: string;
  /** Мить релізу — 14:00 за Києвом 1 січня (рішення власника 2026-12-20); від неї рахує таймер у шапці */
  releaseAt: string;
  /** false — сторінка живе лише за прямим посиланням (noindex); true — індексується */
  published: boolean;
  /** Герой релізу з вінілом над колекціями на головній (веде на /yedrop, тож відкриває сторінку публіці) */
  showOnHome: boolean;
  /** Дрібний червоний рядок під трьома альбомами (слово власника 2026-12-20) */
  note: string;
  albums: EDropAlbum[];
} = {
  path: '/yedrop',
  artist: 'Ніжна Оксана',
  headline: 'Чінджі Рінджі',
  title: 'Ніжна Оксана — Дріл I, II, III',
  description:
    'Трилогія «Дріл» Ніжної Оксани: I, II і III на YouTube Music, Spotify та Apple Music, мерч на ye-dril.com.',
  releaseDate: '2027-01-01',
  releaseAt: '2027-01-01T14:00:00+02:00',
  published: false,
  showOnHome: true,
  note: 'Кожному, хто послухає, кріньч у подарунок',
  albums: [
    {
      key: 'vol-1',
      title: 'Дріл I',
      cover: '/yedrop/album-1.webp',
      snippet: '/yedrop/snippet-1.mp3',
      links: { ...SEARCH_LINKS },
      tracks: [
        'Вхід', 'Бісить', 'Віталій Діброва', 'Noisecore в селі', 'Дріл про Мерседес', 'Фраґоліно',
        'Реп з села', 'Рок понос', 'Реп', 'Час вертатись в рок', 'Ми живем і ібемся', 'Остап база',
        'Купи мерч', 'Стиль', 'Експрес', 'Минуле', 'Слухачі', 'Скоропадський смокін заза', 'Студія',
        'Деколи я забуваю', 'Корова сі загубила', 'Це не радіо', 'Крінж піаніно', 'Шахед бенз',
        'Уклон на село', 'Село core', 'Медитація', 'Село боже', 'Хто тобі сказав', 'Треба гроші',
        'МС Каліч', 'Село рок', 'Реп психологічний', 'Закос під Юльку', 'Село діджей',
        'Метал (rusikill & Ніжна Оксана)', 'Привіт з Моршина', 'Демони', 'Будь нормальним до кінця',
        'Тощо', 'Галичени', 'Квартиринка', 'Мем core', 'Село Сайлент Хілл', 'Чаклуни рок',
        'Пацан драбина пацан', 'Слово', 'БМВ', 'Легонько', 'Цибуля', 'Я твій', 'Пудєкував ФМ',
        'Йоу бляді мега дріль бустед', 'Гарі Потер студія', 'Зустрінемось очами', 'Спілка',
      ],
    },
    {
      key: 'vol-2',
      title: 'Дріл II',
      cover: '/yedrop/album-2.webp',
      snippet: '/yedrop/snippet-2.mp3',
      links: { ...SEARCH_LINKS },
      tracks: [
        'Злипні', 'Нормальний газ', 'Нова школа довбойобів', 'Яу', 'Флористи', 'Потужна цибуля',
        'Собака', 'Мідь блюз', 'Сонячно', 'Репер', 'Спорт', 'Айтішник', 'Новий рік', 'Світло',
        'Радіо цибуля', 'Парадичка', 'Реклама', 'Пивна реклама', 'Епштейнівка', 'Реп псове',
        'Покурить цигарочку', 'Не сйобуйте', 'Свято', 'Картопля', 'Чорний реп, Pt. 2', 'Пес freestyle',
        'Політ думки', 'Хурделиця', 'Миші', 'Киця чай філлер', 'Сухарики', 'Ніжно', "Не вар'юйте",
        'Ефір', 'Привіт (zvarych & Ніжна Оксана)', 'Видумано', 'Дома', 'Кішка', 'Мексиканець',
        'Цілуються', 'Сєрік', 'Ma Higga', 'Burgundi', 'Слава', 'Лімузин', 'Релакс',
      ],
    },
    {
      key: 'vol-3',
      title: 'Дріл III',
      cover: '/yedrop/album-3.webp',
      snippet: '/yedrop/snippet-3.mp3',
      links: { ...SEARCH_LINKS },
      tracks: [
        'Oxana', 'Драв бай', 'Колись', 'Оче грусний реп', 'Саня Кеця панк', 'Робим реп',
        'Фрістайл печальний', 'Тєжко', 'Зайчик', 'Життя таке просте', 'Ашанчик', 'Молоде гамно',
        'Ми чорні', 'Репери кажуть а', 'Життя залупа', 'Виключи свій телефон', 'Подруби шось',
        'Час повертатись', 'Шифера листи', 'Скільки овочів', 'Мій стиль', 'Кохавинка', 'Хендрікс',
        'В автівці', 'Закреп', 'В Таріка', 'Лисий не стресуй', 'Фрістайл для кнопки', 'Жінки',
        'Флексін баба', 'Пауза', 'Получка', 'Цибулі так багато', 'Майже кінець', 'Лайв на радіо',
      ],
    },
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
