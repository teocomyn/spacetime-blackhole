"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import MediaBadge from "@/components/topic/MediaBadge";
import StillNotice from "@/components/blackhole/StillNotice";
import { useApp } from "@/context/AppContext";
import { useIntersectionActive } from "@/hooks/useIntersectionActive";
import { useRayTracing } from "@/hooks/useRayTracing";
import Range from "@/components/ui/Range";
import { formatNumber } from "@/lib/physics";

const WormholeScene = dynamic(() => import("@/components/blackhole/WormholeScene"), { ssr: false });

const START = 5;
const END = -5;
const TRAVEL_SECONDS = 9;

const TEXT = {
  fr: {
    title: "Traversez-le.",
    scene: "Trou de ver : une boule qui montre un autre ciel ; glissez pour tourner autour",
    slider: "Position",
    here: (v: string) => `${v} rayons de gorge avant l'entrée`,
    throat: "dans la gorge",
    there: (v: string) => `${v} rayons de gorge après la sortie`,
    go: "Traverser",
    back: "Revenir",
    look: "Regarder derrière",
    note: "Rendu calculé pour le trou de ver d'Ellis, le plus simple des trous de ver traversables : une solution mathématique, pas un objet observé. Le ciel de l'autre côté est imaginaire.",
  },
  en: {
    title: "Go through it.",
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
    "pointer-events-auto min-h-[48px] rounded-full px-6 text-sm font-semibold transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan active:scale-95";

  return (
    <figure className="not-prose relative left-1/2 my-16 w-screen -translate-x-1/2 bg-black">
      <div ref={stage} className="relative h-[min(92vh,60rem)] min-h-[36rem]">
        {live ? (
          able && (
            <WormholeScene position={position} lookBack={lookBack} active={inView} animate={!reducedMotion} label={t.scene} onFail={() => setFailed(true)} />
          )
        ) : (
          <StillNotice name="whiteHoles" />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#050610,transparent_14%),linear-gradient(to_top,#050610_2%,rgb(5_6_16/0.75)_24%,transparent_48%)]"
        />
        <MediaBadge kind={live ? "computed" : "rendered"} locale={locale} className="pointer-events-none absolute left-4 top-4 sm:left-6" />
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <p className="font-sans text-[clamp(2.8rem,min(7vw,13vh),6.4rem)] font-light leading-[0.95] tracking-[-0.045em] text-white">{t.title}</p>
          {live && (
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5">
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => go(position > 0 ? END : START)} className={`${button} bg-white text-black`}>
                  {position > 0 ? t.go : t.back}
                </button>
                <button
                  type="button"
                  aria-pressed={lookBack}
                  onClick={() => setLookBack((v) => !v)}
                  className={`${button} border backdrop-blur-md ${lookBack ? "border-white bg-white/20 text-white" : "border-white/30 bg-black/40 text-white"}`}
                >
                  {t.look}
                </button>
              </div>
              <Range
                label={t.slider}
                display={where}
                value={START - position}
                min={0}
                max={START - END}
                step={0.05}
                onChange={(value) => {
                  cancelAnimationFrame(travel.current);
                  setPosition(START - value);
                }}
                className="min-w-[16rem] flex-1"
              />
            </div>
          )}
          <p className="mt-5 max-w-[80ch] text-sm leading-relaxed text-white/70">{t.note}</p>
        </figcaption>
      </div>
    </figure>
  );
}
