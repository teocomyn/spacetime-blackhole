"use client";

import { useCallback, useRef } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { coast, useOrbit } from "@/hooks/useOrbit";
import { DURATION, binaryAt, phaseAt, signalAt } from "@/lib/chirp";
import { BINARY } from "@/lib/render/binary";
import { cameraUniforms } from "@/lib/render/camera";

const HOLD = 1.6;
const FADE = 0.45;

interface Props {
  active: boolean;
  animate: boolean;
  label: string;
  /** Temps du signal en secondes pendant l'écoute, null sinon. */
  clock: () => number | null;
  onFail: () => void;
}

/** Deux trous noirs qui spiralent et fusionnent, sur la même horloge que le son. */
export default function MergerScene({ active, animate, label, clock, onFail }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const orbit = useOrbit(ref, { azimuth: 0.4, elevation: 0.42 });
  const state = useRef({ idle: 0, base: 0, playing: false, after: Infinity });

  const frame = useCallback(
    ({ delta, width, height }: FrameInfo) => {
      const s = state.current;
      const t = clock();
      let signal = 0;
      if (t !== null) {
        if (!s.playing) {
          s.playing = true;
          s.base = s.idle;
        }
        s.after = 0;
        signal = t;
      } else {
        if (s.playing) s.playing = false;
        s.after += delta;
        // Après la fusion : le trou noir final reste à l'écran, puis la scène revient au départ en fondu.
        if (s.after < HOLD + FADE) signal = DURATION;
        else if (animate) s.idle += delta * 0.55;
      }
      const showing = t !== null || s.after < HOLD + FADE;
      const orbital = showing ? s.base + phaseAt(signal) / 2 : s.idle;
      const pair = binaryAt(showing ? signal : 0);
      const cos = Math.cos(-orbital);
      const sin = Math.sin(-orbital);

      const fade = t !== null ? 1 : s.after < HOLD ? 1 : s.after < HOLD + FADE ? 1 - (s.after - HOLD) / FADE : Math.min(1, (s.after - HOLD - FADE) / FADE);
      if (stage.current) stage.current.style.opacity = s.after === Infinity ? "1" : fade.toFixed(3);

      coast(orbit.current);
      const widen = Math.max(1, 1.5 / (width / height));
      return {
        uHole1: [pair.d1 * cos, 0, pair.d1 * sin],
        uHole2: [-pair.d2 * cos, 0, -pair.d2 * sin],
        uR1: pair.r1,
        uR2: pair.r2 < 0.01 ? 0 : pair.r2,
        uWave: showing ? signalAt(signal).a * 1.3 : 0.4,
        uWavePhase: 2 * orbital,
        ...cameraUniforms({
          distance: 19,
          azimuth: orbit.current.azimuth,
          elevation: orbit.current.elevation,
          fov: (360 / Math.PI) * Math.atan(Math.tan((40 * Math.PI) / 360) * widen),
        }),
      };
    },
    [animate, clock, orbit]
  );

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="application"
      aria-label={label}
      className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-cyan"
    >
      <div ref={stage} className="h-full w-full">
        <RayCanvas fragment={BINARY} active={active} animate frame={frame} onFail={onFail} />
      </div>
    </div>
  );
}
