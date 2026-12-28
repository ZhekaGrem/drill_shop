// src/app/rozprodazh/page.tsx
// Різдвяний розпродаж «Торчин» закрито й видалено 2026-12-28 (усе роздали). Старі посилання з реклами
// ведемо на головну, а не в 404.
import { permanentRedirect } from 'next/navigation';

export default function RozprodazhClosed() {
  permanentRedirect('/');
}
