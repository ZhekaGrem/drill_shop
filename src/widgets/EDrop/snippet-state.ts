// src/widgets/EDrop/snippet-state.ts
// Стан плеєра сніпетів на /yedrop: один <audio> на сторінку, грає щонайбільше один альбом. Чиста логіка без імпортів,
// щоб її читали тести; сам <audio> живе в snippet-player.ts.

export interface SnippetState {
  /** Який сніпет завантажено; null — жодного */
  src: string | null;
  playing: boolean;
}

export type SnippetAction = 'play' | 'pause' | 'switch';

export const IDLE_SNIPPET: SnippetState = { src: null, playing: false };

/** Що робити з кнопкою play сніпета src за поточного стану */
export function snippetAction(state: SnippetState, src: string): SnippetAction {
  if (state.src !== src) return 'switch';
  return state.playing ? 'pause' : 'play';
}

/** Чи саме цей сніпет зараз грає */
export const isSnippetPlaying = (state: SnippetState, src: string): boolean =>
  state.playing && state.src === src;
