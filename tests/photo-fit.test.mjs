// Фото товару не виходить за свій блок у ЖОДНОМУ дизайні. Обидва правила вже раз загубились, коли стилі Windows 98
// відділяли від спільних (5508c4c), тому перевіряється саме спільна частина — усе до першого [data-design].
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';

const compile = (path) =>
  sass.compile(fileURLToPath(new URL(`../src/${path}`, import.meta.url)), { logger: sass.Logger.silent }).css;
const shared = (path) => compile(path).split(/[^\n]*\[data-design/)[0];

const card = shared('features/catalog/components/ProductCard/ProductCard.module.scss');
const hero = shared('widgets/HeroVisual/HeroVisual.module.scss');
const catalog = shared('app/catalog/catalog.module.scss');
const category = shared('app/catalog/category/[slug]/category.module.scss');

const phoneRatio = (css, cls) =>
  css.match(new RegExp(`max-width: 768px\\)\\s*\\{\\s*\\.${cls}\\s*\\{[^}]*aspect-ratio: ([^;]+);`))?.[1];

test('сторінка товару: фото обмежене сценою', () => {
  const still = hero.match(/^\.still\s*\{[^}]*\}/m)?.[0] ?? '';
  for (const rule of ['width: 100%', 'height: 100%', 'object-fit: contain'])
    assert.ok(still.includes(rule), rule);
});

test('картка: 3D-оберт заповнює рамку й видно цілим', () => {
  assert.match(card, /ImageWrapper > div\s*\{[^}]*height: 100%/);
  assert.match(card, /ImageWrapper > div \.productImage\s*\{[^}]*object-fit: contain/);
});

test('картка й скелетон мають на телефоні одну рамку 4:5', () => {
  assert.equal(phoneRatio(card, 'productCardImageContainer'), '4/5');
  assert.equal(phoneRatio(catalog, 'productSkeleton__image'), '4/5');
});

test('600–768 px: дві колонки в каталозі й категорії', () => {
  for (const [css, cls] of [
    [catalog, 'products'],
    [category, 'productsGrid'],
  ])
    assert.match(
      css,
      new RegExp(`min-width: 600px\\) and \\(max-width: 768px\\)\\s*\\{\\s*\\.${cls}\\s*\\{[^}]*repeat\\(2,`)
    );
});
