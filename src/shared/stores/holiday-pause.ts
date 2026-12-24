// src/shared/stores/holiday-pause.ts
// Вікно «Ми на святах» відкривають з різних місць (кошик, чекаут, картки), тож його стан — у сторі.
import { create } from 'zustand';

interface HolidayPauseState {
  opened: boolean;
  open: () => void;
  close: () => void;
}

export const useHolidayPauseStore = create<HolidayPauseState>()((set) => ({
  opened: false,
  open: () => set({ opened: true }),
  close: () => set({ opened: false }),
}));

/** Для хуків і обробників поза React-деревом стора */
export const openHolidayPause = () => useHolidayPauseStore.getState().open();
