// 3D previews stay hidden until the selected model and print have rendered.
'use client';

import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import { useInView } from 'react-intersection-observer';
import { useDesign } from '@/shared/hooks/useDesign';
import { animationForDesign } from '@/shared/config/animation';
import { CompassSwitcher } from '@/shared/components/CompassSwitcher/CompassSwitcher';
import { useDragRotation } from './useDragRotation';
import type { Design } from './designs';
import type { MotionPreview } from './motionPresets';
import styles from './HeroVisual.module.scss';
import { SceneErrorBoundary } from './SceneErrorBoundary';

// Окремий чанк: three і drei не потрапляють у бандл головної сторінки
const TshirtScene = lazy(() => import('./TshirtScene'));
const ScarfScene = lazy(() => import('./ScarfScene'));
const CapScene = lazy(() => import('./CapScene'));

/** Скільки дизайнів колекції ще префетчимо всі разом */
const PREFETCH_ALL_UP_TO = 32;

type Props = {
  /** Набір дизайнів колекції (з GET /collections) */
  designs: Record<string, Design>;
  motionPreview?: MotionPreview;
  /** Контрольований режим (герой-магазин тримає вибір у себе) */
  value?: string;
  onChange?: (key: string) => void;
  /**
   * Вигляд перемикача:
   *   `compass` — барабан із картками-мініатюрами, активний товар по осі
   *               (рішення власника 2026-08-19: кольорові свотчі не розрізняли
   *               товари, бо колекція фізично одноколірна — див. дизайн-бриф);
   *   `dots`    — кольорові свотчі (історичний варіант);
   *   `thumbs`  — ряд міні-фото;
   *   `none`    — сцена без власного ряду, перемикач стоїть зовні.
   * Сцена від цього не міняється: вона контрольована через value/onChange,
   * і їй байдуже, хто саме викликав зміну.
   */
  switcher?: 'compass' | 'dots' | 'thumbs' | 'none';
  /**
   * Скільки місця на десктопі має ряд перемикачів.
   * `stage` — рівно під сценою: у герої головної праворуч від тексту ширшати
   * нікуди, а колекція з 16 дизайнами інакше складається в другий ряд і важить
   * більше за саму сцену.
   * `column` — вся колонка: на сторінці товару сцена стоїть у власній картці,
   * і обмеження шириною сцени тільки різало б останню мініатюру.
   */
  switcherWidth?: 'stage' | 'column';
  /**
   * Мітка поверх сцени, у її куті (крапка колекції «● класика» в дизайні Windows 98, де сцена — біла робоча
   * область вікна). Інші дизайни її не передають: там крапка стоїть над сценою, як і раніше.
   */
  stageOverlay?: ReactNode;
  /**
   * Розмір стенда замість дефолтних 440px (картки мерчу на /yedrop: стенд заповнює квадрат картки,
   * тож передають 100%). Інлайн-змінна перебиває --stage-size із .visual.
   */
  stageSize?: string;
  /** Без примітки про друк під сценою (картки, де під сценою стоїть власний підпис) */
  compact?: boolean;
};

