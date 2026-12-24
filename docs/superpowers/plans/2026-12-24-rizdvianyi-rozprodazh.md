# Різдвяний розпродаж «Проклятий \*\*\*» — план

> Виконується інлайн (superpowers:executing-plans). Власник 2026-12-24: окрема сторінка розпродажу чотирьох
> речей з наявності, 3D кожної, ціни поки старі (футболка 1200, боба 2500), ціль — телефон. Спершу локальний
> перегляд, потім правки цін і пуш.

**Мета.** `/rozprodazh`: шапка + пʼять карток (3D-сцена, назва, ціна, розміри з залишком, «Додати в кошик»).

**Товари й залишок (список власника):**

| slug                               | Річ                          | Текстура                        | Залишок       |
| ---------------------------------- | ---------------------------- | ------------------------------- | ------------- |
| rozprodazh-hoodie-vershnyk         | Боба Проклятий вершник       | чинна hoodie-11 (на всі груди)  | S3 M3 L4 = 10 |
| rozprodazh-hoodie-vershnyk-sira    | Боба Проклятий вершник, сіра | НОВА: сіра тканина + принт 06   | L1            |
| rozprodazh-tee-shchilnyi-dril      | Футболка Щільний Дріл, чорна | НОВА: груди+спина з папки (SVG) | S2 L5 = 7     |
| rozprodazh-tee-vershnyk            | Футболка Проклятий вершник   | чинна tshirt-06                 | L1            |
| rozprodazh-tee-shchilnyi-dril-bila | Футболка Щільний Дріл, біла  | НОВА: біла тканина + принти SVG | M1 L2 XL1 = 4 |

Разом 23 штуки. Чинна tshirt-07 не підходить: на грудях «Ніжна Оксана», а в папці «Проклятий \*\*\*».

**Архітектура.** Джерело правди — `src/shared/config/sale.json` (назви, ціни, залишок, mapUrl/fallback), типи й
помічники в `sale.ts` (чисті, тестуються). Сторінка `src/app/rozprodazh` → `widgets/Sale` (SaleHero, SaleGrid,
SaleCard). Картка: 3D через `HeroVisual` (слоти `EDrop/scene-budget`), розміри з конфігу, а коли колекція вже в
БД — живий залишок і кошик через `useCart`. Колекція `rizdvianyi-rozprodazh` прихована з каталогу й головної
(`hidden-collections.ts`, словомарка «\*\*\*»).

**3D-конвеєр.** `scripts/sale/rasterize-prints.cjs` (SVG → PNG з альфою) → `build-textures.py` (атласи через
`new-merch/uv_layout.atlas` з новим параметром `cloth`; розміщення ЩД = дизайн 7, сіра боба = дизайн 11) →
`render-posters.py` (Blender, `build_scene` з new-merch) → `publish-posters.cjs` (постери 1000², ?v=, фото карток).
Текстури: `public/3d/textures/rozprodazh/`, постери: `public/assets/img/rozprodazh/`.

**База.** `scripts/sale/create-collection.cjs` на рушії `seed-collections.cjs` із залишком на товар
(`stockBySize` у товарі — нове в рушії). Фази й порядок — `docs/sale.md`; запуск після пушу.

## Задачі

1. Конвеєр: параметр `cloth` у `uv_layout.atlas` і `project_print.project_front`; растр SVG; три текстури.
2. Рендери постерів у Blender і публікація (`publish-posters.cjs`), фото карток для фази images.
3. Конфіг `sale.json` + `sale.ts` (тест `tests/sale.test.mjs`: 5 товарів, 23 штуки, цілісність полів).
4. Віджети `Sale/*`, сторінка `/rozprodazh`, стилі токенами, Win98-обгортка, прихована колекція.
5. Сид-скрипт і `docs/sale.md`; dev-сервер для перегляду власником.
