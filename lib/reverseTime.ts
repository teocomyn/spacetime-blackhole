import { TALL } from "@/lib/conflictTimeline";
import { aimAway, cameraUniforms } from "@/lib/render/camera";
import type { Uniforms } from "@/lib/render/engine";
import type { StageInput } from "@/lib/stageInput";

// Le même film dans les deux sens : la matière tombe dans un trou noir, ou ressort d'un trou blanc.

export type ReverseState = { clock: number; speed: number };
export const createReverseState = (): ReverseState => ({ clock: 40, speed: 1 });

export function reverseUniforms(goal: number, { time, delta, aspect, pointer }: Omit<StageInput, "p">, state: ReverseState): Uniforms {
  const dt = Math.min(delta, 0.05);
  // Le film ralentit, s'arrête, puis repart dans l'autre sens.
  state.speed += (goal - state.speed) * (1 - Math.exp(-dt * 1.5));
  state.clock += dt * state.speed;
  const white = Math.min(Math.max((0.1 - state.speed) / 0.9, 0), 1);
  const tall = aspect < TALL;
  const pose = cameraUniforms({
    distance: tall ? 9.4 : 6.4,
    azimuth: 0.4 + time * 0.03 + (pointer?.x ?? 0) * 0.3,
    elevation: 0.42 + (pointer?.y ?? 0) * 0.2,
    fov: 50,
  });
  return {
    ...aimAway(pose, tall ? 0 : 0.34, tall ? 0.36 : 0, aspect),
    uShift: [0, 0],
    uRadius: 1,
    uTint: [1 - 0.35 * white, 0.45 + 0.37 * white, 0.16 + 0.84 * white],
    uGlow: 0.5 + 1.6 * white,
    uFill: 1.25 * white,
    uFlash: 0,
    uMode: 1,
    uClock: state.clock,
    uSpeed: state.speed,
    uRate: 1,
    uReach: 5.6,
  };
}
