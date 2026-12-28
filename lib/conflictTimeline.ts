import { cameraUniforms } from "@/lib/render/camera";
import type { Uniforms } from "@/lib/render/engine";

// Mise en scène de la section « Conflit » : tout dépend de p, l'avancement du défilement de 0 à 1.

type Keys = readonly (readonly [number, number])[];

/** Interpolation douce entre des images clés [position, valeur]. */
export function track(p: number, keys: Keys): number {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [end, to] = keys[i];
    if (p < end) {
      const [start, from] = keys[i - 1];
      const t = (p - start) / (end - start);
      return from + (to - from) * t * t * (3 - 2 * t);
    }
  }
  return keys[keys.length - 1][1];
}

/** En dessous de ce rapport largeur / hauteur, les deux mondes sont l'un au-dessus de l'autre. */
export const TALL = 0.85;

/** Repères partagés par le rendu 3D et les textes. */
export const ACTS = {
  intro: [0, 0.1],
  relativity: [0.11, 0.3],
  quantum: [0.36, 0.55],
  faceOff: [0.61, 0.7],
  dive: [0.7, 0.85],
  blast: 0.85,
  infinity: [0.89, 1],
} as const;

export type ConflictState = {
  /** Masse du visiteur sur le tissu. */
  ball: { x: number; z: number; vx: number; vz: number };
  touch: { x: number; z: number; force: number };
  /** Effondrement de l'onde au moment d'une mesure. */
  measure: { count: number; at: number; found: [number, number, number]; /** 0 : onde étalée, 1 : réduite à un point. */ shrink: number };
};

export const createConflictState = (count = 0): ConflictState => ({
  ball: { x: 3.4, z: 2.2, vx: 0, vz: 0 },
  touch: { x: 0, z: 0, force: 0 },
  measure: { count, at: -100, found: [0, 0, 0], shrink: 0 },
});

export type ConflictInput = {
  p: number;
  time: number;
  delta: number;
  aspect: number;
  /** Curseur en coordonnées écran (-1 à 1), ou null s'il est absent. */
  pointer: { x: number; y: number } | null;
};

/** Durée de l'effondrement de l'onde, en secondes. */
const COLLAPSE = 0.35;

/** Nouvelle mesure : repart de l'état en cours, pour que des clics rapprochés ne fassent pas clignoter le nuage. */
export function recordMeasure(state: ConflictState, count: number, time: number, found: [number, number, number]) {
  state.measure = { ...state.measure, count, found, at: time - state.measure.shrink * COLLAPSE };
}

const LEAN = 0.42;

/** Applique au point au repos l'inclinaison et la précession de l'orbitale (mêmes valeurs que dans le shader). */
export function placeInCloud([x, y, z]: readonly [number, number, number], time: number): [number, number, number] {
  const lx = x * Math.cos(LEAN) - y * Math.sin(LEAN);
  const ly = x * Math.sin(LEAN) + y * Math.cos(LEAN);
  const yaw = time * 0.16;
  return [lx * Math.cos(yaw) + z * Math.sin(yaw), ly + 0.25, z * Math.cos(yaw) - lx * Math.sin(yaw)];
}

