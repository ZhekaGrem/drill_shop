// src/widgets/HeroVisual/vinylTextures.ts
// Зворотний бік платівки: список треків, намальований на 2D-канвасі (далі стає CanvasTexture у VinylScene).
// Без three: лише Canvas API, щоб малювання можна було перевірити окремо від сцени.
import { trackColumns } from './vinylMotion';

export interface VinylAlbum {
  title: string;
  /** URL обкладинки (лицевий бік) */
  cover: string;
  tracks: readonly string[];
}

const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";
/** Текст тримаємо у вписаному квадраті диска з запасом, щоб край не різав рядки */
const SAFE = 0.62;
const MAX_ROWS = 20;

/** Малює заголовок і колонки треків білим на чорному; size — сторона квадратного канвасу в px */
export function drawTrackList(canvas: HTMLCanvasElement, album: VinylAlbum, size = 2048): void {
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);

  const safe = size * SAFE;
  const left = (size - safe) / 2;
  const top = (size - safe) / 2;

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${Math.round(size * 0.055)}px ${FONT}`;
  ctx.fillText(album.title.toUpperCase(), size / 2, top + size * 0.05);

  const columns = trackColumns(album.tracks, MAX_ROWS);
  if (columns.length === 0) return;
  const rows = Math.max(...columns.map((column) => column.length));
  const listTop = top + size * 0.1;
  const listHeight = safe - size * 0.1;
  const rowHeight = listHeight / rows;
  const fontSize = Math.min(rowHeight * 0.72, size * 0.026);
  const columnWidth = safe / columns.length;

  ctx.textAlign = 'left';
  ctx.font = `400 ${Math.round(fontSize)}px ${FONT}`;
  let number = 1;
  columns.forEach((column, columnIndex) => {
    const x = left + columnIndex * columnWidth + size * 0.01;
    column.forEach((track, rowIndex) => {
      const y = listTop + rowIndex * rowHeight + fontSize;
      const label = `${number}. ${track}`;
      number += 1;
      ctx.fillText(fitLine(ctx, label, columnWidth - size * 0.02), x, y);
    });
  });
}

/** Обрізає рядок із трьома крапками, якщо він ширший за колонку */
function fitLine(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
}
