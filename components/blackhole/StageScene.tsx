"use client";

import { useCallback, useEffect, useRef, type MutableRefObject } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { pointerOver, startPointerTracking } from "@/lib/pointer";
import type { PointsLayer, Uniforms } from "@/lib/render/engine";
import type { StageInput } from "@/lib/stageInput";

/** Ce que `Sequence` et les ouvertures de page transmettent à leur scène. */
export interface SceneProps {
  progress: MutableRefObject<number>;
  active: boolean;
  onReady: () => void;
  onFail: () => void;
}

interface Props extends SceneProps {
  fragment: string;
  points?: PointsLayer;
  exposure?: number;
  /** Garder la même référence d'un rendu à l'autre. */
  direct: (input: StageInput) => Uniforms;
}

/** Scène dirigée par une fonction de mise en scène : avancement, temps, format et curseur en entrée, uniformes en sortie. */
export default function StageScene({ progress, direct, ...canvas }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(startPointerTracking, []);
  // Le curseur est suivi en douceur, et revient au centre quand il quitte la scène.
  const eased = useRef({ x: 0, y: 0 });

  const frame = useCallback(
    ({ time, delta, width, height }: FrameInfo) => {
      const at = pointerOver(ref.current, width, height) ?? { x: 0, y: 0 };
      const follow = 1 - Math.exp(-delta * 3);
      eased.current.x += (at.x - eased.current.x) * follow;
      eased.current.y += (at.y - eased.current.y) * follow;
      return direct({ p: progress.current, time, delta, aspect: width / height, pointer: eased.current });
    },
    [direct, progress]
  );

  return (
    <div ref={ref} className="h-full w-full">
      <RayCanvas {...canvas} animate frame={frame} />
    </div>
  );
}

/** Moins de particules sur un téléphone. */
export const isSmallDevice = () => window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
