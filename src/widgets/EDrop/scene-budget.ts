// src/widgets/EDrop/scene-budget.ts
// Скільки 3D-сцен мерчу живе водночас. Кожна сцена — окремий WebGL-контекст і свій цикл кадрів; вісім
// одразу поклали б телефон (а браузер і сам гасить старі контексти після ~8–16). Тому картка просить слот,
// лише коли вона на екрані, і віддає його, щойно поїхала; без слота показує постер.
import { useEffect, useId, useSyncExternalStore } from 'react';

/** Стільки сцен одночасно: ряд із трьох карток на десктопі плюс одна, що вже в'їжджає */
export const MAX_LIVE_SCENES = 4;

const slots = new Set<string>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** true — картці дозволено рендерити 3D зараз */
export function useSceneBudget(wanted: boolean): boolean {
  const id = useId();

  useEffect(() => {
    if (!wanted || slots.size >= MAX_LIVE_SCENES) return;
    slots.add(id);
    notify();
    return () => {
      slots.delete(id);
      notify();
    };
  }, [wanted, id]);

  return useSyncExternalStore(
    subscribe,
    () => slots.has(id),
    () => false
  );
}