export function conflictUniforms({ p, time, delta, aspect, pointer }: ConflictInput, state: ConflictState): Uniforms {
  const tall = aspect < TALL;
  const wide = tall ? 1.5 : 1;

  const pose = cameraUniforms({
    distance: wide * track(p, [[-0.15, 15], [0.02, 12.5], [0.14, 8.4], [0.32, 7.4], [0.44, 7.8], [0.56, 7.4], [0.63, 9.6], [0.71, 8.6], [0.79, 7.2], [0.852, 3.4], [0.88, 8.5], [1, 9]]),
    azimuth: track(p, [[-0.15, -0.7], [0.14, -0.2], [0.32, 0.35], [0.56, 0.7], [0.7, 0.95], [0.86, 2.2], [1, 2.5]]) + Math.sin(time * 0.11) * 0.05 + (pointer?.x ?? 0) * 0.05,
    elevation: track(p, [[-0.15, 0.62], [0.02, 0.46], [0.14, 0.34], [0.32, 0.38], [0.38, 0.17], [0.56, 0.19], [0.64, 0.3], [0.72, 0.5], [0.8, 1.12], [0.845, 1.46], [0.88, 0.3], [1, 0.12]]) + (pointer?.y ?? 0) * 0.025,
    fov: 50,
    shift: 0,
  });

  // Faille : hors champ, puis elle balaie l'écran, puis revient au centre et se déchire.
  const seam = track(p, [[0.27, 1.75], [0.37, -1.75], [0.55, -1.75], [0.63, 0], [0.72, 0], [0.81, 2.6]]);
  const rough = track(p, [[0.27, 0.1], [0.37, 0.1], [0.55, 0.1], [0.64, 0.16], [0.7, 0.55], [0.78, 1.5]]);
  const glow = track(p, [[0.265, 0], [0.285, 1], [0.355, 1], [0.375, 0], [0.55, 0], [0.57, 1], [0.7, 1.5], [0.8, 0]]);

  // Place des deux astres dans le cadre : à côté du texte, puis chacun chez soi, puis au centre.
  const ax = tall ? 0 : track(p, [[0, 0], [0.13, 0.34], [0.31, 0.34], [0.36, 0], [0.55, 0], [0.63, -0.5], [0.71, -0.42], [0.8, 0]]);
  const ay = tall ? track(p, [[0, 0.1], [0.13, 0.34], [0.55, 0.34], [0.63, 0.34], [0.71, 0.3], [0.8, 0]]) : track(p, [[0, -0.12], [0.13, 0.06], [0.7, 0.02], [0.8, 0]]);
  const bx = tall ? 0 : track(p, [[0.36, -0.36], [0.54, -0.36], [0.63, 0.5], [0.71, 0.42], [0.8, 0]]);
  const by = tall ? track(p, [[0.36, 0.34], [0.55, 0.34], [0.63, -0.4], [0.71, -0.34], [0.8, 0]]) : 0.02;

  const collapse = track(p, [[0.7, 0], [0.85, 1]]);
  const blast = Math.min(Math.max((p - ACTS.blast) / 0.075, 0), 1);
  const flash = track(p, [[0.8, 0], [0.84, 0.1], [ACTS.blast, 1], [0.862, 0.42], [0.89, 0]]);
  const hidden = track(p, [[0.846, 0], [0.856, 1]]);

  // Le curseur désigne un point du sol : une masse y roule (relativité), une ride s'y forme (quantique).
  const cast = (shiftX: number, shiftY: number, ground: number): [number, number] | null => {
    if (!pointer) return null;
    const nx = (pointer.x - shiftX) * aspect * pose.uTanFov;
    const ny = (pointer.y - shiftY) * pose.uTanFov;
    const d = pose.uCamForward.map((f, i) => f + pose.uCamRight[i] * nx + pose.uCamUp[i] * ny);
    if (d[1] > -0.03) return null;
    const t = Math.min((ground - pose.uCamPos[1]) / d[1], 26);
    return [pose.uCamPos[0] + d[0] * t, pose.uCamPos[2] + d[2] * t];
  };
  const ball = state.ball;
  const goal = p < 0.33 || p > 0.56 ? cast(ax, ay, -0.3) : null;
  const drift: [number, number] = [Math.cos(time * 0.23 + 0.6) * 3.7, Math.sin(time * 0.23 + 0.6) * 3.1];
  let [gx, gz] = goal ?? drift;
  const reach = Math.hypot(gx, gz) || 1;
  const held = Math.min(Math.max(reach, 1.45), 6.5);
  gx *= held / reach;
  gz *= held / reach;
  // Ressort amorti : la masse a de l'inertie, elle suit le curseur sans s'y coller.
  const dt = Math.min(delta, 0.05);
  ball.vx += ((gx - ball.x) * 22 - ball.vx * 7.5) * dt;
  ball.vz += ((gz - ball.z) * 22 - ball.vz * 7.5) * dt;
  ball.x += ball.vx * dt;
  ball.z += ball.vz * dt;

  const touch = state.touch;
  const spot = p > 0.33 && p < 0.72 ? cast(bx, by, -2.25) : null;
  touch.force += ((spot ? 1 : 0) - touch.force) * Math.min(1, dt * 4);
  if (spot) {
    touch.x += (spot[0] - touch.x) * Math.min(1, dt * 7);
    touch.z += (spot[1] - touch.z) * Math.min(1, dt * 7);
  }

  const age = time - state.measure.at;
  const shrink = age < COLLAPSE ? age / COLLAPSE : age < 1.4 ? 1 : Math.max(0, 1 - (age - 1.4) / 1.6);
  state.measure.shrink = shrink;

  const orbit1 = time * 0.62;
  const orbit2 = time * 0.36 + 2;
  return {
    ...pose,
    uStar: [
      1.62 + collapse * collapse * 3.4,
      0.8 - collapse * 0.42,
      0.6 * (1 - track(p, [[0.705, 0], [0.765, 1]])),
      track(p, [[-0.15, 1.5], [0.05, 2.3], [0.7, 2.3], [0.84, 5]]),
    ],
    uBall: [ball.x, ball.z, 0.6 * track(p, [[-0.1, 0], [0.06, 1], [0.7, 1], [0.76, 0]])],
    uPlanets: [Math.cos(orbit1) * 2.35, Math.sin(orbit1) * 2.35, Math.cos(orbit2) * 4.1, Math.sin(orbit2) * 4.1],
    uOrbits: [2.35, orbit1, 4.1, orbit2],
    uFoam: track(p, [[0.64, 0], [0.72, 0.16], [0.84, 0.85]]),
    uHeat: track(p, [[0.68, 0], [0.84, 1]]),
    uSeam: [seam, rough, glow],
    uAxis: tall ? [0.1, -1] : [1, 0.14],
    uShiftA: [ax, ay],
    uShiftB: [bx, by],
    // L'atome saute de 4f à 4d une fois l'acte quantique terminé.
    uState: track(p, [[0.555, 0], [0.62, 1]]),
    uMeasure: [shrink * shrink * (3 - 2 * shrink), state.measure.count, age],
    uFound: placeInCloud(state.measure.found, time),
    uTouch: [touch.x, touch.z, touch.force],
    uQuantum: track(p, [[0.24, 0], [0.3, 1]]),
    uSwirl: track(p, [[0.69, 0], [0.8, 1]]),
    uMerge: track(p, [[0.68, 0], [0.78, 1]]),
    uFlash: flash,
    uShade: 0.86 * track(p, [[0.72, 0], [0.78, 1], [0.842, 1], [ACTS.blast, 0]]),
    uBlast: blast,
    uVoid: hidden,
    uInfinity: track(p, [[0.895, 0], [0.965, 1]]),
  };
}
