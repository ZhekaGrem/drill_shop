// src/app/rozprodazh/SalePage.tsx
// Склад сторінки /rozprodazh: шапка з конфігу й сітка речей; живий залишок приходить на клієнті з GET
// /collections — сервер нічого не тягне, ISR-сторінка дешева. У Windows 98 — одне вікно замість шапки.
'use client';

import { useEffect } from 'react';
import { Page } from '@/shared/components/Page/Page';
import { Win98Window } from '@/shared/components/Windows98/Win98Window';
import { SALE } from '@/shared/config/sale';
import { useDesign } from '@/shared/hooks/useDesign';
import { SaleGrid } from '@/widgets/Sale/SaleGrid';
import { SaleHero, saleTotal } from '@/widgets/Sale/SaleHero';

/**
 * Чорне тло з червоним візерунком і темні токени на час сторінки (власник 2026-12-24). При прямому
 * завантаженні це вже зробив boot-скрипт у layout.tsx (без блимання); тут — клієнтська навігація
 * і повернення природної теми, коли людина йде далі. Windows 98 лишається як є.
 */
const useSaleBackdrop = () => {
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.design === 'win98') return;
    const natural = html.getAttribute('data-theme-natural') ?? html.getAttribute('data-theme');
    html.setAttribute('data-sale-bg', '');
    html.setAttribute('data-theme', 'dark');
    html.setAttribute('data-mantine-color-scheme', 'dark');
    return () => {
      html.removeAttribute('data-sale-bg');
      html.removeAttribute('data-theme-natural');
      if (natural) {
        html.setAttribute('data-theme', natural);
        html.setAttribute('data-mantine-color-scheme', natural);
      }
    };
  }, []);
};

const SalePage = () => {
  const design = useDesign();
  useSaleBackdrop();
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
