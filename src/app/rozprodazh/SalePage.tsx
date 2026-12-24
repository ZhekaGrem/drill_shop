// src/app/rozprodazh/SalePage.tsx
// Склад сторінки /rozprodazh: шапка з конфігу й сітка речей; живий залишок приходить на клієнті з GET
// /collections — сервер нічого не тягне, ISR-сторінка дешева. У Windows 98 — одне вікно замість шапки.
'use client';

import { Page } from '@/shared/components/Page/Page';
import { Win98Window } from '@/shared/components/Windows98/Win98Window';
import { SALE } from '@/shared/config/sale';
import { useDesign } from '@/shared/hooks/useDesign';
import { SaleGrid } from '@/widgets/Sale/SaleGrid';
import { SaleHero, saleTotal } from '@/widgets/Sale/SaleHero';

const SalePage = () => {
  const design = useDesign();
  return (
    <Page>
      {design === 'win98' ? (
        <Win98Window title={`${SALE.eyebrow}: ${SALE.title}`} as="h1" status={`Штук: ${saleTotal()}`}>
          <SaleGrid />
        </Win98Window>
      ) : (
        <>
          <SaleHero />
          <SaleGrid />
        </>
      )}
    </Page>
  );
};

export default SalePage;
