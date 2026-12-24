# Різдвяний розпродаж «Торчин» (`/rozprodazh`)

Назва — рішення власника 2026-12-24 («Торчин» у лапках). Окрема сторінка для пʼяти речей з наявності, кожна в 3D, ціль — телефон. Ціни поки
старі (футболка 1200, боба 2500), власник змінює їх у `src/shared/config/sale.json` перед пушем.

| slug                               | Річ                          | Текстура                                       | Залишок   |
| ---------------------------------- | ---------------------------- | ---------------------------------------------- | --------- |
| rozprodazh-hoodie-vershnyk         | Боба Проклятий вершник       | чинна `new-merch/hoodie-11` (на всі груди)     | S3 M3 L4  |
| rozprodazh-hoodie-vershnyk-sira    | Боба Проклятий вершник, сіра | нова `rozprodazh/hoodie-vershnyk-sira`         | L1        |
| rozprodazh-tee-shchilnyi-dril      | Футболка Щільний Дріл, чорна | нова `rozprodazh/tshirt-shchilnyi-dril-chorna` | S2 L5     |
| rozprodazh-tee-vershnyk            | Футболка Проклятий вершник   | чинна `new-merch/tshirt-06`                    | L1        |
| rozprodazh-tee-shchilnyi-dril-bila | Футболка Щільний Дріл, біла  | нова `rozprodazh/tshirt-shchilnyi-dril-bila`   | M1 L2 XL1 |

Разом 23 штуки. Чинна `tshirt-07` не підійшла: на грудях «Ніжна Оксана», а в принтах власника — «Проклятий \*\*\*».

## Як це влаштовано

- Джерело правди — `src/shared/config/sale.json` (назви, ціни, `oldPrice` для закресленої, залишок на розмір,
  `mapUrl`/`fallback`, які пишуть скрипти). Типи й чисті помічники — `sale-stock.ts` (тест `tests/sale.test.mjs`),
  копія сторінки — `sale.ts`.
- Сторінка `src/app/rozprodazh` → `widgets/Sale`: `SaleHero` (шапка), `SaleGrid` → `SaleCard` (3D через `HeroVisual`
  зі слотами `EDrop/scene-budget`, розміри з залишком, «Додати в кошик» через `useCart`). Живий залишок і id для
  кошика — `useSaleLive` з GET /collections; поки колекції нема в БД, картки показують залишок з конфігу, а кнопка
  неактивна («Скоро»). У Windows 98 — одне вікно замість шапки.
- Колекція `rizdvianyi-rozprodazh` прихована з каталогу й головної (`hidden-collections.ts`, словомарка «\*\*\*»).

## 3D: принти → текстури → постери

Принти власника лежать у `~/розпродаж ` (пробіл у кінці назви): `футболка щд {чорна,біла}/{груди,спина}.svg` і
`{футболка,худі} вершник /` (ті самі файли, що в `новий мерч/футба 6`). Потрібні `sharp`, Python 3.14 з Pillow
(`/opt/homebrew/bin/python3.14`) і Blender; mesh JSON чинних моделей — у `3d/artists/prokliatyi/new-merch/`
(локальна, ігнорована git тека; у worktree — симлінк на неї).

```sh
node scripts/sale/rasterize-prints.cjs            # SVG → 3d/artists/rozprodazh/prints/*.png з альфою
/opt/homebrew/bin/python3.14 scripts/sale/build-textures.py   # атласи → public/3d/textures/rozprodazh, mapUrl у sale.json
/Applications/Blender.app/Contents/MacOS/Blender --disable-autoexec -b -P scripts/sale/render-posters.py -- "$PWD"
node scripts/sale/publish-posters.cjs             # постери → public/assets/img/rozprodazh, fallback у sale.json, фото карток
npm test
```

Розміщення принтів: футболки ЩД — як у дизайну 7 «Проклятого» (груди + спина, спина ×1.2), сіра боба — проєкція
дизайну 11 «на всі груди». Колір тканини — новий параметр `cloth` у `new-merch/uv_layout.atlas` і
`project_print.project_front`: чорна (8,8,8), біла (244,244,244), сіра (120,120,120).

## Тло сторінки

Чорне тло з дрібними червоними «елементами» власника (`DRILL 2.0/element.png`, червоний знак на чорному):
`node scripts/sale/build-pattern.cjs [шлях]` вибиває тло за яскравістю, перефарбовує знак і кладе плитку 240 px
(@2x, напівпрозору) у `public/rozprodazh/pattern.webp`. Атрибут `data-sale-bg` на `<html>` і темні токени ставить
boot-скрипт `layout.tsx` ще до першого кадру (і `SalePage` при клієнтській навігації, з поверненням природної
теми на виході); саме правило тла — в `globals.css`. Windows 98 лишається без цього.

## База (після пушу v2)

Рушій той самий, що в «Злипнів» (`scripts/lib/seed-collections.cjs`); нове в ньому — ціна, модель і `stockBySize`
на товар. Будь-який запис: `--apply --confirm=rozprodazh`.

```sh
node scripts/sale/create-collection.cjs --phase=check
node scripts/sale/create-collection.cjs --phase=create --apply --confirm=rozprodazh
node scripts/sale/create-collection.cjs --phase=images --dir=3d/artists/rozprodazh/catalog-images --apply --confirm=rozprodazh
node scripts/sale/create-collection.cjs --phase=activate --probe=https://ye-dril.com --apply --confirm=rozprodazh
REVALIDATE_SECRET=… node scripts/sale/create-collection.cjs --phase=revalidate --apply --confirm=rozprodazh
```

Залишок береться з `sale.json` на `create`; далі ним керує адмінка. Коли розпродаж закінчиться — `--phase=deactivate`
і прибрати сторінку.
