// src/widgets/EDrop/scene-budget.ts
// React-обгортка над чергою слотів (scene-slots.ts): картка просить слот, поки вона на екрані,
// і віддає його, щойно поїхала. Без слота показує постер і чекає на перший звільнений.
import { useEffect, useId, useSyncExternalStore } from 'react';
import { claimScene, isSceneLive, releaseScene, subscribeScenes } from './scene-slots';

export { MAX_LIVE_SCENES } from './scene-slots';

/** true — картці дозволено рендерити 3D зараз */
export function useSceneBudget(wanted: boolean): boolean {
  const id = useId();

  useEffect(() => {
    if (!wanted) return;
    claimScene(id);
    return () => releaseScene(id);
  }, [wanted, id]);

  return useSyncExternalStore(
    subscribeScenes,
    () => isSceneLive(id),
    () => false
  );
}
