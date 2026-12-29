import { TALL, track } from "@/lib/conflictTimeline";
import { C, G, HBAR, MOON_MASS, SOLAR_MASS } from "@/lib/physics";
import { aimAway, cameraUniforms } from "@/lib/render/camera";
import type { Uniforms } from "@/lib/render/engine";
import type { StageInput } from "@/lib/stageInput";

// Mise en scène de l'évaporation : le défilement traverse 25 ordres de grandeur de masse.

/** Masse dont la durée de vie est d'une seconde (émission de photons seule), en kg. */
export const LAST_SECOND_MASS = Math.cbrt((HBAR * C ** 4) / (5120 * Math.PI * G ** 2));
/** Masse à la température du fond cosmologique (2,725 K), en kg. */
export const BALANCE_MASS = 0.612 * MOON_MASS;
export const MOUNTAIN_MASS = 1e12;
/** Moment où le trou noir disparaît. */
export const VANISH = 0.86;

/** Masse affichée, en kg : constante pendant les textes, elle fond entre deux. */
export function massAt(p: number): number {
  const log = Math.log10;
  return 10 ** track(p, [
    [0.24, log(SOLAR_MASS)],
    [0.34, log(BALANCE_MASS)],
    [0.45, log(BALANCE_MASS)],
    [0.55, log(MOUNTAIN_MASS)],
    [0.64, log(MOUNTAIN_MASS)],
    [0.74, log(LAST_SECOND_MASS)],
    [0.82, log(LAST_SECOND_MASS)],
    [VANISH, 0],
  ]);
}

/** Couleur du rayonnement : plus le trou noir est léger, plus il est chaud. Elle suit l'ordre, pas l'échelle. */
function tintAt(p: number): number[] {
  const c = (keys: readonly number[]) =>
    track(p, [[0.24, keys[0]], [0.36, keys[1]], [0.45, keys[1]], [0.56, keys[2]], [0.64, keys[2]], [0.75, keys[3]]]);
  return [c([0.75, 1, 1, 0.72]), c([0.16, 0.4, 0.82, 0.86]), c([0.07, 0.12, 0.56, 1])];
}

export type EvaporationState = { clock: number };

export function evaporationUniforms({ p, time, delta, aspect, pointer }: StageInput, state: EvaporationState): Uniforms {
  const tall = aspect < TALL;
  state.clock += Math.min(delta, 0.05) * track(p, [[0.2, 0.35], [0.45, 0.8], [0.64, 1.5], [0.8, 3], [VANISH, 5], [0.95, 2]]);
  const pose = cameraUniforms({
    distance: (tall ? 1.5 : 1) * track(p, [[-0.1, 5.2], [0.12, 4.2], [0.8, 3.7], [VANISH, 3.9], [1, 5.4]]),
    azimuth: track(p, [[-0.1, 0.2], [1, 1.7]]) + (pointer?.x ?? 0) * 0.12 + time * 0.01,
    elevation: 0.14 + (pointer?.y ?? 0) * 0.06,
    fov: 50,
  });
  const side = track(p, [[0.1, 0], [0.18, 0.36], [0.45, 0.36], [0.54, -0.36], [0.64, -0.36], [0.73, 0.36], [0.81, 0.36], [VANISH, 0]]);
  return {
    ...aimAway(pose, tall ? 0 : side, tall ? track(p, [[0.1, -0.1], [0.18, 0.4], [0.81, 0.4], [VANISH, -0.05]]) : track(p, [[0.08, -0.2], [0.18, 0], [0.82, 0], [0.9, -0.12]]), aspect),
    uShift: [0, 0],
    uRadius: track(p, [[0.24, 1], [0.34, 0.72], [0.45, 0.7], [0.55, 0.4], [0.64, 0.38], [0.74, 0.14], [0.82, 0.12], [VANISH, 0.002]]),
    uTint: tintAt(p),
    uGlow: track(p, [[0.24, 0.35], [0.36, 0.9], [0.56, 2], [0.74, 3.4], [0.82, 4], [VANISH + 0.01, 0]]),
    uFill: 0,
    uFlash: track(p, [[0.8, 0], [VANISH, tall ? 1.1 : 1.9], [0.94, 0]]),
    uMode: 0,
    uClock: state.clock,
    uSpeed: 1,
    uRate: track(p, [[0.2, 0.05], [0.36, 0.2], [0.45, 0.22], [0.56, 0.6], [0.74, 1], [0.88, 1], [0.98, 0]]),
    uReach: track(p, [[0.2, 2.2], [0.8, 3.4], [0.98, 7]]),
  };
}

/** Version liée à un curseur : `life` est la part de la durée de vie déjà écoulée (0 à 1). */
export function lifetimeUniforms(life: number, { delta, aspect, pointer }: Omit<StageInput, "p">, state: EvaporationState): Uniforms {
  const left = Math.cbrt(Math.max(1 - life, 0));
  const heat = 1 - left;
  state.clock += Math.min(delta, 0.05) * (0.5 + 2 * heat);
  return {
    ...cameraUniforms({ distance: 4.4, azimuth: 0.4 + (pointer?.x ?? 0) * 0.12, elevation: 0.12, fov: 44 * Math.max(1, 1.5 / aspect) }),
    uShift: [0, 0],
    uRadius: Math.max(0.94 * left, 0.002),
    uTint: [1 - 0.2 * heat, 0.42 + 0.42 * heat, 0.16 + 0.8 * heat],
    uGlow: left < 0.01 ? 0 : 0.9 + 2.5 * heat,
    uFill: 0,
    uFlash: 0,
    uMode: 0,
    uClock: state.clock,
    uSpeed: 1,
    // Les particules restent là : le rayonnement émis s'accumule autour.
    uRate: 0.1 + 0.9 * life,
    uReach: 3.2,
  };
}
