"use client";

import { useCallback, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { createHorizonState, horizonUniforms } from "@/lib/horizonTimeline";
import { pointerOver, startPointerTracking } from "@/lib/pointer";
import { HORIZON, horizonPoints, writeWord } from "@/lib/render/horizon";

interface Props {
  progress: MutableRefObject<number>;
  /** Mot qui flotte au-dessus de l'horizon. */
  word: string;
  /** Vrai dès que le visiteur a lâché le mot. */
  thrown: boolean;
  active: boolean;
  onReady: () => void;
  onFail: () => void;
}

export default function HorizonScene({ progress, word, thrown, active, onReady, onFail }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useRef(createHorizonState());
  const points = useMemo(
    () => (window.matchMedia("(max-width: 768px), (pointer: coarse)").matches ? horizonPoints(15000, 4200) : horizonPoints(26000, 7000)),
    []
  );

  useEffect(startPointerTracking, []);
  useEffect(() => {
    state.current.width = writeWord(points, word, getComputedStyle(document.body).fontFamily);
  }, [points, word]);

  const frame = useCallback(
    ({ delta, time, width, height }: FrameInfo) => {
      const s = state.current;
      if (!thrown) s.thrownAt = null;
      else if (s.thrownAt === null) s.thrownAt = time;
      return horizonUniforms({ p: progress.current, time, delta, aspect: width / height, pointer: pointerOver(ref.current, width, height) }, s);
    },
    [progress, thrown]
  );

  return (
    <div ref={ref} className="h-full w-full">
      <RayCanvas fragment={HORIZON} points={points} active={active} animate frame={frame} exposure={1.1} onReady={onReady} onFail={onFail} />
    </div>
  );
}
