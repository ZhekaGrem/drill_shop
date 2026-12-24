// src/widgets/HeroVisual/ChristmasStage.tsx
// Стенди для процедурних сцен героїв (ялинка «Ми зачинені», знак розпродажу): ті самі підсвітка, тінь, лоадер і
// запобіжник, що й у VinylStage. Сцена вантажиться окремим чанком, коли блок наближається до екрана.
'use client';

import { Suspense, lazy, useCallback, useState } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';
import { useInView } from 'react-intersection-observer';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import styles from './HeroVisual.module.scss';

type SceneProps = { onReady: () => void };
type LazyScene = LazyExoticComponent<ComponentType<SceneProps>>;

const ChristmasScene = lazy(() => import('./ChristmasScene'));
const SaleLogoScene = lazy(() => import('./SaleLogoScene'));
const RESET_KEY = {};

const SceneStage = ({ Scene, label }: { Scene: LazyScene; label: string }) => {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '200px' });
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <div className={styles.visual}>
      <div ref={ref} className={styles.stage} data-win98-stage="">
        <span className={styles.spotlight} data-win98-spotlight="" aria-hidden="true" />
        <span className={styles.shadow} aria-hidden="true" />
        <SceneErrorBoundary resetKey={RESET_KEY}>
          {!ready && (
            <div className={styles.loader} role="status" aria-label="Завантаження 3D-моделі">
              <span className={styles.spinner} aria-hidden="true" />
            </div>
          )}
          {inView && (
            <div
              className={`${styles.scene} ${ready ? styles.sceneReady : ''}`}
              aria-hidden={!ready}
              role="img"
              aria-label={label}>
              <Suspense fallback={null}>
                <Scene onReady={onReady} />
              </Suspense>
            </div>
          )}
        </SceneErrorBoundary>
      </div>
    </div>
  );
};

export const ChristmasStage = ({ label }: { label: string }) => (
  <SceneStage Scene={ChristmasScene} label={label} />
);

export const SaleLogoStage = ({ label }: { label: string }) => (
  <SceneStage Scene={SaleLogoScene} label={label} />
);
