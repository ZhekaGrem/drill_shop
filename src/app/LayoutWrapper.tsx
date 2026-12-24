// src/app/LayoutWrapper.tsx
'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Header } from '@/widgets/Header/Header';
import { Footer } from '@/widgets/Footer/Footer';
import { EmailVerificationBanner } from '@/shared/components/EmailVerificationBanner';
import { ThemeClock } from '@/shared/components/ThemeClock/ThemeClock';
import { HolidayPauseModal } from '@/features/holiday-pause/HolidayPauseModal';
import { useRandomGradientPhase } from '@/shared/hooks';
import styles from './LayoutWrapper.module.scss';
import { Windows98Taskbar } from '@/shared/components/Windows98/Windows98';
import { RadioBar } from '@/widgets/RadioBar';
import { pauseRadio } from '@/features/radio';

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // До раннього return для /telegram: правила хуків + telegram-сторінки теж
  // мають кнопки. Слухач один на весь документ.
  useRandomGradientPhase();

  // Telegram сторінки - БЕЗ Header і Footer (свій окремий layout).
  // Гра /moto — теж: iframe на весь вʼюпорт, вихід — кнопкою самої гри (спека
  // 2026-09-18-drill-moto-game-design, секція 3). Точний збіг, а не startsWith:
  // під /moto/* лежать статичні файли бандла, а не сторінки застосунку.
  const isBareRoute = pathname?.startsWith('/telegram') || pathname === '/moto';

  // Там смуги Радіо Цибулі нема, тож і зупинити його було б нічим: музика
  // грала б поверх гри, доки людина не знайде системні медіакнопки
  useEffect(() => {
    if (isBareRoute) pauseRadio();
  }, [isBareRoute]);

  if (isBareRoute) {
    return <>{children}</>;
  }

  // Десктопна заглушка-ґейт (поіменний список сторінок, рішення власника
  // 2026-08-16) знята повністю: десктоп відкритий усьому сайту, а не лише
  // головній і /v2/*. DEV_MODE лишається — він і далі керує /v2/dev,
  // /v2/lab та іншими внутрішніми dev-сторінками окремо від цього рішення.
  return (
    <>
      <ThemeClock />
      <HolidayPauseModal />
      <div className={styles.siteAlways} data-store-desktop>
        {/* viewTransitionName вилучає хедер зі знімка сторінки, щоб він не їхав
          разом із контентом. Правило анімації — в globals.css. Inline-стиль —
          варіант C правил стилізації: це унікальний ідентифікатор ділянки,
          а не оформлення; у SCSS-модулі імʼя захешувалось би.

          position/top/z-index (P0.2) навмисно тут, а не в header.module.scss.
          Sticky-елемент не може вийти за межі БЕЗПОСЕРЕДНЬОГО батька — раніше
          sticky стояв на самому Header (.wrapper), і цей div був тим батьком,
          заввишки рівно з хедер: діапазон прилипання дорівнював нулю, і хедер
          їхав геть зі сторінкою (заміряно 2026-08-17). Тут батько — .site,
          заввишки в усю сторінку, тож прилипати є де. Три властивості лишаються
          в тому самому inline-стилі, а не в новому класі: інакше на одному
          елементі змішались би два методи стилізації (SCSS-модуль + inline). */}
        <div style={{ viewTransitionName: 'site-header', position: 'sticky', top: 0, zIndex: 100 }}>
          <Header />
        </div>
        <EmailVerificationBanner />
        <main>{children}</main>
        <div style={{ viewTransitionName: 'site-footer' }}>
          <Footer />
        </div>
        <Windows98Taskbar />
        {/* Радіо Цибуля (рішення власника 2026-12-08): тонка смуга внизу
            кожної сторінки. Тут, а не в сторінках, — щоб музика не уривалась
            при переходах */}
        <RadioBar />
        {/* Нижня панель навігації видалена (рішення власника): каталог і меню
            переїхали в кнопки-іконки хедера */}
      </div>
    </>
  );
}
