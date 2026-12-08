// src/features/radio/hooks/useTsybuliaRadio.ts
//
// Радіо Цибуля для компонентів: стан плеєра + дві дії. Скрипт радіо
// довантажується в простої після першого маунта, щоб не гальмувати сторінку і
// щоб до першого натискання він уже був на місці.
'use client';
import { useEffect, useSyncExternalStore } from 'react';
import {
  getRadioServerSnapshot,
  getRadioSnapshot,
  preloadRadio,
  radioCommand,
  subscribeRadio,
} from '../model/store';

const toggle = () => radioCommand('toggle');
const shuffle = () => radioCommand('shuffle');

export const useTsybuliaRadio = () => {
  const change = useSyncExternalStore(subscribeRadio, getRadioSnapshot, getRadioServerSnapshot);
  useEffect(() => preloadRadio(), []);
  return { ...change, toggle, shuffle };
};
