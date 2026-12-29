"use client";

import { useCallback, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { createEmergenceState, emergenceUniforms } from "@/lib/emergenceTimeline";
import { pointerOver, startPointerTracking } from "@/lib/pointer";
import { EMERGENCE, weavePoints } from "@/lib/render/emergence";
import { sceneWeave } from "@/lib/weave";

interface Props {
  progress: MutableRefObject<number>;
  /** Température de l'air choisie par le visiteur, en °C. */
  celsius: number;
  active: boolean;
  onReady: () => void;
  onFail: () => void;
}

export default function EmergenceScene({ progress, celsius, active, onReady, onFail }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useRef(createEmergenceState());
  const points = useMemo(() => {
    const { weave, perLink } = sceneWeave();
    return weavePoints(weave, perLink);
  }, []);

  useEffect(startPointerTracking, []);

  const frame = useCallback(
    ({ delta, time, width, height }: FrameInfo) =>
      emergenceUniforms(
        { p: progress.current, time, delta, aspect: width / height, pointer: pointerOver(ref.current, width, height), celsius },
        state.current
      ),
    [progress, celsius]
  );

  return (
    <div ref={ref} className="h-full w-full">
      <RayCanvas fragment={EMERGENCE} points={points} active={active} animate frame={frame} exposure={1.15} onReady={onReady} onFail={onFail} />
    </div>
  );
}
