import { TALL, track, type ConflictInput } from "@/lib/conflictTimeline";
import { createBall, groundPoint, orbits, rollBall, type Ball } from "@/lib/fabricMotion";
import { cameraUniforms } from "@/lib/render/camera";
import type { Uniforms } from "@/lib/render/engine";

// Mise en scène de la section « Émergence », en fonction de l'avancement p du défilement (0 à 1).

/** Masse molaire moyenne de l'air, en kg/mol. */
const AIR = 0.0289652;
const GAS_CONSTANT = 8.314462618;
export const ROOM_CELSIUS = 20;

/** Vitesse moyenne d'une molécule d'air (loi de Maxwell-Boltzmann), en m/s. */
export function meanSpeed(celsius: number): number {
  return Math.sqrt((8 * GAS_CONSTANT * (celsius + 273.15)) / (Math.PI * AIR));
}

export type EmergenceState = { travel: number; kick: number; hand: { x: number; y: number; force: number }; ball: Ball };

export const createEmergenceState = (): EmergenceState => ({
  travel: 0,
  kick: 1,
  hand: { x: 0, y: 0, force: 0 },
  ball: createBall(),
});

export function emergenceUniforms(input: ConflictInput & { celsius: number }, state: EmergenceState): Uniforms {
  const { p, time, delta, aspect, pointer, celsius } = input;
  const tall = aspect < TALL;
  const dt = Math.min(delta, 0.05);

  state.kick += (Math.sqrt((celsius + 273.15) / (ROOM_CELSIUS + 273.15)) - state.kick) * Math.min(1, dt * 3);
  state.travel += dt * state.kick * track(p, [[0.2, 0.7], [0.3, 1.25], [0.44, 1.25], [0.52, 0.7]]);

  const pose = cameraUniforms({
    distance: (tall ? 1 + 0.5 * track(p, [[0.5, 0], [0.62, 1]]) : 1) * track(p, [[0.18, 13], [0.3, 7.4], [0.5, 6.4], [0.6, 9.6], [0.72, 8.2], [0.8, 7.2], [0.9, 8.6], [1, 12.5]]),
    azimuth: track(p, [[0.1, -1.1], [0.5, -0.5], [0.8, 0.1], [1, 0.35]]) + Math.sin(time * 0.11) * 0.05 + (pointer?.x ?? 0) * 0.06,
    elevation: track(p, [[0.2, 0.05], [0.5, 0.12], [0.7, 0.2], [0.82, 0.5], [0.9, 0.36], [1, 0.46]]) + (pointer?.y ?? 0) * 0.03,
    fov: 50,
    shift: 0,
  });

  const ax = tall ? 0 : track(p, [[0.58, 0], [0.68, 0.4], [0.77, 0.4], [0.84, -0.3], [0.9, -0.3], [0.96, 0]]);
  const ay = tall ? track(p, [[0.58, 0], [0.68, 0.36], [0.9, 0.36], [0.97, 0.05]]) : track(p, [[0.8, 0.04], [0.9, 0.04], [1, -0.12]]);
  rollBall(state.ball, p > 0.82 ? groundPoint(pose, pointer, [ax, ay], aspect, -0.3) : null, time, delta);

  const hand = state.hand;
  hand.force += ((pointer && p < 0.26 ? 1 : 0) - hand.force) * Math.min(1, dt * 3);
  if (pointer) {
    hand.x += (pointer.x - hand.x) * Math.min(1, dt * 7);
    hand.y += (pointer.y - hand.y) * Math.min(1, dt * 7);
  }

  const star = track(p, [[0.8, 0], [0.88, 1]]);
  return {
    ...pose,
    ...orbits(time),
    uStar: [1.62 * star, 0.8, 0.6 * star, 2.3 * star],
    uBall: [state.ball.x, state.ball.z, 0.6 * track(p, [[0.87, 0], [0.92, 1]])],
    uFoam: track(p, [[0.74, 0.7], [0.87, 0]]),
    uHeat: 0,
    uShiftA: [ax, ay],
    uThermal: track(p, [[-0.14, 0], [0, 1], [0.235, 1], [0.31, 0]]),
    uZoom: track(p, [[0, 1.15], [0.2, 0.9], [0.31, 0.16]]),
    uWarmth: Math.min(Math.max((celsius + 80) / 480, 0), 1.6) + 0.55,
    uHand: [hand.x, hand.y, hand.force],
    uTravel: state.travel,
    uKick: state.kick,
    uGasLight: track(p, [[0.22, 0], [0.3, 1]]),
    uFreeze: track(p, [[0.54, 0], [0.66, 1]]),
    uGrow: track(p, [[0.63, 0], [0.71, 1]]),
    uWeave: track(p, [[0.755, 0], [0.85, 1]]),
    uBond: 1,
    uSmooth: track(p, [[0.83, 0], [0.89, 1]]),
    uThreads: track(p, [[0.84, 1], [0.92, 0.3]]),
    uFocus: 6.2,
    uBlur: track(p, [[0.5, 1], [0.66, 0.25], [0.8, 0]]),
  };
}
