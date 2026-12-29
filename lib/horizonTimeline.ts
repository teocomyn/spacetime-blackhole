import { TALL, track, type ConflictInput } from "@/lib/conflictTimeline";
import { cameraUniforms } from "@/lib/render/camera";
import type { Uniforms } from "@/lib/render/engine";

// Mise en scène de la section « Horizon », en fonction de l'avancement p du défilement (0 à 1).

/** Aire de Planck, en m² (CODATA 2022 : longueur de Planck 1,616255 × 10⁻³⁵ m). */
const PLANCK_AREA = 1.616255e-35 ** 2;

/** Agrandissement minimal de l'horizon, en m², quand il avale `bits` bits : S = A/4 et un bit vaut ln 2. */
export function horizonGrowth(bits: number): number {
  return 4 * Math.LN2 * PLANCK_AREA * bits;
}

export type HorizonState = {
  /** Instant du lancer, ou null tant que le mot flotte. */
  thrownAt: number | null;
  /** Largeur du mot rapportée à sa hauteur. */
  width: number;
  /** Croissance visible de l'horizon, très exagérée. */
  growth: number;
  word: number;
};

export const createHorizonState = (): HorizonState => ({ thrownAt: null, width: 1, growth: 0, word: 0 });

/** Durée entre le lancer et l'arrivée des premières lettres, en secondes. */
export const FALL_SECONDS = 2.5;

export function horizonUniforms({ p, time, delta, aspect, pointer }: ConflictInput, state: HorizonState): Uniforms {
  const tall = aspect < TALL;
  const dt = Math.min(delta, 0.05);
  const drop = state.thrownAt === null ? -1 : time - state.thrownAt;
  const throwing = track(p, [[0.5, 0], [0.56, 1], [0.79, 1], [0.83, 0]]);
  const landed = drop > FALL_SECONDS ? 1 : 0;
  state.growth += (landed * throwing - state.growth) * Math.min(1, dt * 1.6);
  state.word += ((drop >= 0 ? 1 : throwing) - state.word) * Math.min(1, dt * 5);
  const leak = track(p, [[0.82, 0], [1, 1]]);
  const radius = (1 + 0.07 * state.growth) * (1 - 0.16 * leak);

  const pose = cameraUniforms({
    distance: (tall ? track(p, [[0.47, 1.55], [0.55, 2.2], [0.79, 2.2], [0.86, 1.55]]) : 1) * track(p, [[0.12, 3.1], [0.3, 3.7], [0.5, 4.1], [0.8, 4.3], [1, 5.2]]),
    azimuth: track(p, [[0.12, 0.4], [1, 1.5]]) + (pointer?.x ?? 0) * 0.12,
    elevation: track(p, [[0.12, 0.05], [0.4, 0.22], [1, 0.12]]) + (pointer?.y ?? 0) * 0.06,
    fov: 50,
  });
  const x = tall ? 0 : track(p, [[0.2, 0], [0.3, 0.38], [0.47, 0.38], [0.56, -0.36], [0.79, -0.36], [0.86, 0]]);
  const y = tall ? track(p, [[0.2, 0], [0.3, 0.38], [0.47, 0.38], [0.55, 0.41], [0.79, 0.41], [0.86, -0.2]]) : track(p, [[0.2, 0], [0.47, 0.02], [0.56, -0.16], [0.79, -0.16], [0.86, -0.3]]);

  // Le mot tient toujours dans la place disponible, au-dessus de l'horizon.
  const size = Math.min(0.62, (tall ? 2.5 : 2.7) / state.width);
  const top = pose.uCamUp.map((v) => v * (radius + 0.42));
  // Point de chute : face à la caméra, un peu au-dessus du centre.
  const hit = pose.uCamForward.map((f, i) => -f * 0.86 + pose.uCamUp[i] * 0.5);
  return {
    ...pose,
    uShift: [x, y],
    uRadius: radius,
    uRipple: [...hit.map((v) => v / Math.hypot(...hit)), drop < 0 ? -1 : drop - FALL_SECONDS],
    uGlow: track(p, [[0.14, 0], [0.24, 1]]),
    uCover: track(p, [[0.17, 0], [0.34, 1.02]]),
    uDrop: drop,
    uWord: state.word,
    uPlace: [...top, size],
    uLeak: leak,
  };
}
