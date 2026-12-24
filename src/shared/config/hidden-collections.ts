// Приховані розділи: колекції, які існують у БД і доступні прямим лінком,
// але не світяться у публічних списках (герої головної, картки каталогу).
// У «Іньчі колекції» під товаром вони, навпаки, ПОКАЗУЮТЬСЯ — рішення
// власника 2026-08-22: саме та секція стала для них входом.
// Бекендовий heroEnabled=false тут не годиться — він
// прибирає колекцію з GET /collections цілком, і сторінка товару втрачає
// назву колекції, свотчі та перемикач.
//
// Бонус прихованого розділу: на його сторінках словомарка логотипа в хедері
// змінюється (є. Дріл → є. Олько) — розділ живе під власним «брендом».
// «Вуйна» — серія, і кожен її автор живе під своєю словомаркою й окремою
// колекцією («Олько Вуйна», «Сєрік Вуйна»). Словомарка привʼязана саме до
// слага, тож без окремого запису обидва автори ділили б один бренд у хедері.
// Назви колекцій спершу збігалися — і щойно приховані розділи пустили в
// «Іньчі колекції», у списку зʼявилось дві однакові картки. Звідси й імена.
//
// Один розділ може мати КІЛЬКА колекцій: футболки й худі живуть
// окремо (кожна зі своїм перемикачем на своїй 3D-моделі), але словомарка в
// обох одна — це один світ хедера.
import { ZLYPNI_RETIRED_SLUGS, ZLYPNI_SECTION_SLUGS, ZLYPNI_TITLE } from './zlypni';

export const HIDDEN_COLLECTION_SLUGS: readonly string[] = [
  'mystetstvo-viyny',
  'mystetstvo-viyny-serik',
  // Продаж Поламава завершено; не показувати навіть застарілі дані каталогу.
  'polamav-futbolky',
  'polamav-hudi',
  'prokliatyi-futbolky',
  'prokliatyi-hudi',
  'prokliatyi-new-tshirt',
  'prokliatyi-new-hoodie',
  // Різдвяний розпродаж «Проклятого» (2026-12-24): вхід — лише сторінка /rozprodazh (config/sale.ts)
  'rizdvianyi-rozprodazh',
  // Розділ «є. Злипні» продається з 2026-11-21 (config/zlypni.ts); колекції 2026-11-16 зняті
  // з продажу 2026-11-17 — їх показує лише прихована галерея
  ...ZLYPNI_SECTION_SLUGS,
  ...ZLYPNI_RETIRED_SLUGS,
];

// Словомарка хедера для прихованого розділу (дефолтна — «Дріл»)
export const HIDDEN_COLLECTION_WORDMARK: Record<string, string> = {
  'mystetstvo-viyny': 'Олько',
  'mystetstvo-viyny-serik': 'Сєрік',
  // Цензурою, а не словом: «є. ***» (рішення власника 2026-09-28). До того ж
  // «Проклятий» на 360–390px у хедер не влазив — на ~29px ширший за «Поламав»
  'prokliatyi-futbolky': '***',
  'prokliatyi-hudi': '***',
  'prokliatyi-new-tshirt': '***',
  'prokliatyi-new-hoodie': '***',
  'rizdvianyi-rozprodazh': '***',
  ...Object.fromEntries(ZLYPNI_SECTION_SLUGS.map((slug) => [slug, ZLYPNI_TITLE])),
};

export const isHiddenCollection = (slug: string | null | undefined): boolean =>
  !!slug && HIDDEN_COLLECTION_SLUGS.includes(slug);
