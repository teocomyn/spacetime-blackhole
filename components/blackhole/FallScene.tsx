"use client";

import StageScene, { type SceneProps } from "./StageScene";
import { fallUniforms } from "@/lib/fallTimeline";
import { SCHWARZSCHILD } from "@/lib/render/schwarzschild";

export default function FallScene(props: SceneProps) {
  return <StageScene {...props} fragment={SCHWARZSCHILD} direct={fallUniforms} />;
}
