/* eslint-disable no-console */
// Розпродане на 2026-12-07 (рішення власника). ТЗ: docs/superpowers/specs/2026-12-07-home-sold-out-and-radio-cap-design.md
//   хустинка — лишається на головній у 3D з табличкою «Продано»: quantity = 0; резерви під замовлення не чіпаємо;
//   касети «Вольове зусилля» — зникають із сайту: isActive = false (мʼяко; повернути — isActive = true).
// За замовчуванням лише друкує стан. Запис у прод-БД: --apply --confirm=sold-out-2026-12-07
// @prisma/client, dotenv і .env — з теки бекенда (BACKEND_DIR, за замовчуванням ../drill-shop-backend).
const path = require('path');

const BACKEND = process.env.BACKEND_DIR || path.resolve(__dirname, '../../../drill-shop-backend');
const CONFIRM = 'sold-out-2026-12-07';
const SOLD_OUT = ['khustynka-nizhna-oksana-randomna'];
const HIDE = ['vdch-volove-zusyllya-cassette-1', 'vdch-volove-zusyllya-cassette-2'];

const backendRequire = (m) => require(path.join(BACKEND, 'node_modules', m));
backendRequire('dotenv').config({ path: path.join(BACKEND, '.env'), quiet: true });
const { PrismaClient } = backendRequire('@prisma/client');
const prisma = new PrismaClient({ log: ['error'] });

const apply = process.argv.includes('--apply') && process.argv.includes(`--confirm=${CONFIRM}`);

const show = async () => {
  const rows = await prisma.product.findMany({
    where: { slug: { in: [...SOLD_OUT, ...HIDE] } },
    select: { slug: true, isActive: true, quantity: true, reservedQuantity: true, deletedAt: true },
  });
  console.table(rows);
  return rows;
};

(async () => {
  const rows = await show();
  if (rows.length !== SOLD_OUT.length + HIDE.length)
    throw new Error('Не всі товари знайдено — нічого не змінено');
  if (!apply) return console.log(`DRY-RUN: нічого не записано. Запис: --apply --confirm=${CONFIRM}`);
  await prisma.$transaction([
    prisma.product.updateMany({ where: { slug: { in: SOLD_OUT } }, data: { quantity: 0 } }),
    prisma.product.updateMany({ where: { slug: { in: HIDE } }, data: { isActive: false } }),
  ]);
  console.log('ЗАПИСАНО:');
  await show();
})()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
