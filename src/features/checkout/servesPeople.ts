// src/features/checkout/servesPeople.ts
// Галочка «Служу українському народу» в чекауті (власник 2026-12-24): з нею замовлення без оплати — сума
// обнуляється, кнопка каже «Замовити безкоштовно», а після замовлення на оплату не ведемо. Бекенд робить те саме
// сам (servesUkrainianPeople у запиті): нуль у замовленні, без платежу, мітка в примітці для власника.
export const SERVES_PEOPLE = {
  label: 'Служу українському народу',
  thanks: 'Подякували вам!',
  hint: 'Замовлення без оплати: усю суму знімаємо.',
  button: 'Замовити безкоштовно',
} as const;

/** До сплати: з галочкою — нуль */
export const payableTotal = (total: number, servesPeople: boolean): number => (servesPeople ? 0 : total);
