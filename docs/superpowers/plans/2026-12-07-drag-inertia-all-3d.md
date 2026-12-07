# Drag inertia on every 3D model — implementation plan

**Goal:** after a person drags any 3D model on the site and lets go, it keeps turning by inertia exactly like the
Radio Tsybulia cap, then settles back into its own motion.

**Architecture:** one pure module `dragSpin.ts` owns the drag → inertia state machine with the cap's numbers
(hand speed capped at 8 rad/s, decay 2.2 1/s). Every scene calls it once per frame and adds the angle it returns
to its own motion: CapScene, ScarfScene, TshirtScene (site animation presets) and useIdleMotion (the `current`
preset). The scenes keep their own idle motion; only the hand's part is shared.

**Tech stack:** React Three Fiber, Node `node --test` on `.ts` files (type stripping).

**Spec:** the owner's request of 2026-12-07 («кожний продукт має мати таку ж інерцію, як кепка»); the cap's
numbers come from `radio-zubylia/кепка/3d-для-іншого-сайту/cap-3d.js`, ported in `capMotion.ts` (commit 5fd4e8e).

## What exists today

| Scene                                                             | Who sees it                               | Inertia after release                       |
| ----------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------- |
| CapScene                                                          | the cap, every design                     | yes (8 rad/s, 2.2)                          |
| TshirtScene, preset `current`                                     | tees and hoodies in the streetwear design | yes, useIdleMotion (same numbers, own copy) |
| TshirtScene, presets `turntable`, `showcase`, `pendulum`, `float` | tees and hoodies in the other 7 designs   | no: stops dead on release                   |
| ScarfScene                                                        | the headscarf                             | no: snaps back to 0.34 rad/s                |

## Global constraints

- Inertia numbers are the cap's: `maxOmega 8` rad/s, `decay 2.2` 1/s, one source for all scenes.
- On release, the model's total speed equals the hand's speed (capped), then decays into the scene's own motion
  (cap formula: `momentum = clamp(v) − ownSpeed`). Exception: the tee presets set their angle from their own clock,
  so they pass `ownSpeed 0` and the hand's inertia is added on top in full (see rulings).
- The scene's own clock stays frozen while the model is held (unchanged behaviour of every scene).
- 3D animates for everyone regardless of prefers-reduced-motion (owner decision 2026-08-12).
- `paused` (dev gallery only) freezes inertia the way it freezes the rest of the motion: dt = 0.

## Review focus

1. Hold still, then release: the hand stopped, so the model must not fly off with the last flick speed
   (the radio has this defect). Pinned by a `releaseVelocity` test.
2. A tap or a scroll swipe that starts on a tee during a showcase turn must leave no lasting twist. Pinned by a
   test of the `ownSpeed 0` contract the presets use.
3. A pointermove that lands after pointerup must not be lost or saved for the next grab. Pinned by a test.
4. Flicks faster than 8 rad/s are capped. Pinned by a test.
5. A pinch that cancels the drag (pointercancel) throws nothing. Pinned by a `releaseVelocity` test.

## Task 1: `dragSpin.ts` (pure, tested)

Files: create `src/widgets/HeroVisual/dragSpin.ts`, `tests/drag-spin.test.mjs`.

Produces:

- `DRAG_SPIN = { maxOmega: 8, decay: 2.2 }`
- `clampOmega(v: number): number`
- `type DragSpin = { momentum: number; held: boolean }`, `createDragSpin(): DragSpin`
- `stepDragSpin(spin, drag: DragState | null | undefined, ownSpeed: number, dt: number): number` — the angle the
  hand adds this frame on top of the scene's own motion: the pending drag angle while held; after release
  `momentum·dt`, with `momentum = clampOmega(v) − ownSpeed` set on the release frame and decayed by
  `exp(−decay·dt)`. Always consumes `drag.pendingAngle`.
- `releaseVelocity(velocity: number, msSinceLastMove: number, eventType: string): number` — 0 on pointercancel or
  if the hand stood still for more than 100 ms before letting go.

Tests (RED first): held frame returns the pending angle and consumes it; first frame after release turns at the
hand's speed; 3 s later the extra speed is under 0.01 rad/s; a 50 rad/s flick is capped at 8; dt 0 returns 0 and
keeps momentum; a late pending angle after release is added; `releaseVelocity` drops a stale speed.

## Task 2: wire every scene

- `useDragRotation.ts`: on pointerup/cancel pass the velocity through `releaseVelocity`.
- `CapScene.tsx`: replace its own momentum code with `stepDragSpin`; drop `CAP_DRAG` from `capMotion.ts`.
- `useIdleMotion.ts`: replace its copy of the constants and momentum code with `stepDragSpin` + `clampOmega`
  (behaviour identical: same order of release → decay → integrate).
- `TshirtScene.tsx` preset branch: `previewDrag += stepDragSpin(spin, drag, 0, paused ? 0 : dt)`.
- `ScarfScene.tsx`: `angle += stepDragSpin(spin, drag, paused ? 0 : 0.34, dt)`.

Verification: `npm test`, `npx tsc --noEmit`, `npm run lint`; local preview with a flick on the home hero in a
showcase design (win98) and on the scarf: frames 0.3 s and 0.7 s after release differ, the model then settles.

## Rulings made during implementation

- Presets pass `ownSpeed 0` instead of their own turn speed. The first version subtracted it (`presetTurnSpeed`),
  and the final review found that a tap during a showcase turn then left a permanent −75° twist: the preset's angle
  comes from its clock, so the subtracted speed never decays back. Cost: right after a throw the tee turns at hand
  speed plus the preset's own speed for a moment.
- Pointercancel throws nothing (`HeroVisual.module.scss` already documented that a pinch cancels the turn cleanly).
- Pause in the dev gallery freezes inertia instead of zeroing it, as useIdleMotion already did. Known minor: a throw
  made while paused fires on unpause.
