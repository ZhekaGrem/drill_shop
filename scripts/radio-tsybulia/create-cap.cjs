/* eslint-disable no-console */
// Кепка «Радіо Цибуля» (рішення власника 2026-12-07): окрема колекція з одного товару, перша на головній.
// Модель — public/3d/models/cap-radio-tsybulia.glb, копія radio-zubylia-unheard/src/merch/cap/cap.4736842e2275.glb.
// Вишивка запечена в модель, тому texture3dUrl нема. ТЗ: docs/superpowers/specs/2026-12-07-home-sold-out-and-radio-cap-design.md
// Фази й прапорці — у scripts/lib/seed-collections.cjs. Будь-який запис: --apply --confirm=kepka-radio-tsybulia
// Порядок: create → images --dir=3d/artists/radio-tsybulia/cap-images → деплой фронта →
//   activate --probe=https://ye-dril.com.
const { run } = require('../lib/seed-collections.cjs');

// Текст кепки з сайту радіо (src/merch/cap.js) плюс діапазон ремінця від власника
const ABOUT =
  'Світлий джинс. Спереду вишитий напис «Радіо Цибуля», збоку — радіоприймач, ззаду — «Секс, Цибуля, Рок-н-рол». ' +
  'Розмір L: обхват голови 59 см, ремінець із пряжкою підганяє від 57 до 60 см.';

const config = {
  confirm: 'kepka-radio-tsybulia',
  sizes: ['L'],
  // Пошиті кепки на руках у власника: 5 штук на 2026-12-07
  stockBySize: { L: 5 },
  collections: [
    {
      slug: 'kepka-radio-tsybulia',
      title: 'Кепка Радіо Цибуля',
      description: ABOUT,
      sortOrder: -3, // першою: футболки радіо стоять на -2, хустинка на -1
      price: 2000,
      productType: 'ACCESSORIES',
      model3dPath: '/3d/models/cap-radio-tsybulia.glb',
      products: [
        { slug: 'kepka-radio-tsybulia', name: 'Кепка «Радіо Цибуля»', swatch: '#8fa6bf', description: ABOUT },
      ],
    },
  ],
};

module.exports = config;
if (require.main === module) run(config);
