"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import { useApp } from "@/context/AppContext";
import { useIntersectionActive } from "@/hooks/useIntersectionActive";
import { useRayTracing } from "@/hooks/useRayTracing";

/**
 * État commun à toutes les scènes 3D : `moving` dit si l'on peut mettre en scène (sinon, version fixe),
 * `live` si la scène doit être montée, `visible` si elle doit être calculée.
 */
export function useLiveScene(ref: RefObject<HTMLElement>) {
  const { reducedMotion, reducedEffects } = useApp();
  const able = useRayTracing();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const near = useIntersectionActive(ref, 0, "120% 0px");
  const visible = useIntersectionActive(ref, 0);

  const moving = !reducedMotion && !reducedEffects && able !== false;
  const live = moving && able === true && near && !failed;
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);
  useEffect(() => {
    if (!live) setReady(false);
  }, [live]);

  return { moving, live, near, visible, failed, ready, onReady, onFail };
}
