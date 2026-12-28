"use client";

import { useCallback, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { conflictUniforms, createConflictState, recordMeasure } from "@/lib/conflictTimeline";
import { pointer, startPointerTracking } from "@/lib/pointer";
import { CONFLICT, conflictPoints, measuredPosition } from "@/lib/render/conflict";

interface Props {
  /** Avancement du défilement dans la section, de 0 à 1 (négatif pendant l'arrivée). */
  progress: MutableRefObject<number>;
  /** Nombre de mesures demandées par le visiteur. */
  measures: number;
  active: boolean;
  onReady: () => void;
  onFail: () => void;
}

export default function ConflictScene({ progress, measures, active, onReady, onFail }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useRef(createConflictState(measures));
  const points = useMemo(() => {
    const light = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    // Graine différente à chaque visite : les mesures sont vraiment tirées au sort.
    const seed = (Math.random() * 2 ** 32) | 0;
    return light ? conflictPoints(24000, 16900, seed) : conflictPoints(52000, 36100, seed);
  }, []);

  useEffect(startPointerTracking, []);

  const frame = useCallback(
    ({ delta, time, width, height }: FrameInfo) => {
      const s = state.current;
      const p = progress.current;
      if (measures > s.measure.count) {
        recordMeasure(s, measures, time, measuredPosition(points, measures - 1));
      }
      // La toile n'occupe pas toujours tout l'écran (arrivée et sortie de la section) : curseur relatif à elle.
      const top = ref.current?.getBoundingClientRect().top ?? 0;
      const y = 1 - ((pointer.clientY - top) / height) * 2;
      const over = pointer.active && Math.abs(y) <= 1;
      return conflictUniforms(
        { p, time, delta, aspect: width / height, pointer: over ? { x: (pointer.clientX / width) * 2 - 1, y } : null },
        s
      );
    },
    [progress, measures, points]
  );

  return (
    <div ref={ref} className="h-full w-full">
      <RayCanvas fragment={CONFLICT} points={points} active={active} animate frame={frame} exposure={1.15} onReady={onReady} onFail={onFail} />
    </div>
  );
}
