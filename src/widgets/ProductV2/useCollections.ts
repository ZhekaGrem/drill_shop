// src/widgets/ProductV2/useCollections.ts
// Живі колекції з GET /collections: герой головної і сторінка колекції
// працюють з тим, що лежить у БД (адмінка/Studio керують складом без деплою).
'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import scarf from '@/shared/config/scarf-oksana.json';
import radioTsybulia from '@/shared/config/radio-tsybulia.json';
import type { Design } from '@/widgets/HeroVisual/designs';
import type { CollectionDef, CollectionItem } from './collections';
import { isCollectionSoldOut } from './stock';

// Дефолтна модель футболки живе у фронті (TshirtScene) — коли товар на ній,
// modelUrl не передаємо, щоб не вантажити другу копію того самого GLB
const DEFAULT_MODEL_PATH = '/3d/models/tshirt.glb';
const DEFAULT_FALLBACK = '/assets/img/tshirt-fallback.webp';

interface ApiImage {
  url: string;
  kind: string;
  isPrimary: boolean;
}

interface ApiCollectionProduct {
  slug: string;
  name: string;
  collectionOrder: number;
  model3dPath: string | null;
  texture3dUrl: string | null;
  switcherSwatch: string | null;
  images: ApiImage[];
  quantity: number;
  reservedQuantity: number;
  variants: { quantity: number; reservedQuantity: number }[];
}

interface ApiCollection {
  slug: string;
  title: string;
  description: string | null;
  archivedAt: string | null;
  labelText: string | null;
  labelColor: string | null;
  badgeText: string | null;
  badgeColor: string | null;
  products: ApiCollectionProduct[];
}

// Товари з випадковим кольором грудей: колір на 3D-моделі змінюється по колу
const CHEST_CYCLE_SLUGS = new Set(radioTsybulia.products.map((p) => p.slug));
// Кепка радіо: своя сцена з камерою й рухом сайту радіо (CapScene), а не футболкова
const CAP_SLUG = 'kepka-radio-tsybulia';

const printNoteFor = (slug: string) => {
  if (slug === scarf.slug) return scarf.printNote;
  if (CHEST_CYCLE_SLUGS.has(slug)) return radioTsybulia.printNote;
  return undefined;
};

const toDesign = (p: ApiCollectionProduct): Design => ({
  presentation: p.slug === scarf.slug ? 'scarf' : p.slug === CAP_SLUG ? 'cap' : undefined,
  printNote: printNoteFor(p.slug),
  chestCycle: CHEST_CYCLE_SLUGS.has(p.slug) ? radioTsybulia.chest : undefined,
  label: p.name,
  swatch: p.switcherSwatch ?? '#cccccc',
  // Постер сцени: 3D-рендер, а коли його ще нема — головне фото товару
  fallback:
    p.images.find((img) => img.kind === 'render3d')?.url ??
    p.images.find((img) => img.isPrimary)?.url ??
    p.images[0]?.url ??
    DEFAULT_FALLBACK,
  mapUrl: p.texture3dUrl ?? undefined,
  modelUrl: p.model3dPath && p.model3dPath !== DEFAULT_MODEL_PATH ? p.model3dPath : undefined,
});

const toCollectionDef = (c: ApiCollection): CollectionDef => {
  const items: CollectionItem[] = c.products.map((p) => ({
    key: p.slug,
    slug: p.slug,
    design: toDesign(p),
  }));
  return {
    key: c.slug,
    title: c.title,
    description: c.description ?? '',
    archivedAt: c.archivedAt,
    labelText: c.labelText ?? null,
    labelColor: c.labelColor ?? null,
    badgeText: c.badgeText ?? null,
    badgeColor: c.badgeColor ?? null,
    designs: Object.fromEntries(items.map((i) => [i.slug, i.design])),
    items,
    soldOut: isCollectionSoldOut(c.products),
    cover: items[0]?.design.fallback ?? DEFAULT_FALLBACK,
    href: items.length ? `/v2/a/${items[0].slug}` : '/catalog',
  };
};

export const useCollections = () =>
  useQuery({
    queryKey: ['collections'],
    queryFn: async () => {
      const { data } = await apiClient.get<{ data: ApiCollection[] }>('/collections');
      return data.data.map(toCollectionDef);
    },
    staleTime: 5 * 60_000,
  });
