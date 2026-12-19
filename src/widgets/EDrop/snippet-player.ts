// src/widgets/EDrop/snippet-player.ts
// Один <audio> на всю сторінку /yedrop: натиснув play на іншій обкладинці — попередній сніпет зупиняється.
// Підписники (кнопки) дізнаються про зміни через useSyncExternalStore.
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { IDLE_SNIPPET, isSnippetPlaying, snippetAction, type SnippetState } from './snippet-state';

let audio: HTMLAudioElement | null = null;
let state: SnippetState = IDLE_SNIPPET;
const listeners = new Set<() => void>();

const setState = (next: SnippetState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

const getAudio = (): HTMLAudioElement => {
  if (!audio) {
    audio = new Audio();
    audio.preload = 'none';
    audio.addEventListener('play', () => setState({ src: state.src, playing: true }));
    audio.addEventListener('pause', () => setState({ src: state.src, playing: false }));
    audio.addEventListener('ended', () => setState({ src: state.src, playing: false }));
  }
  return audio;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getSnapshot = () => state;
const getServerSnapshot = () => IDLE_SNIPPET;

export function toggleSnippet(src: string): void {
  const player = getAudio();
  switch (snippetAction(state, src)) {
    case 'pause':
      player.pause();
      return;
    case 'play':
      void player.play().catch(() => setState({ src, playing: false }));
      return;
    case 'switch':
      player.src = src;
      setState({ src, playing: false });
      void player.play().catch(() => setState({ src, playing: false }));
  }
}

/** Чи є файл на сервері: кнопку показуємо лише тоді, коли сніпет справді викладено */
function useSnippetAvailable(src: string): boolean {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetch(src, { method: 'HEAD' })
      .then((response) => {
        if (!cancelled) setAvailable(response.ok);
      })
      .catch(() => {
        if (!cancelled) setAvailable(false);
      });
    return () => {
      cancelled = true;
    };
  }, [src]);
  return available;
}

export function useSnippet(src: string) {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const available = useSnippetAvailable(src);
  const toggle = useCallback(() => toggleSnippet(src), [src]);
  return { available, playing: isSnippetPlaying(current, src), toggle };
}
