"use client";

import { useCallback, useEffect, useRef } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { SCHWARZSCHILD } from "@/lib/render/schwarzschild";
import { cameraUniforms, turnNearHorizon } from "@/lib/render/camera";
import { pointer, startPointerTracking } from "@/lib/pointer";
import { startTilt, tilt, tiltNeedsPermission } from "@/lib/tilt";

type Pose = { distance: number; azimuth: number; elevation: number; shift: number; fov: number };

// Le défilement de l'accueil devient une approche du trou noir : une pose de caméra par repère
// [section, avancement dans la section], dans l'ordre de KEYFRAMES.
// Au début de la section Horizon, trois temps : l'ombre grossit, le disque enveloppe la caméra,
// puis la caméra se retourne vers l'Univers qui se contracte au-dessus de l'horizon.
// L'épilogue revient à la vue du début.
const ANCHORS: readonly (readonly [string, number])[] = [
  ["hero", 0],
  ["timeline", 0],
  ["timeline", 0.3],
  ["timeline", 0.6],
  ["timeline", 0.85],
  ["singularity", 0],
  ["singularity", 0.07],
  ["singularity", 0.115],
  ["singularity", 0.15],
  ["footer", 0],
];
export const HERO_POSE: Pose = { distance: 30, azimuth: 0, elevation: 0.15, shift: 0.18, fov: 50 };
const KEYFRAMES: Pose[] = [
  HERO_POSE,
  { distance: 24, azimuth: 0.9, elevation: 0.07, shift: 0, fov: 50 },
  { distance: 18, azimuth: 1.7, elevation: -0.24, shift: 0, fov: 50 },
  { distance: 14, azimuth: 2.4, elevation: 0.42, shift: 0, fov: 50 },
  { distance: 10, azimuth: 3.0, elevation: 0.12, shift: 0, fov: 50 },
  { distance: 7, azimuth: 3.4, elevation: 0.1, shift: 0, fov: 52 },
  { distance: 3.3, azimuth: 3.6, elevation: 0.07, shift: 0, fov: 74 },
  { distance: 1.6, azimuth: 3.75, elevation: 0.06, shift: 0, fov: 56 },
  { distance: 1.02, azimuth: 3.85, elevation: 0.06, shift: 0, fov: 50 },
  { distance: 34, azimuth: 4.6, elevation: 0.13, shift: 0.06, fov: 50 },
];

export const HERO_DISK = {
  uDiskNormal: [0, 1, 0.16] as const,
  uDiskInner: 3,
  uDiskOuter: 13,
  uDiskPower: 1.05,
  uDiskKelvin: 5600,
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function measureAnchors(): number[] | null {
  const tops: number[] = [];
  for (const [id, ratio] of ANCHORS) {
    const el = document.getElementById(id);
    if (!el) return null;
    tops.push(el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * ratio);
  }
  return tops;
}

function poseAt(scroll: number, anchors: number[]): Pose {
  if (scroll <= anchors[0]) return KEYFRAMES[0];
  for (let i = 0; i < anchors.length - 1; i++) {
    if (scroll < anchors[i + 1]) {
      const t = (scroll - anchors[i]) / Math.max(anchors[i + 1] - anchors[i], 1);
      const a = KEYFRAMES[i];
      const b = KEYFRAMES[i + 1];
      const s = smooth(t);
      return {
        distance: Math.exp(lerp(Math.log(a.distance), Math.log(b.distance), t)),
        azimuth: lerp(a.azimuth, b.azimuth, s),
        elevation: lerp(a.elevation, b.elevation, s),
        shift: lerp(a.shift, b.shift, s),
        fov: lerp(a.fov, b.fov, s),
      };
    }
  }
  return KEYFRAMES[KEYFRAMES.length - 1];
}

export default function BackdropScene({
  active,
  animate,
  onReady,
  onFail,
}: {
  active: boolean;
  animate: boolean;
  onReady: () => void;
  onFail: () => void;
}) {
  const anchors = useRef<number[] | null>(null);
  const motion = useRef({ px: 0, py: 0, drift: 0, x: 0, y: 0, lens: 0 });

  useEffect(() => {
    startPointerTracking();
    if (!tiltNeedsPermission()) startTilt();
    const remeasure = () => {
      anchors.current = measureAnchors();
    };
    remeasure();
    const observer = new ResizeObserver(remeasure);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  const frame = useCallback(
    ({ delta }: FrameInfo) => {
      const m = motion.current;
      const base = animate && anchors.current ? poseAt(window.scrollY, anchors.current) : KEYFRAMES[0];
      const follow = 1 - Math.pow(0.001, delta);
      const target = tilt.active ? tilt : pointer.active ? pointer : { x: 0, y: 0 };
      m.px = lerp(m.px, animate ? target.x : 0, follow * 0.35);
      m.py = lerp(m.py, animate ? target.y : 0, follow * 0.35);
      if (animate) m.drift += delta * 0.015;
      m.x = lerp(m.x, pointer.x, follow);
      m.y = lerp(m.y, pointer.y, follow);
      m.lens = lerp(m.lens, animate && pointer.active ? 0.15 : 0, follow * 0.3);

      return {
        ...HERO_DISK,
        ...cameraUniforms({
          distance: base.distance,
          azimuth: base.azimuth + m.drift + m.px * (base.distance < 4 ? 0.08 : 0.24),
          elevation: Math.max(-0.9, Math.min(0.9, base.elevation + m.py * 0.11)),
          shift: base.shift,
          fov: base.fov + 45 * turnNearHorizon(base.distance, 2.4, 1.2),
          turn: turnNearHorizon(base.distance, 2.4, 1.2),
        }),
        uMouse: [m.x, m.y],
        uMouseLens: m.lens < 0.004 ? 0 : m.lens,
      };
    },
    [animate]
  );

  return (
    <RayCanvas fragment={SCHWARZSCHILD} active={active} animate={animate} frame={frame} onReady={onReady} onFail={onFail} />
  );
}
