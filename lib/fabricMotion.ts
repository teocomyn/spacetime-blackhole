import type { cameraUniforms } from "@/lib/render/camera";

// Mouvements communs à toutes les scènes du tissu de l'espace-temps : masse du visiteur et planètes.

type Pose = ReturnType<typeof cameraUniforms>;
export type ScreenPoint = { x: number; y: number };
export type Ball = { x: number; z: number; vx: number; vz: number };

export const createBall = (): Ball => ({ x: 3.4, z: 2.2, vx: 0, vz: 0 });

/** Point du plan horizontal désigné par le curseur, ou null s'il vise le ciel. */
export function groundPoint(pose: Pose, pointer: ScreenPoint | null, shift: readonly [number, number], aspect: number, ground: number): [number, number] | null {
  if (!pointer) return null;
  const nx = (pointer.x - shift[0]) * aspect * pose.uTanFov;
  const ny = (pointer.y - shift[1]) * pose.uTanFov;
  const d = pose.uCamForward.map((f, i) => f + pose.uCamRight[i] * nx + pose.uCamUp[i] * ny);
  if (d[1] > -0.03) return null;
  const t = Math.min((ground - pose.uCamPos[1]) / d[1], 26);
  return [pose.uCamPos[0] + d[0] * t, pose.uCamPos[2] + d[2] * t];
}

/** Fait rouler la masse vers son but, ou sur une lente orbite sans curseur. Ressort amorti : elle a de l'inertie. */
export function rollBall(ball: Ball, goal: [number, number] | null, time: number, delta: number) {
  let [gx, gz] = goal ?? [Math.cos(time * 0.23 + 0.6) * 3.7, Math.sin(time * 0.23 + 0.6) * 3.1];
  const reach = Math.hypot(gx, gz) || 1;
  const held = Math.min(Math.max(reach, 1.45), 6.5) / reach;
  gx *= held;
  gz *= held;
  const dt = Math.min(delta, 0.05);
  ball.vx += ((gx - ball.x) * 22 - ball.vx * 7.5) * dt;
  ball.vz += ((gz - ball.z) * 22 - ball.vz * 7.5) * dt;
  ball.x += ball.vx * dt;
  ball.z += ball.vz * dt;
}

export function orbits(time: number) {
  const a = time * 0.62;
  const b = time * 0.36 + 2;
  return {
    uPlanets: [Math.cos(a) * 2.35, Math.sin(a) * 2.35, Math.cos(b) * 4.1, Math.sin(b) * 4.1],
    uOrbits: [2.35, a, 4.1, b],
  };
}
