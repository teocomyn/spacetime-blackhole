import { TALL } from "@/lib/conflictTimeline";
import { kerrIsco } from "@/lib/physics";
import { BINARY } from "@/lib/render/binary";
import { aimAway, cameraUniforms } from "@/lib/render/camera";
import type { PointsLayer, Uniforms } from "@/lib/render/engine";
import { FLOW, flowPoints } from "@/lib/render/flow";
import { KERR } from "@/lib/render/kerr";
import { SCHWARZSCHILD } from "@/lib/render/schwarzschild";
import { WORMHOLE } from "@/lib/render/wormhole";
import type { PageKey } from "@/lib/routes";
import type { StageInput } from "@/lib/stageInput";

// Ouverture des pages : un trou noir différent pour chaque sujet. p va de 0 (haut de page) à 1 (ouverture sortie
// de l'écran) : la caméra avance pendant que l'on descend.

type Hero = { fragment: string; points?: () => PointsLayer; exposure?: number; frame: (input: StageInput) => Uniforms };

/** Place du sujet : en haut à droite du titre, ou au-dessus sur un écran étroit. */
function view({ time, aspect, pointer }: StageInput, pose: { distance: number; elevation: number; fov?: number; drift?: number; azimuth?: number }, x = 0.3, y = 0.16) {
  const tall = aspect < TALL;
  return aimAway(
    cameraUniforms({
      distance: pose.distance * (tall ? 1.5 : 1),
      azimuth: (pose.azimuth ?? 0) + time * (pose.drift ?? 0.02) + (pointer?.x ?? 0) * 0.2,
      elevation: pose.elevation + (pointer?.y ?? 0) * 0.09,
      fov: pose.fov ?? 46,
    }),
    tall ? 0 : x,
    tall ? 0.36 : y,
    aspect
  );
}

const kerr = (options: { spin: number; distance: number; degrees: number; kelvin: number; jets?: number; doppler?: number }): Hero => ({
  fragment: KERR,
  frame: (input) => ({
    uSpin: options.spin,
    uDiskInner: kerrIsco(options.spin),
    uDiskOuter: 24,
    uDiskPower: 1.05,
    uDiskKelvin: options.kelvin,
    uJets: options.jets ?? 0,
    uDoppler: options.doppler ?? 1,
    ...view(input, { distance: options.distance * (1 - 0.4 * input.p), elevation: (options.degrees * Math.PI) / 180 }),
  }),
});

const still = (options: { distance: number; elevation: number; outer: number; power?: number; tilt?: number; fov?: number; zoom?: number }): Hero => ({
  fragment: SCHWARZSCHILD,
  frame: (input) => ({
    uDiskNormal: [0, 1, options.tilt ?? 0.16],
    uDiskInner: 3,
    uDiskOuter: options.outer,
    uDiskPower: options.power ?? 1.05,
    uDiskKelvin: 5600,
    uMouse: [0, 0],
    uMouseLens: 0,
    ...view(input, { distance: options.distance * (1 - (options.zoom ?? 0.35) * input.p), elevation: options.elevation, fov: options.fov }),
  }),
});

export const HEROES: Partial<Record<PageKey, Hero>> = {
  blackHoles: kerr({ spin: 0.9, distance: 50, degrees: 9, kelvin: 5200 }),
  fallingIn: still({ distance: 19, elevation: 0.05, outer: 11, power: 0.9, zoom: 0.62 }),
  hawking: {
    fragment: FLOW,
    points: () => flowPoints(1600, false),
    exposure: 1.1,
    frame: (input) => ({
      ...view(input, { distance: 5.6, elevation: 0.12 }, 0.44, 0.14),
      uShift: [0, 0],
      uRadius: 1 - 0.35 * input.p,
      uTint: [1, 0.34 + 0.3 * input.p, 0.12 + 0.3 * input.p],
      uGlow: 0.8 + 1.4 * input.p,
      uFill: 0,
      uFlash: 0,
      uMode: 0,
      uClock: 30 + input.time * 0.7,
      uSpeed: 1,
      uRate: 0.4 + 0.5 * input.p,
      uReach: 3.4,
    }),
  },
  paradox: still({ distance: 17, elevation: 0.42, outer: 5, tilt: 0.3, power: 1.3 }),
  webb: kerr({ spin: 0.95, distance: 78, degrees: 16, kelvin: 7200, jets: 1.3 }),
  interstellar: kerr({ spin: 0.6, distance: 46, degrees: 5, kelvin: 4500, doppler: 0 }),
  waves: {
    fragment: BINARY,
    frame: (input) => {
      const orbital = -input.time * 0.6;
      const gap = 2.7 - 1.1 * input.p;
      return {
        uHole1: [gap * 0.86 * Math.cos(orbital), 0, gap * 0.86 * Math.sin(orbital)],
        uHole2: [-gap * 1.1 * Math.cos(orbital), 0, -gap * 1.1 * Math.sin(orbital)],
        uR1: 0.58,
        uR2: 0.47,
        uWave: 0.55 + 0.5 * input.p,
        uWavePhase: -2 * orbital,
        ...view(input, { distance: 19, elevation: 0.42, fov: 42 }),
      };
    },
  },
  whiteHoles: {
    fragment: WORMHOLE,
    exposure: 1.25,
    frame: (input) => ({
      uThroat: 1,
      uCamL: 4.4 * (1 - 0.6 * input.p),
      ...view(input, { distance: 1, elevation: 0.12, fov: 62, azimuth: 0.3 }, 0.28, 0.12),
    }),
  },
};
