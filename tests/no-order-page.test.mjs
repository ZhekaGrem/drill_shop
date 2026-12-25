// Публічної сторінки замовлення нема (власник 2026-12-25): дані покупця не відкриті в інтернеті,
// замовлення власник бачить лише в Telegram. Ні сторінки, ні посилань на неї, ні запиту до API.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SRC = new URL('../src/', import.meta.url).pathname;

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(tsx?|jsx?)$/.test(name) ? [path] : [];
  });
}

test('order tracking pages are gone', () => {
  assert.equal(existsSync(join(SRC, 'app/orders/track')), false);
  assert.equal(existsSync(join(SRC, 'app/telegram/orders/track')), false);
});

test('nothing links to or fetches an order page', () => {
  const offenders = files(SRC).filter((f) => /orders\/track|orderStatus\(/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(
    offenders.map((f) => f.slice(SRC.length)),
    []
  );
});

test('payment success page does not redirect anywhere', () => {
  const page = readFileSync(join(SRC, 'app/payment/success/[orderId]/PaymentSuccess.tsx'), 'utf8');
  assert.doesNotMatch(page, /router\.push|REDIRECT_DELAY_MS/);
});
