import { TALL, type ConflictInput } from "@/lib/conflictTimeline";
import { createBall, groundPoint, orbits, rollBall, type Ball } from "@/lib/fabricMotion";
import { cameraUniforms } from "@/lib/render/camera";
import type { Uniforms } from "@/lib/render/engine";

// Scènes du laboratoire : le visiteur règle une grandeur, la scène la rejoint en douceur.

const approach = (from: number, to: number, delta: number, rate: number) => from + (to - from) * (1 - Math.exp(-Math.min(delta, 0.1) * rate));
const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
const smooth = (x: number) => x * x * (3 - 2 * x);

type Input = Omit<ConflictInput, "p">;

export type LabState = { bond: number; ball: Ball };
export const createLabState = (bond: number): LabState => ({ bond, ball: createBall() });

/** Expérience 1 : couper l'intrication. `bond` : part des liens encore en place. */
export function labUniforms({ time, delta, aspect, pointer, bond }: Input & { bond: number }, state: LabState): Uniforms {
  state.bond = approach(state.bond, bond, delta, 3.2);
  const b = state.bond;
  const tall = aspect < TALL;
  // Le tissu lisse n'existe que si presque tous les liens tiennent ; l'étoile s'éteint avec lui.
  const whole = smooth(clamp((b - 0.86) / 0.12));
  const pose = cameraUniforms({
    distance: (tall ? 14 : 10.5) + 2.5 * (1 - b),
    azimuth: 0.3 + Math.sin(time * 0.09) * 0.16 + (pointer?.x ?? 0) * 0.07,
    elevation: 0.42 - 0.14 * (1 - b) + (pointer?.y ?? 0) * 0.04,
    fov: 50,
    shift: 0,
  });
  rollBall(state.ball, groundPoint(pose, pointer, [0, 0], aspect, -0.3), time, delta);
  const star = smooth(clamp((b - 0.45) / 0.45));
  return {
    ...pose,
    ...orbits(time),
    uStar: [1.62 * star, 0.8, 0.6 * star, 2.3 * star],
    uBall: [state.ball.x, state.ball.z, 0.6 * star],
    uFoam: 0.5 * (1 - star),
    uHeat: 0,
    uShiftA: [0, 0],
    uThermal: 0,
    uZoom: 1,
    uWarmth: 0,
    uHand: [0, 0, 0],
    uTravel: 0,
    uKick: 1,
    uGasLight: 0,
    uFreeze: 1,
    uGrow: 1,
    uWeave: 1,
    uBond: b,
    uSmooth: whole,
    uThreads: 2.4 - 2 * whole,
    uFocus: 9,
    uBlur: 0,
  };
}

export type BridgeState = { link: number; touch: { x: number; z: number; force: number } };
export const createBridgeState = (link: number): BridgeState => ({ link, touch: { x: 0, z: 0, force: 0 } });

/** Expérience 3 : relier deux régions. `link` : intrication entre elles. */
export function bridgeUniforms(
  { time, delta, aspect, pointer, link, azimuth = 0, elevation = 0.3 }: Input & { link: number; azimuth?: number; elevation?: number },
  state: BridgeState
): Uniforms {
  state.link = approach(state.link, link, delta, 3.2);
  const s = state.link;
  const tall = aspect < TALL;
  const pose = cameraUniforms({
    distance: (tall ? 12.5 : 9.4) + 1.6 * (1 - s),
    azimuth: azimuth + time * 0.04,
    elevation,
    fov: 50,
  });
  const half = 1.05 + 1.25 * (1 - s);
  const spot = groundPoint(pose, pointer, [0, 0], aspect, half);
  const touch = state.touch;
  touch.force = approach(touch.force, spot ? 1 : 0, delta, 4);
  if (spot) {
    touch.x = approach(touch.x, spot[0], delta, 7);
    touch.z = approach(touch.z, spot[1], delta, 7);
  }
  return {
    ...pose,
    uBridge: [1.35 * Math.sqrt(Math.max(s, 0)), half, smooth(clamp((0.14 - s) / 0.12)), s],
    uTouch: [touch.x, touch.z, touch.force],
  };
}
