/* eslint-disable no-console */
// Принти «Щільний Дріл» з папки власника `~/розпродаж /футболка щд {чорна,біла}/{груди,спина}.svg` →
// PNG з прозорим тлом для build-textures.py. SVG, а не PNG поруч: у PNG тло запечене (чорне 16/16/16 або біле),
// а растр SVG дає чисту альфу — чорний текст білої футболки й білий текст чорної лишаються як є.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sharp = require('sharp');

const norm = (s) => s.normalize('NFC').trim();
const find = (dir, name) => {
  const hit = fs.readdirSync(dir).find((n) => norm(n) === name);
  if (!hit) throw new Error(`Нема «${name}» у ${dir}`);
  return path.join(dir, hit);
};
const SALE = find(os.homedir(), 'розпродаж');
const OUT = path.resolve(__dirname, '../../3d/artists/rozprodazh/prints');
/** Ширина растру, px: спина 300 мм → ~254 dpi, з запасом над 4096-атласом */
const WIDTH = 3000;

const JOBS = [
  ['футболка щд чорна', 'груди.svg', 'shd-chorna-hrudy'],
  ['футболка щд чорна', 'спина.svg', 'shd-chorna-spyna'],
  ['футболка щд біла', 'груди.svg', 'shd-bila-hrudy'],
  ['футболка щд біла', 'спина.svg', 'shd-bila-spyna'],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const [folder, file, stem] of JOBS) {
    const svg = fs.readFileSync(path.join(find(SALE, folder), file));
    // sharp масштабує SVG у мм від density квадратично (72 → 850 px, 150 → 3691 px), тож беремо
    // пробний растр при 72 dpi, рахуємо density під трохи більший розмір і точно зводимо resize-ом
    const probe = await sharp(svg, { density: 72 }).png().toBuffer({ resolveWithObject: true });
    const density = 72 * Math.sqrt((WIDTH * 1.05) / probe.info.width);
    const info = await sharp(svg, { density })
      .resize({ width: WIDTH })
      .png()
      .toFile(path.join(OUT, `${stem}.png`));
    console.log(`${stem}: ${info.width}×${info.height}`);
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
