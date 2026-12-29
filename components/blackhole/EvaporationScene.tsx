"use client";

import { useCallback, useMemo, useRef } from "react";
import StageScene, { isSmallDevice, type SceneProps } from "./StageScene";
import { evaporationUniforms, lifetimeUniforms } from "@/lib/evaporationTimeline";
import { FLOW, flowPoints } from "@/lib/render/flow";
import type { StageInput } from "@/lib/stageInput";

/** `lifetime` : `progress` est la part de vie écoulée du trou noir, et non l'avancement du défilement. */
export default function EvaporationScene({ lifetime = false, ...props }: SceneProps & { lifetime?: boolean }) {
  const state = useRef({ clock: 30 });
  const points = useMemo(() => flowPoints(isSmallDevice() ? 1300 : 2600, false), []);
  const direct = useCallback(
    (input: StageInput) => (lifetime ? lifetimeUniforms(input.p, input, state.current) : evaporationUniforms(input, state.current)),
    [lifetime]
  );
  return <StageScene {...props} fragment={FLOW} points={points} exposure={1.1} direct={direct} />;
}
