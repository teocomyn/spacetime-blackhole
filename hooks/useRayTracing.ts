"use client";

import { useEffect, useState } from "react";
import { canRayTrace } from "@/lib/render/engine";

/**
 * null tant que la réponse n'est pas connue. Le test attend que la page soit chargée et au repos :
 * le texte et l'image fixe s'affichent d'abord, le rendu en direct prend le relais ensuite.
 */
export function useRayTracing(): boolean | null {
  const [able, setAble] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    let idle = 0;
    const check = () => {
      if (!cancelled) setAble(canRayTrace());
    };
    const schedule = () => {
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(check, { timeout: 1200 });
      else idle = setTimeout(check, 250) as unknown as number;
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, []);

  return able;
}
