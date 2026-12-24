/* eslint-disable no-console */
// Фоновий візерунок розпродажу (власник 2026-12-24): чорне тло з дрібними червоними «елементами» з його
// element.png (червоний знак на чорному). Тло вибиваємо за яскравістю, знак перефарбовуємо в один червоний і
// кладемо у плитку 240×240 (@2x → 480 px) у шаховому порядку, напівпрозоро — «легесенько».
// node scripts/sale/build-pattern.cjs [шлях до element.png]  → public/rozprodazh/pattern.webp
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const SRC = process.argv[2] || path.resolve(__dirname, '../../../element.png');
const OUT = path.resolve(__dirname, '../../public/rozprodazh/pattern.webp');
const TILE = 240; // CSS px; файл удвічі більший для Retina
const SCALE = 2;
const ELEMENT = 36; // CSS px — «маленькі елементи»
const RED = { r: 226, g: 60, b: 72 }; // близько до --accent-red вночі, але насиченіший на чорному
const OPACITY = 0.34;

(async () => {
  const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Альфа = яскравість знака над чорним тлом (поріг прибирає шум JPEG-подібних країв)
  const alpha = Buffer.alloc(info.width * info.height);
  for (let i = 0, j = 0; i < data.length; i += 4, j++) {
    const lum = Math.max(data[i], data[i + 1], data[i + 2]);
    alpha[j] = lum < 24 ? 0 : Math.min(255, Math.round(((lum - 24) / 180) * 255));
  }
  // Знак одним червоним кольором з цією альфою (сирий RGBA, без joinChannel — той додає канал, а не підміняє)
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let j = 0; j < alpha.length; j++) {
    rgba[j * 4] = RED.r;
    rgba[j * 4 + 1] = RED.g;
    rgba[j * 4 + 2] = RED.b;
    rgba[j * 4 + 3] = alpha[j];
  }
  const glyph = await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toBuffer();
  // Обрізати до знака й зменшити
  const trimmed = await sharp(glyph).trim({ threshold: 10 }).toBuffer();
  const small = await sharp(trimmed)
    .resize(ELEMENT * SCALE, ELEMENT * SCALE, { fit: 'inside' })
    .png()
    .toBuffer();
  const sm = await sharp(small).metadata();
  const size = TILE * SCALE;
  const half = size / 2;
  const place = (cx, cy) => ({
    input: small,
    left: Math.round(cx - sm.width / 2),
    top: Math.round(cy - sm.height / 2),
  });
  // Шаховий порядок: центри в (¼,¼) і (¾,¾) плитки — при повторі виходить рівна «ромбова» сітка
  const tile = await sharp({
    create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([place(half / 2, half / 2), place(half + half / 2, half + half / 2)])
    .png()
    .toBuffer();
  // Напівпрозорість — у самій плитці, щоб CSS лишився простим
  const { data: td, info: ti } = await sharp(tile).raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < td.length; i += 4) td[i] = Math.round(td[i] * OPACITY);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const out = await sharp(td, { raw: { width: ti.width, height: ti.height, channels: 4 } })
    .webp({ quality: 90, alphaQuality: 90 })
    .toFile(OUT);
  console.log(
    `pattern ${out.width}×${out.height} → ${path.relative(process.cwd(), OUT)} (${out.size} bytes)`
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
