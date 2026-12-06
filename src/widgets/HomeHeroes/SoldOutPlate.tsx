// src/widgets/HomeHeroes/SoldOutPlate.tsx
// Табличка «Продано» над 3D-сценою розпроданої колекції (рішення власника 2026-12-07: хустинка лишається
// на головній, але видно, що її вже нема). Ставить її HeroBlock і HeroBlockWin98, коли col.soldOut.
import styles from './HomeHeroes.module.scss';

export const SoldOutPlate = () => (
  <span className={styles.heroSoldOut} data-win98-sold-out="">
    Продано
  </span>
);
