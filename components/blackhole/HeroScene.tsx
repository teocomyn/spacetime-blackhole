"use client";

import { useMemo } from "react";
import StageScene, { type SceneProps } from "./StageScene";
import { HEROES } from "@/lib/heroes";
import type { PageKey } from "@/lib/routes";

/** Trou noir d'ouverture d'une page. */
export default function HeroScene({ pageKey, ...props }: SceneProps & { pageKey: PageKey }) {
  const hero = HEROES[pageKey];
  const points = useMemo(() => hero?.points?.(), [hero]);
  if (!hero) return null;
  return <StageScene {...props} fragment={hero.fragment} points={points} exposure={hero.exposure} direct={hero.frame} />;
}
