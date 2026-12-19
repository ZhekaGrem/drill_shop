// src/app/yedrop/page.tsx
// eDrop (/yedrop) — реліз альбомів Ніжної Оксани. До published: true сторінка живе лише за прямим посиланням:
// у меню, футері й sitemap її немає, пошуковикам — noindex.
import type { Metadata } from 'next';
import { EDROP } from '@/shared/config/edrop';
import EDropPage from './EDropPage';

export const revalidate = 86400;

const SITE = 'https://www.ye-dril.com';
const url = `${SITE}${EDROP.path}`;

export const metadata: Metadata = {
  title: EDROP.title,
  description: EDROP.description,
  alternates: { canonical: url },
  openGraph: {
    title: EDROP.title,
    description: EDROP.description,
    url,
    images: [{ url: `${SITE}${EDROP.albums[0].cover}`, width: 1200, height: 1200 }],
  },
  ...(EDROP.published ? {} : { robots: { index: false, follow: false } }),
};

export default function Page() {
  return <EDropPage />;
}
