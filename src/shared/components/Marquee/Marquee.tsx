// src/shared/components/Marquee/Marquee.tsx
//
// Бігучий рядок: стоїть, поки влазить; не влазить — пливе по колу.
//
// Доріжка — рядок, проміжок і його копія. Вона їде рівно на довжину рядка з
// проміжком, і копія опиняється там, де стояв оригінал: цикл повторюється без
// стрибка. Копія aria-hidden — читач екрана чує текст один раз.
//
// Чи влазить, видно лише після заміру, тож на сервері й у першому кадрі рядок
// стоїть (обрізаний маскою) — розмітка гідрації однакова.
'use client';
import React, { useEffect, useRef, useState } from 'react';
import styles from './Marquee.module.scss';
import { marqueeTiming, type MarqueeTiming } from './marqueeTiming';

export interface MarqueeProps {
  text: string;
  className?: string;
}

export const Marquee: React.FC<MarqueeProps> = ({ text, className = '' }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [timing, setTiming] = useState<MarqueeTiming | null>(null);

  // ResizeObserver сам віддає початкові розміри першим викликом, тож setState
  // живе лише в його колбеку (правило react-hooks/set-state-in-effect).
  // Спостерігаємо рамку (поворот телефона) і рядок. text у залежностях
  // навмисно: key={text} нижче перемонтовує рядок, і старий вузол, за яким
  // стежив би спостерігач, уже відʼєднаний від сторінки.
  useEffect(() => {
    const box = boxRef.current;
    const line = textRef.current;
    if (!box || !line) return;
    const measure = () =>
      setTiming((prev) => {
        const next = marqueeTiming(line.getBoundingClientRect().width, box.clientWidth);
        return prev?.shift === next?.shift && prev?.seconds === next?.seconds ? prev : next;
      });
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(line);
    return () => ro.disconnect();
  }, [text]);

  const motion = timing
    ? ({
        '--marquee-shift': `-${timing.shift}px`,
        '--marquee-duration': `${timing.seconds}s`,
      } as React.CSSProperties)
    : undefined;

  return (
    <div ref={boxRef} className={`${styles.box} ${className}`} data-scrolling={timing ? '' : undefined}>
      {/* key: новий текст — прокрутка знову з початку, а не з середини */}
      <div key={text} className={styles.track} style={motion}>
        <span ref={textRef} className={styles.text}>
          {text}
        </span>
        {timing && (
          <span className={styles.text} aria-hidden="true">
            {text}
          </span>
        )}
      </div>
    </div>
  );
};
