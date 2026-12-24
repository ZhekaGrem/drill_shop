// src/widgets/HeroVisual/ChristmasStage.tsx
// Сцена ялинки на стенді героя: ті самі підсвітка, тінь, лоадер і запобіжник, що й у VinylStage.
'use client';

import { Suspense, lazy, useCallback, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import styles from './HeroVisual.module.scss';

const ChristmasScene = lazy(() => import('./ChristmasScene'));
const RESET_KEY = {};

export const ChristmasStage = ({ label }: { label: string }) => {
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
                <ChristmasScene onReady={onReady} />
              </Suspense>
            </div>
          )}
        </SceneErrorBoundary>
      </div>
    </div>
  );
};
