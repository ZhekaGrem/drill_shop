// src/widgets/HeroVisual/capMotion.ts
// Камера й рух кепки «Радіо Цибуля» з сайту радіо (tsybulia.radio.fm). Числа з cap-3d.js у теці
// radio-zubylia/кепка/3d-для-іншого-сайту (07.12.2026); там же ІНСТРУКЦІЯ.md з поясненнями.
// Без three: модуль чистий, його бере і CapScene, і tests/cap-motion.test.mjs.

/** Камера піднята на 0,32 рад (≈18°) і дивиться в центр кепки */
export const CAP_PITCH = 0.32;
/** На старті перед повернутий на 3/4 */
export const CAP_START_ANGLE = 0.4;
/** Інерція після драгу: найбільша швидкість руки (рад/с) і згасання (1/с) */
export const CAP_DRAG = { maxOmega: 8, decay: 2.2 };
/** Запас довкола силуету, щоб козирок на обертанні не торкався країв */
const MARGIN = 1.18;

const degToRad = (degrees: number) => (degrees * Math.PI) / 180;

export type CapPose = { speed: number; x: number; z: number; bob: number };

export const CAP_STILL: CapPose = { speed: 0, x: 0, z: 0, bob: 0 };

/** «Підвішена» кепка: нерівна швидкість обертання, легке похитування й підскок на частку висоти моделі. */
export const capIdlePose = (t: number, height: number): CapPose => ({
  speed: 0.22 * (1 + 0.28 * Math.sin(0.23 * t) + 0.14 * Math.sin(0.37 * t + 1.7)),
  x: degToRad(3.2) * Math.sin((2 * Math.PI * t) / 9.3),
  z: degToRad(2.6) * Math.sin((2 * Math.PI * t) / 7.1),
  bob: 0.006 * height * Math.sin((2 * Math.PI * t) / 11),
});

/**
 * Відстань камери до центру кепки. На обертанні кепка найширша по діагоналі свого сліду, а ближчий край ще й
 * більшає, тому відступаємо на частину глибини.
 */
export const capCameraDistance = (size: { x: number; y: number; z: number }, aspect: number, fov: number) => {
  const tan = 2 * Math.tan(degToRad(fov) / 2);
  const footprint = Math.hypot(size.x, size.z);
  return MARGIN * Math.max(size.y / tan, footprint / (tan * aspect)) + footprint * 0.18;
};
