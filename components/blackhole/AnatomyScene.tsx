"use client";

import StageScene, { type SceneProps } from "./StageScene";
import { anatomyUniforms } from "@/lib/anatomyTimeline";
import { KERR } from "@/lib/render/kerr";

export default function AnatomyScene(props: SceneProps) {
  return <StageScene {...props} fragment={KERR} direct={anatomyUniforms} />;
}
