// src/shared/components/Marquee/Marquee.tsx
//
// Бігучий рядок: стоїть, поки влазить; не влазить — пливе по колу (якщо
// moving), інакше обрізається трикрапкою.
//
// Доріжка — рядок, проміжок і його копія. Вона їде рівно на довжину рядка з
// проміжком, і копія опиняється там, де стояв оригінал: цикл повторюється без
// стрибка. Копія aria-hidden — читач екрана чує текст один раз.
//
// Чи влазить, видно лише після заміру, тож на сервері й у першому кадрі рядок
// стоїть (з трикрапкою) — розмітка гідрації однакова.
'use client';
import React, { useEffect, useRef, useState } from 'react';
import styles from './Marquee.module.scss';
import { marqueeTiming, type MarqueeTiming } from './marqueeTiming';

export interface MarqueeProps {
  text: string;
  /** false — рядок не їде навіть тоді, коли не влазить (напр., радіо на паузі) */
  moving?: boolean;
  className?: string;
}

// key: кожен новий текст — це новий рядок зі свіжим заміром і прокруткою з
// початку. Якби стан заміру переживав зміну тексту, перший кадр нового рядка
// їхав би на зсув старого і показував би стару копію.
export const Marquee: React.FC<MarqueeProps> = (props) => <MarqueeLine key={props.text} {...props} />;

const MarqueeLine: React.FC<MarqueeProps> = ({ text, moving = true, className = '' }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [timing, setTiming] = useState<MarqueeTiming | null>(null);

  // ResizeObserver сам віддає початкові розміри першим викликом, тож setState
  // живе лише в його колбеку (правило react-hooks/set-state-in-effect).
  // Спостерігаємо рамку (поворот телефона) і рядок (шрифт довантажився пізніше).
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
  }, []);

  const scrolling = moving && timing !== null;
  const motion = scrolling
    ? ({
        '--marquee-shift': `-${timing.shift}px`,
        '--marquee-duration': `${timing.seconds}s`,
      } as React.CSSProperties)
    : undefined;

  return (
    <div ref={boxRef} className={`${styles.box} ${className}`} data-scrolling={scrolling ? '' : undefined}>
      <div className={styles.track} style={motion}>
        <span ref={textRef} className={styles.text}>
          {text}
        </span>
        {scrolling && (
          <span className={styles.text} aria-hidden="true">
            {text}
          </span>
        )}
      </div>
    </div>
  );
};
