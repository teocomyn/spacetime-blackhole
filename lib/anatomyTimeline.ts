import { TALL, track } from "@/lib/conflictTimeline";
import { kerrIsco } from "@/lib/physics";
import { aimAway, cameraUniforms } from "@/lib/render/camera";
import type { Uniforms } from "@/lib/render/engine";
import type { StageInput } from "@/lib/stageInput";

// Mise en scène de « l'anatomie d'un trou noir » : un seul trou noir en rotation, une pièce éclairée à la fois.
// Longueurs en rayons gravitationnels GM/c².

const SPIN = 0.9;
const RAD = Math.PI / 180;

export function anatomyUniforms({ p, time, aspect, pointer }: StageInput): Uniforms {
  const tall = aspect < TALL;
  const pose = cameraUniforms({
    distance:
      (tall ? 1.55 : 1) *
      track(p, [[-0.1, 74], [0.08, 58], [0.18, 40], [0.29, 38], [0.38, 21], [0.48, 20], [0.56, 25], [0.65, 24], [0.74, 84], [0.83, 80], [0.93, 13], [1, 7.5]]),
    azimuth: track(p, [[-0.1, -0.5], [0.3, 0.3], [0.5, 0.8], [0.66, 1.2], [0.84, 2], [1, 2.5]]) + (pointer?.x ?? 0) * 0.14 + Math.sin(time * 0.1) * 0.04,
    elevation: track(p, [[-0.1, 5 * RAD], [0.08, 8 * RAD], [0.19, 24 * RAD], [0.29, 21 * RAD], [0.38, 5 * RAD], [0.48, 4 * RAD], [0.57, 74 * RAD], [0.65, 70 * RAD], [0.75, 15 * RAD], [0.83, 13 * RAD], [0.93, 32 * RAD]]) + (pointer?.y ?? 0) * 0.07,
    fov: 46,
  });
  // Pendant les textes, l'objet laisse la place : à gauche, à droite, et en haut sur un écran étroit.
  const side = track(p, [[0.1, 0], [0.18, 0.36], [0.3, 0.36], [0.37, -0.36], [0.48, -0.36], [0.55, 0.36], [0.66, 0.36], [0.74, -0.34], [0.83, -0.34], [0.9, 0]]);
  const lift = track(p, [[0.08, -0.12], [0.18, 0.4], [0.84, 0.4], [0.91, 0]]);
  const inner = kerrIsco(SPIN);
  return {
    ...aimAway(pose, tall ? 0 : side, tall ? lift : track(p, [[0.06, -0.14], [0.16, 0]]), aspect),
    uSpin: SPIN,
    uDiskInner: inner,
    uDiskOuter: track(p, [[0.3, 24], [0.38, 15], [0.5, 15], [0.57, 11], [0.67, 11], [0.74, 24]]),
    // Le disque s'efface pour laisser voir l'anneau de lumière, puis l'ombre.
    uDiskPower: track(p, [[-0.1, 0.9], [0.18, 1.25], [0.3, 1.25], [0.38, 0.42], [0.49, 0.42], [0.56, 0.2], [0.66, 0.2], [0.74, 1], [0.84, 1], [0.93, 0.35]]),
    uDiskKelvin: 5200,
    uJets: track(p, [[0.66, 0], [0.75, 1.5], [0.83, 1.5], [0.88, 0]]),
    uDoppler: 1,
  };
}
