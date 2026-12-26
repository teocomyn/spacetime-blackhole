"use client";

import { useCallback, useEffect, useRef } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { coast, useOrbit } from "@/hooks/useOrbit";
import { holeUniforms, type HoleConfig } from "@/lib/holeConfig";
import { KERR } from "@/lib/render/kerr";

const SMOOTHED = ["mass", "spin", "kelvin", "distance"] as const;
const RAD = Math.PI / 180;

interface Props {
  config: HoleConfig;
  active: boolean;
  animate: boolean;
  label: string;
  onView?: (view: number) => void;
  onAzimuth?: (azimuth: number) => void;
  onReady?: () => void;
  onFail: () => void;
}

/** Trou noir en rotation, réglable : glisser pour tourner autour, les réglages glissent d'une valeur à l'autre. */
export default function KerrScene({ config, active, animate, label, onView, onAzimuth, onReady, onFail }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const current = useRef({ ...config });
  const viewCallback = useRef(onView);
  viewCallback.current = onView;
  const orbit = useOrbit(ref, { azimuth: 0.3, elevation: config.view * RAD }, () => {
    viewCallback.current?.(Math.round(orbit.current.elevation / RAD));
  });
  const target = useRef(config.view * RAD);

  useEffect(() => {
    target.current = config.view * RAD;
  }, [config.view]);

  const frame = useCallback(
    ({ delta, width, height }: FrameInfo) => {
      const c = current.current;
      const ease = animate ? Math.min(1, delta * 6) : 1;
      for (const key of SMOOTHED) c[key] += (config[key] - c[key]) * ease;
      c.disk = config.disk;
      c.jets = config.jets;
      c.doppler = config.doppler;
      const o = orbit.current;
      if (o.dragging) target.current = o.elevation;
      else {
        if (animate) coast(o);
        // Après un geste, la hauteur suit le curseur « angle de vue » ; l'inertie ne joue que sur l'azimut.
        o.ve = 0;
        o.elevation += (target.current - o.elevation) * ease;
      }
      c.view = o.elevation / RAD;
      onAzimuth?.(o.azimuth);
      return holeUniforms(c, o.azimuth, width / height);
    },
    [config, animate, orbit, onAzimuth]
  );

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="application"
      aria-label={label}
      className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-cyan"
    >
      <RayCanvas fragment={KERR} active={active} animate={animate} frame={frame} version={config} onReady={onReady} onFail={onFail} />
    </div>
  );
}
