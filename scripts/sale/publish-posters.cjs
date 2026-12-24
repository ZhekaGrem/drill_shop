/* eslint-disable no-console */
// Рендери Blender (scripts/sale/render-posters.py) → постери карток public/assets/img/rozprodazh/<slug>.webp
// (1000², q92, fallback з ?v= у sale.json) і фото карток для фази images сид-скрипта:
// 3d/artists/rozprodazh/catalog-images/<slug>-{front,back}.jpg (960×1200) + <slug>-render3d.webp.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const sharp = require('sharp');

const FRONT = path.resolve(__dirname, '../..');
const RENDERS = path.join(FRONT, '3d/artists/rozprodazh/renders');
const POSTERS = path.join(FRONT, 'public/assets/img/rozprodazh');
const CATALOG = path.join(FRONT, '3d/artists/rozprodazh/catalog-images');
const MANIFEST = path.join(FRONT, 'src/shared/config/sale.json');
/** --only=slug1,slug2 — лише ці товари (перерендер однієї речі); без прапорця — усі */
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const ONLY = onlyArg ? onlyArg.slice('--only='.length).split(',').filter(Boolean) : [];

(async () => {
  fs.mkdirSync(POSTERS, { recursive: true });
  fs.mkdirSync(CATALOG, { recursive: true });
  const sale = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  for (const p of sale.products) {
    if (ONLY.length && !ONLY.includes(p.slug)) continue;
    const poster = path.join(POSTERS, `${p.slug}.webp`);
    await sharp(path.join(RENDERS, `${p.slug}-front.png`))
      .webp({ quality: 92 })
      .toFile(poster);
    const v = createHash('sha256').update(fs.readFileSync(poster)).digest('hex').slice(0, 12);
    p.fallback = `/assets/img/rozprodazh/${p.slug}.webp?v=${v}`;
    for (const side of ['front', 'back']) {
      await sharp(path.join(RENDERS, `${p.slug}-${side}.png`))
        .extract({ left: 100, top: 0, width: 800, height: 1000 })
        .resize(960, 1200)
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 92 })
        .toFile(path.join(CATALOG, `${p.slug}-${side}.jpg`));
    }
    fs.copyFileSync(poster, path.join(CATALOG, `${p.slug}-render3d.webp`));
    console.log(`${p.slug}: poster + catalog images`);
  }
  fs.writeFileSync(MANIFEST, JSON.stringify(sale, null, 2) + '\n');
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
