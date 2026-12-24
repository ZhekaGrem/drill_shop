// src/app/rozprodazh/page.tsx
// Різдвяний розпродаж «Проклятий ***» (рішення власника 2026-12-24). Той самий поділ, що в /prokliatyi:
// метадані статичні тут, залишок приходить на клієнті, ISR-сторінка дешева.
import type { Metadata } from 'next';
import { SALE } from '@/shared/config/sale';
import SalePage from './SalePage';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SALE.eyebrow}: ${SALE.title}`,
  description: SALE.description,
  alternates: { canonical: `https://www.ye-dril.com${SALE.path}` },
};

export default function RozprodazhPage() {
  return <SalePage />;
}
