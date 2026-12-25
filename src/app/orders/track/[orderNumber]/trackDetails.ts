// Розмір товару і Telegram покупця на сторінці замовлення (власник 2026-12-25)

export function sizeLine(size?: string | null): string | null {
  const value = size?.trim();
  return value ? `Розмір: ${value}` : null;
}

export function telegramUrl(handle?: string | null): string | null {
  const name = handle?.trim().replace(/^@/, '');
  return name ? `https://t.me/${name}` : null;
}
