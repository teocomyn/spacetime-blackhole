"use client";

import { useCallback, useMemo, useRef } from "react";
import StageScene, { isSmallDevice, type SceneProps } from "./StageScene";
import { FLOW, flowPoints } from "@/lib/render/flow";
import { createReverseState, reverseUniforms } from "@/lib/reverseTime";
import type { StageInput } from "@/lib/stageInput";

/** `progress` vaut 1 quand le temps s'écoule normalement, -1 quand le film passe à l'envers. */
export default function ReverseScene(props: SceneProps) {
  const state = useRef(createReverseState());
  const points = useMemo(() => flowPoints(isSmallDevice() ? 1900 : 3600, true), []);
  const direct = useCallback((input: StageInput) => reverseUniforms(input.p, input, state.current), []);
  return <StageScene {...props} fragment={FLOW} points={points} exposure={1.1} direct={direct} />;
}
