// src/widgets/HeroVisual/VinylStage.tsx
// Сцена вінілу на стенді героя: ті самі підсвітка, тінь, лоадер і запобіжник, що й у HeroVisual, але без
// перемикача дизайнів і драгу — платівка живе сама. Сцена вантажиться окремим чанком, коли блок наближається.
'use client';

import { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import type { VinylAlbum } from './vinylTextures';
import styles from './HeroVisual.module.scss';

const VinylScene = lazy(() => import('./VinylScene'));

type Props = {
  albums: VinylAlbum[];
  /** Підпис сцени для читачів екрана */
  label: string;
  paused?: boolean;
};

export const VinylStage = ({ albums, label, paused = false }: Props) => {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '200px' });
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const resetKey = useMemo(() => ({ albums }), [albums]);

  return (
    <div className={styles.visual}>
      <div ref={ref} className={styles.stage} data-win98-stage="">
        <span className={styles.spotlight} data-win98-spotlight="" aria-hidden="true" />
        <span className={styles.shadow} aria-hidden="true" />
        <SceneErrorBoundary resetKey={resetKey}>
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
                <VinylScene onReady={onReady} albums={albums} paused={paused} />
              </Suspense>
            </div>
          )}
        </SceneErrorBoundary>
      </div>
    </div>
  );
};
