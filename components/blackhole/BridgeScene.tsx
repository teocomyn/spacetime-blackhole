"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { coast, useOrbit } from "@/hooks/useOrbit";
import { bridgeUniforms, createBridgeState } from "@/lib/labTimeline";
import { pointerOver, startPointerTracking } from "@/lib/pointer";
import { BRIDGE, bridgePoints } from "@/lib/render/bridge";

interface Props {
  /** Intrication entre les deux régions, de 0 à 1. */
  link: number;
  active: boolean;
  animate: boolean;
  label: string;
  onFail: () => void;
}

/** Laboratoire : deux régions de l'espace reliées par un pont d'Einstein-Rosen. */
export default function BridgeScene({ link, active, animate, label, onFail }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const orbit = useOrbit(ref, { azimuth: 0.4, elevation: 0.3 });
  const state = useRef(createBridgeState(link));
  const points = useMemo(() => bridgePoints(window.matchMedia("(max-width: 768px), (pointer: coarse)").matches ? 0.6 : 1), []);

  useEffect(startPointerTracking, []);

  const frame = useCallback(
    ({ delta, time, width, height }: FrameInfo) => {
      if (animate) coast(orbit.current);
      else state.current.link = link;
      return bridgeUniforms(
        {
          time,
          delta,
          aspect: width / height,
          pointer: animate ? pointerOver(ref.current, width, height) : null,
          link,
          azimuth: orbit.current.azimuth,
          elevation: orbit.current.elevation,
        },
        state.current
      );
    },
    [link, animate, orbit]
  );

  return (
    <div ref={ref} tabIndex={0} role="application" aria-label={label} className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-cyan">
      <RayCanvas fragment={BRIDGE} points={points} active={active} animate={animate} frame={frame} exposure={1.15} version={link} onFail={onFail} />
    </div>
  );
}
