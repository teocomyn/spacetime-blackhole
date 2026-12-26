"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import MediaBadge from "@/components/topic/MediaBadge";
import StillNotice from "@/components/blackhole/StillNotice";
import { useApp } from "@/context/AppContext";
import { useIntersectionActive } from "@/hooks/useIntersectionActive";
import { useRayTracing } from "@/hooks/useRayTracing";
import { formatNumber } from "@/lib/physics";

const WormholeScene = dynamic(() => import("@/components/blackhole/WormholeScene"), { ssr: false });

const START = 5;
const END = -5;
const TRAVEL_SECONDS = 9;

const TEXT = {
  fr: {
    title: "Traverser un trou de ver",
    scene: "Trou de ver : une boule qui montre un autre ciel ; glissez pour tourner autour",
    slider: "Position",
    here: (v: string) => `${v} rayons de gorge avant l'entrée`,
    throat: "dans la gorge",
    there: (v: string) => `${v} rayons de gorge après la sortie`,
    go: "Traverser",
    back: "Revenir",
    look: "Regarder derrière",
    note: "Rendu calculé pour le trou de ver d'Ellis, le plus simple des trous de ver traversables : une solution mathématique, pas un objet observé. Le ciel de l'autre côté est imaginaire.",
  },
  en: {
    title: "Crossing a wormhole",
    scene: "Wormhole: a ball showing another sky; drag to orbit around it",
    slider: "Position",
    here: (v: string) => `${v} throat radii before the entrance`,
    throat: "inside the throat",
    there: (v: string) => `${v} throat radii past the exit`,
    go: "Cross it",
    back: "Come back",
    look: "Look behind",
    note: "Rendered for the Ellis wormhole, the simplest traversable wormhole: a mathematical solution, not an observed object. The sky on the other side is imaginary.",
  },
} as const;

export default function WormholeTravel() {
  const { locale, reducedMotion } = useApp();
  const t = TEXT[locale];
  const [position, setPosition] = useState(START);
  const [lookBack, setLookBack] = useState(false);
  const [failed, setFailed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useIntersectionActive(stage, 0);
  const able = useRayTracing();
  const live = able !== false && !failed;
  const travel = useRef(0);

  useEffect(() => () => cancelAnimationFrame(travel.current), []);

  const go = (to: number) => {
    cancelAnimationFrame(travel.current);
    if (reducedMotion) {
      setPosition(to);
      return;
    }
    const from = position;
    const start = performance.now();
    const seconds = Math.max(1, (TRAVEL_SECONDS * Math.abs(to - from)) / (START - END));
    const step = (now: number) => {
      const x = Math.min((now - start) / 1000 / seconds, 1);
      setPosition(from + (to - from) * x * x * (3 - 2 * x));
      if (x < 1) travel.current = requestAnimationFrame(step);
    };
    travel.current = requestAnimationFrame(step);
  };

  const distance = formatNumber(Math.abs(position), locale, 2);
  const where = Math.abs(position) < 0.35 ? t.throat : position > 0 ? t.here(distance) : t.there(distance);
  const button =
    "min-h-[44px] rounded-full px-5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan";

  return (
    <figure className="not-prose relative left-1/2 my-12 w-[min(94vw,1000px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/10 bg-bg-secondary/60">
      <div ref={stage} className="relative aspect-[4/5] bg-black sm:aspect-[16/9]">
        {live ? (
          able && (
            <WormholeScene position={position} lookBack={lookBack} active={inView} animate={!reducedMotion} label={t.scene} onFail={() => setFailed(true)} />
          )
        ) : (
          <StillNotice name="whiteHoles" />
        )}
        <MediaBadge kind={live ? "computed" : "rendered"} locale={locale} className="pointer-events-none absolute bottom-3 left-3" />
      </div>
      <figcaption className="p-5 sm:p-6">
        <p className="font-sans text-lg font-light text-white">{t.title}</p>
        {live && (
          <>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => go(position > 0 ? END : START)} className={`${button} bg-white font-semibold text-black hover:opacity-90`}>
                {position > 0 ? t.go : t.back}
              </button>
              <button
                type="button"
                aria-pressed={lookBack}
                onClick={() => setLookBack((v) => !v)}
                className={`${button} border ${lookBack ? "border-accent-cyan/50 bg-accent-cyan/10 text-accent-cyan" : "border-white/15 text-text-secondary hover:text-white"}`}
              >
                {t.look}
              </button>
            </div>
            <label className="mt-5 block text-sm text-text-secondary">
              <span className="flex justify-between gap-4">
                <span className="text-white">{t.slider}</span>
                <span className="text-right text-xs tabular-nums">{where}</span>
              </span>
              <input
                type="range"
                min={0}
                max={START - END}
                step={0.05}
                value={START - position}
                aria-valuetext={where}
                onChange={(e) => {
                  cancelAnimationFrame(travel.current);
                  setPosition(START - Number(e.target.value));
                }}
                className="mt-1 h-8 w-full cursor-pointer accent-accent-cyan"
              />
            </label>
          </>
        )}
        <p className="mt-4 text-xs leading-relaxed text-text-muted">{t.note}</p>
      </figcaption>
    </figure>
  );
}
