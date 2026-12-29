"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import RayCanvas, { type FrameInfo } from "./RayCanvas";
import { createLabState, labUniforms } from "@/lib/labTimeline";
import { pointerOver, startPointerTracking } from "@/lib/pointer";
import { EMERGENCE, weavePoints } from "@/lib/render/emergence";
import { sceneWeave } from "@/lib/weave";

interface Props {
  /** Part des liens d'intrication encore en place, de 0 à 1. */
  bond: number;
  active: boolean;
  animate: boolean;
  onFail: () => void;
}

/** Laboratoire : un tissu tenu par des liens d'intrication, qui se morcelle quand on les coupe. */
export default function WeaveScene({ bond, active, animate, onFail }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useRef(createLabState(bond));
  const points = useMemo(() => {
    const { weave, perLink } = sceneWeave();
    return weavePoints(weave, perLink);
  }, []);

  useEffect(startPointerTracking, []);

  const frame = useCallback(
    ({ delta, time, width, height }: FrameInfo) => {
      if (!animate) state.current.bond = bond;
      return labUniforms({ time, delta, aspect: width / height, pointer: animate ? pointerOver(ref.current, width, height) : null, bond }, state.current);
    },
    [bond, animate]
  );

  return (
    <div ref={ref} className="h-full w-full">
      <RayCanvas fragment={EMERGENCE} points={points} active={active} animate={animate} frame={frame} exposure={1.15} version={bond} onFail={onFail} />
    </div>
  );
}
