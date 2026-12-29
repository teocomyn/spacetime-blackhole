import { TALL, track } from "@/lib/conflictTimeline";
import { aimAway, cameraUniforms, turnNearHorizon } from "@/lib/render/camera";
import type { Uniforms } from "@/lib/render/engine";
import type { StageInput } from "@/lib/stageInput";

// Mise en scène de la chute. Longueurs en rayons de l'horizon.

/**
 * De 30 à 2 rayons d'horizon, puis une approche finale étirée jusqu'à 1,02 : c'est là que le ciel visible se
 * contracte en un disque lumineux.
 */
export function distanceAt(p: number): number {
  if (p < 0.6) return 30 * Math.pow(2 / 30, p / 0.6);
  return 2 * Math.pow(1.02 / 2, Math.min((p - 0.6) / 0.28, 1));
}

/** Avancement où l'horizon est franchi : l'écran devient noir. */
export const CROSSING = 0.88;

export function fallUniforms({ p, time, aspect, pointer }: StageInput): Uniforms {
  const distance = distanceAt(p);
  const turn = turnNearHorizon(distance, 4, 1.5);
  const tall = aspect < TALL;
  const pose = cameraUniforms({
    distance,
    azimuth: time * 0.04 + (pointer?.x ?? 0) * 0.18,
    elevation: 0.12 + (pointer?.y ?? 0) * 0.08,
    fov: 50 + 45 * turn,
    turn,
  });
  const side = track(p, [[0.1, 0], [0.17, 0.34], [0.25, 0.34], [0.33, 0]]);
  return {
    ...aimAway(pose, tall ? 0 : side, tall ? track(p, [[0.1, -0.05], [0.17, 0.36], [0.25, 0.36], [0.33, 0]]) : track(p, [[0.06, -0.12], [0.15, 0]]), aspect),
    uDiskNormal: [0, 1, 0.16],
    uDiskInner: 3,
    uDiskOuter: 12,
    uDiskPower: 1.05,
    uDiskKelvin: 5600,
    uMouse: [0, 0],
    uMouseLens: 0,
  };
}
