"use client";

import { useCallback, useRef } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { coast, useOrbit } from "@/hooks/useOrbit";
import { cameraUniforms, type Vec3 } from "@/lib/render/camera";
import { WORMHOLE } from "@/lib/render/wormhole";

interface Props {
  /** Position le long du trou de ver, en rayons de la gorge : positive de notre côté, négative de l'autre. */
  position: number;
  lookBack: boolean;
  active: boolean;
  animate: boolean;
  label: string;
  onFail: () => void;
}

export default function WormholeScene({ position, lookBack, active, animate, label, onFail }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const orbit = useOrbit(ref, { azimuth: 0.3, elevation: 0.1 });
  const smooth = useRef({ l: position, turn: 0 });

  const frame = useCallback(
    ({ delta, width, height }: FrameInfo) => {
      const s = smooth.current;
      s.l += (position - s.l) * (animate ? Math.min(1, delta * 4) : 1);
      s.turn += ((lookBack ? 1 : 0) - s.turn) * (animate ? Math.min(1, delta * 4) : 1);
      if (animate) coast(orbit.current);
      const base = cameraUniforms({
        distance: 1,
        azimuth: orbit.current.azimuth,
        elevation: orbit.current.elevation,
        fov: 62,
      });
      // De l'autre côté de la gorge, avancer signifie s'éloigner du centre : la direction locale s'inverse,
      // mais ni la droite ni le haut, sinon l'image se retournerait au passage.
      const sign = s.l >= 0 ? 1 : -1;
      const angle = Math.PI * s.turn;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const ahead = base.uCamForward.map((v) => v * sign) as Vec3;
      return {
        ...base,
        uCamForward: ahead.map((v, i) => v * cos + base.uCamRight[i] * sin) as Vec3,
        uCamRight: base.uCamRight.map((v, i) => v * cos - ahead[i] * sin) as Vec3,
        uTanFov: base.uTanFov * Math.max(1, 1.2 / (width / height)),
        uThroat: 1,
        uCamL: Math.abs(s.l) < 1e-3 ? 1e-3 : s.l,
      };
    },
    [position, lookBack, animate, orbit]
  );

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="application"
      aria-label={label}
      className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-cyan"
    >
      <RayCanvas fragment={WORMHOLE} active={active} animate={animate} frame={frame} exposure={1.25} version={`${position}-${lookBack}`} onFail={onFail} />
    </div>
  );
}
