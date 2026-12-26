"use client";

import { useCallback, useRef } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { SCHWARZSCHILD } from "@/lib/render/schwarzschild";
import { cameraUniforms } from "@/lib/render/camera";
import { coast, useOrbit } from "@/hooks/useOrbit";

interface Props {
  /** Curseur de masse de la simulation (0,2 à 1 environ) : l'horizon grandit en proportion. */
  mass: number;
  active: boolean;
  animate: boolean;
  label: string;
  onFps: (fps: number) => void;
  onFail: () => void;
}

/** Mode « trou noir » de la simulation : chaque pixel suit un rayon de lumière dévié. */
export default function MassScene({ mass, active, animate, label, onFps, onFail }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const orbit = useOrbit(ref, { azimuth: 0, elevation: 0.14 });
  const smoothMass = useRef(mass);
  const reported = useRef(0);

  const frame = useCallback(
    ({ delta, time, fps }: FrameInfo) => {
      smoothMass.current += (mass - smoothMass.current) * Math.min(1, delta * 5);
      coast(orbit.current);
      if (time - reported.current > 0.5) {
        reported.current = time;
        onFps(Math.round(fps));
      }
      return {
        uDiskNormal: [0, 1, 0.1],
        uDiskInner: 3,
        uDiskOuter: 10,
        uDiskPower: 1.05,
        uDiskKelvin: 5600,
        uMouseLens: 0,
        ...cameraUniforms({
          distance: 11.5 / Math.max(smoothMass.current, 0.1),
          azimuth: orbit.current.azimuth + time * 0.03,
          elevation: orbit.current.elevation,
          fov: 45,
        }),
      };
    },
    [mass, onFps, orbit]
  );

  return (
    <div ref={ref} tabIndex={0} role="application" aria-label={label} className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-cyan">
      <RayCanvas fragment={SCHWARZSCHILD} active={active} animate={animate} frame={frame} onFail={onFail} version={mass} />
    </div>
  );
}