export const HeroVisual = ({
  designs,
  value,
  onChange,
  switcher = 'dots',
  switcherWidth = 'stage',
  motionPreview,
  stageOverlay,
  stageSize,
  compact = false,
}: Props) => {
  const siteDesign = useDesign();
  // DesignClock owns the schedule; the gallery can still pin a specific animation.
  const motion = motionPreview ?? { preset: animationForDesign(siteDesign), paused: false };
  // Рішення власника (2026-08-12): 3D показуємо всім, ігноруючи
  // prefers-reduced-motion. Компромісний режим (статична 3D + drag) — в історії.
  const [inner, setInner] = useState(() => Object.keys(designs)[0]);
  const design = value ?? inner;
  const setDesign = onChange ?? setInner;
  // Union записів звужуємо до спільного інтерфейсу: modelUrl є не в усіх.
  // Колекція без товарів (designs = {}) — легітимний стан: useCollections.ts
  // окремо його обробляє. Без цієї перевірки active був undefined і перший же
  // доступ до active.modelUrl нижче валив сторінку в білий екран.
  const active: Design | undefined = designs[design];
  // Колекція з одного товару: перемикати нічого, тож ряду немає взагалі —
  // самотня картка з підписом під сценою виглядала як недороблений контрол
  const soloItem = Object.keys(designs).length <= 1 ? design : null;
  const activeModel = active?.presentation === 'scarf' ? 'scarf' : (active?.modelUrl ?? 'tshirt');
  // Reset load errors when a different product is selected.
  const selection = useMemo(
    () => ({ design, activeModel, mapUrl: active?.mapUrl }),
    [design, activeModel, active?.mapUrl]
  );
  // Keep a rendered model visible during print changes. A different model
  // remounts the Canvas and must complete its own first frame (also A → B → A).
  const modelSession = useMemo(() => ({ activeModel }), [activeModel]);
  const [readyModelSession, setReadyModelSession] = useState<typeof modelSession | null>(null);
  const isSceneReady = readyModelSession === modelSession;

  // rootMargin — щоб сцена почала вантажитись трохи раніше, ніж блок
  // зʼявиться на екрані, і не «клацала» вже на видимому місці
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '200px' });
  // Драг-обертання: обробники на stage, сцена читає ref покадрово
  const { dragRef, handlers: dragHandlers } = useDragRotation();

  const shouldLoadScene = inView;

  const handleSceneReady = useCallback(() => setReadyModelSession(modelSession), [modelSession]);

  const hasReadyScene = readyModelSession !== null;

  // Префетч решти мап і моделей після першої готовності: свопи без пауз. Довга колекція
  // (галерея «Злипні» — сто розгорток по ~200 КБ) так тягнула б двадцять мегабайт, яких людина
  // здебільшого й не відкриє, — там мапа вантажиться, коли дизайн вибрали.
  useEffect(() => {
    if (!hasReadyScene || Object.keys(designs).length > PREFETCH_ALL_UP_TO) return;
    for (const { mapUrl, chestCycle, modelUrl, presentation } of Object.values(designs)) {
      if (presentation === 'scarf') continue;
      for (const url of [mapUrl, ...(chestCycle?.urls ?? [])]) if (url) new window.Image().src = url;
      if (modelUrl) fetch(modelUrl).catch(() => undefined);
    }
  }, [hasReadyScene, designs]);

  // Ранній вихід ПІСЛЯ всіх хуків (правила хуків): порожня колекція більше не
  // валить сторінку, а просто не малює сцену.
  if (!active) return null;

  return (
    <div
      className={styles.visual}
      data-custom-stage={stageSize ? '' : undefined}
      style={stageSize ? ({ '--stage-size': stageSize } as CSSProperties) : undefined}>
      {/* data-win98-stage — мітка для дизайну Windows 98 (windows-hero.module.scss), сама нічого не стилізує */}
      <div ref={ref} className={styles.stage} data-win98-stage="" {...dragHandlers}>
        {/* Підсвітка-«стенд» під обʼєктом: предмет стоїть на поверхні,
          а не висить у порожнечі */}
        <span className={styles.spotlight} data-win98-spotlight="" aria-hidden="true" />
        {stageOverlay && <div className={styles.stageOverlay}>{stageOverlay}</div>}
        <span className={styles.shadow} aria-hidden="true" />

        <SceneErrorBoundary resetKey={selection}>
          {!isSceneReady && (
            <div className={styles.loader} role="status" aria-label="Завантаження 3D-моделі">
              <span className={styles.spinner} aria-hidden="true" />
            </div>
          )}
          {shouldLoadScene && (
            <div
              className={`${styles.scene} ${isSceneReady ? styles.sceneReady : ''}`}
              aria-hidden={!isSceneReady}
              role="img"
              aria-label={`${active.label} — 3D-модель`}>
              <Suspense fallback={null}>
                {active.presentation === 'scarf' ? (
                  <ScarfScene onReady={handleSceneReady} dragRef={dragRef} paused={motion.paused} />
                ) : active.presentation === 'cap' && active.modelUrl ? (
                  <CapScene
                    key={active.modelUrl}
                    onReady={handleSceneReady}
                    modelUrl={active.modelUrl}
                    dragRef={dragRef}
                    paused={motion.paused}
                  />
                ) : (
                  <TshirtScene
                    key={active.modelUrl ?? 'tshirt'}
                    onReady={handleSceneReady}
                    mapUrl={active.mapUrl}
                    chestCycle={active.chestCycle}
                    modelUrl={active.modelUrl}
                    dragRef={dragRef}
                    motionPreview={motion}
                  />
                )}
              </Suspense>
            </div>
          )}
        </SceneErrorBoundary>
      </div>

      {active.printNote && !compact && <p className={styles.printNote}>{active.printNote}</p>}

      {switcher === 'compass' && soloItem === null && (
        <CompassSwitcher
          items={Object.keys(designs).map((key) => ({
            key,
            label: designs[key].label,
            image: designs[key].fallback,
          }))}
          value={design}
          onChange={setDesign}
          crop={false}
        />
      )}

      {/* Ряд ховається, коли перемикати нічого (компас, зовнішній перемикач
          або колекція з одного товару). Атрибут hidden тут не працює: власний
          display:flex класу перебиває display:none з UA-стилів. */}
      <div
        className={`${styles.designSwitcher} ${switcherWidth === 'column' ? styles.designSwitcherColumn : ''}`}
        role="group"
        aria-label="Товари колекції"
        style={
          switcher === 'none' || switcher === 'compass' || soloItem !== null ? { display: 'none' } : undefined
        }>
        {Object.keys(designs).map((key) => (
          <button
            key={key}
            type="button"
            className={switcher === 'thumbs' ? styles.thumb : styles.swatch}
            style={{ '--swatch-color': designs[key].swatch } as CSSProperties}
            aria-label={designs[key].label}
            aria-pressed={design === key}
            onClick={() => setDesign(key)}>
            {switcher === 'thumbs' && (
              <Image src={designs[key].fallback} alt="" width={56} height={56} loading="lazy" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
