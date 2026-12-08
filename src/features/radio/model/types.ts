// src/features/radio/model/types.ts
//
// Типи JS-API Радіо Цибулі — дослівно з інструкції радіо
// (radio-zubylia: docs/RADIO-INTEGRATION.md, розділ «TypeScript»). Скрипт
// https://tsybulia.radio.fm/src/embed/radio.js кладе на сторінку
// window.TsybuliaRadio і кидає на window подію 'tsybulia-radio:change'.

export type TsybuliaTrack = {
  title: string;
  source: string;
  kind: 'radio' | 'song' | 'gym';
  url: string;
  id?: string;
  duration?: number;
};

export type TsybuliaState = 'loading' | 'playing' | 'paused' | 'blocked' | 'error';

export type TsybuliaChange = { playing: boolean; state: TsybuliaState; track: TsybuliaTrack | null };

export type TsybuliaRadioApi = {
  play(): void;
  pause(): void;
  toggle(): void;
  shuffle(): void;
  on(type: 'change', fn: (detail: TsybuliaChange) => void): void;
  mount(element: Element): void;
  readonly playing: boolean;
  readonly nowPlaying: TsybuliaTrack | null;
  readonly tracks: TsybuliaTrack[];
  readonly ready: Promise<TsybuliaTrack[]>;
};

declare global {
  interface Window {
    TsybuliaRadio?: TsybuliaRadioApi;
  }
  interface WindowEventMap {
    'tsybulia-radio:change': CustomEvent<TsybuliaChange>;
  }
}
