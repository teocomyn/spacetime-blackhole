export type Vec3 = [number, number, number];

export type CameraPose = {
  /** Distance au centre, dans l'unité du rendu. */
  distance: number;
  azimuth: number;
  elevation: number;
  fov?: number;
  /** Décalage vertical du cadrage, en fraction de la hauteur : le trou noir descend à l'écran. */
  shift?: number;
  /** 0 : regard vers le trou noir, 1 : regard vers l'extérieur. */
  turn?: number;
};

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Uniformes de caméra (axe y vers le haut) pour une caméra en orbite autour du centre. */
export function cameraUniforms({ distance, azimuth, elevation, fov = 50, shift = 0, turn = 0 }: CameraPose) {
  const ce = Math.cos(elevation);
  const se = Math.sin(elevation);
  const n: Vec3 = [Math.sin(azimuth) * ce, se, Math.cos(azimuth) * ce];
  const u: Vec3 = [-Math.sin(azimuth) * se, ce, -Math.cos(azimuth) * se];
  const theta = Math.PI * turn;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const forward = n.map((v, i) => -c * v + s * u[i]) as Vec3;
  const up = n.map((v, i) => s * v + c * u[i]) as Vec3;
  return {
    uCamPos: n.map((v) => v * distance) as Vec3,
    uCamForward: forward,
    uCamUp: up,
    uCamRight: cross(forward, up),
    uTanFov: Math.tan((fov * Math.PI) / 360),
    uViewShift: shift,
  };
}

/**
 * Près de l'horizon, l'ombre couvre presque tout le ciel : la caméra se retourne vers l'extérieur et
 * élargit son champ pour montrer l'Univers qui se contracte en un disque lumineux.
 */
export function turnNearHorizon(distance: number, start: number, end: number) {
  const x = Math.min(Math.max((start - distance) / (start - end), 0), 1);
  return x * x * (3 - 2 * x);
}
