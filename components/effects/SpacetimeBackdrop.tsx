"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import Still from "@/components/blackhole/Still";
import { useApp } from "@/context/AppContext";
import { useRayTracing } from "@/hooks/useRayTracing";

const BackdropScene = dynamic(() => import("@/components/blackhole/BackdropScene"), { ssr: false });

// Sections dont le fond est transparent : le trou noir n'est rendu que lorsque l'une d'elles est à l'écran.
const SEE_THROUGH = ["hero", "timeline", "unknowns", "bibliography", "glossary", "singularity"];

export default function SpacetimeBackdrop() {
  const { reducedEffects, reducedMotion } = useApp();
  const able = useRayTracing();
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        setActive(visible.size > 0);
      },
      { threshold: 0 }
    );
    for (const id of SEE_THROUGH) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const live = able === true && !reducedEffects && !failed;
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);

  useEffect(() => {
    if (!live) setReady(false);
  }, [live]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 bg-black" aria-hidden="true">
      <Still name="hero" eager className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`} />
      {live && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
          <BackdropScene active={active} animate={!reducedMotion} onReady={onReady} onFail={onFail} />
        </div>
      )}
    </div>
  );
}
