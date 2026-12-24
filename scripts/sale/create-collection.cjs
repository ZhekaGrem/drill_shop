/* eslint-disable no-console */
// Колекція «Різдвяний розпродаж» (rizdvianyi-rozprodazh) у прод-БД: пʼять речей з наявності (рішення власника
// 2026-12-24), у кожної свій залишок на розмір, ціна й модель — усе з src/shared/config/sale.json.
// Фази й запобіжники — scripts/lib/seed-collections.cjs. Будь-який запис: --apply --confirm=rozprodazh
//
// Порядок (повністю — docs/sale.md): build-textures.py → render-posters.py → publish-posters.cjs → push v2
//   (текстури й постери на проді) → create → images --dir=3d/artists/rozprodazh/catalog-images →
//   activate --probe=https://ye-dril.com → revalidate
const sale = require('../../src/shared/config/sale.json');
const { run } = require('../lib/seed-collections.cjs');

const MODEL = { tshirt: null, hoodie: '/3d/models/hoodie-3.glb' }; // null — дефолтна tshirt.glb
const SWATCH = { чорна: '#080808', біла: '#f4f4f4', сіра: '#787878' };

const unfilled = sale.products.filter((p) => !p.mapUrl || !p.fallback).map((p) => p.slug);
if (unfilled.length) {
  throw new Error(
    `Нема mapUrl/fallback: ${unfilled.join(', ')} — спершу build-textures.py і publish-posters.cjs`
  );
}

const config = {
  confirm: 'rozprodazh',
  sizes: sale.sizes,
  collections: [
    {
      slug: sale.collection.slug,
      title: sale.collection.title,
      description: sale.collection.description,
      sortOrder: 120, // після «є. Злипні» (110–111)
      price: 1200, // запасна; у кожного товару своя нижче
      model3dPath: null,
      products: sale.products.map((p) => ({
        slug: p.slug,
        name: p.name,
        price: p.price,
        model3dPath: MODEL[p.garment],
        swatch: SWATCH[p.color] ?? '#080808',
        texture3dUrl: p.mapUrl,
        stockBySize: p.stock, // лише ці розміри; решта варіантів створюється з нулем
      })),
    },
  ],
};

module.exports = config;
if (require.main === module) run(config);
