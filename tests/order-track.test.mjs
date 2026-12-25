// Сторінка замовлення: розмір товару і Telegram покупця (власник 2026-12-25)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sizeLine, telegramUrl } from '../src/app/orders/track/[orderNumber]/trackDetails.ts';

test('size line shows the size or nothing', () => {
  assert.equal(sizeLine('L'), 'Розмір: L');
  assert.equal(sizeLine(undefined), null);
  assert.equal(sizeLine('  '), null);
});

test('telegram handle links to t.me', () => {
  assert.equal(telegramUrl('@alina_d'), 'https://t.me/alina_d');
  assert.equal(telegramUrl('alina_d'), 'https://t.me/alina_d');
  assert.equal(telegramUrl(undefined), null);
});
