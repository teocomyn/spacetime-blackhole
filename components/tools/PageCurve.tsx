"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import Still from "@/components/blackhole/Still";
import MediaBadge from "@/components/topic/MediaBadge";
import Range from "@/components/ui/Range";
import { useApp } from "@/context/AppContext";
import { useLiveScene } from "@/hooks/useLiveScene";

const EvaporationScene = dynamic(() => import("@/components/blackhole/EvaporationScene"), { ssr: false });

const TEXT = {
  fr: {
    title: "Faites fondre le trou noir",
    time: "Part de sa vie écoulée",
    left: (mass: string) => `Il lui reste ${mass} de sa masse.`,
    picture: "Taille de l'horizon calculée. Particules et couleurs illustratives.",
    play: "Lancer l'évaporation",
    pause: "Pause",
    reset: "Recommencer",
    bh: "Entropie du trou noir",
    hawking: "Rayonnement selon Hawking (1974)",
    page: "Rayonnement si l'information ressort (courbe de Page)",
    pageTime: "Temps de Page",
    axisX: "temps →",
    axisY: "entropie",
    status: (t: number, bh: number, h: number, p: number) =>
      `À ${Math.round(t * 100)} % de la durée de vie : trou noir ${Math.round(bh * 100)} %, rayonnement selon Hawking ${Math.round(h * 100)} %, courbe de Page ${Math.round(p * 100)} %.`,
    beforePage:
      "Avant le temps de Page, les deux scénarios sont indiscernables : le rayonnement semble thermique et son entropie grimpe.",
    afterPage:
      "Après le temps de Page, tout se joue : si l'information est préservée, l'entropie du rayonnement doit redescendre jusqu'à zéro. Selon le calcul de Hawking, elle continue de monter, et l'information est perdue.",
    end: "Fin de l'évaporation. Courbe de Page : entropie nulle, toute l'information est dans le rayonnement. Courbe de Hawking : entropie maximale, l'information a disparu.",
    model:
      "Modèle simplifié : l'entropie emportée par le rayonnement est prise égale à celle perdue par le trou noir, dont l'entropie varie comme M², avec M ∝ (1 - t)^(1/3). Dans ce modèle, le temps de Page tombe à environ 65 % de la durée de vie ; des calculs plus réalistes le placent un peu plus tôt.",
  },
  en: {
    title: "Melt the black hole",
    time: "Share of its life gone by",
    left: (mass: string) => `It has ${mass} of its mass left.`,
    picture: "Horizon size is computed. Particles and colours are illustrative.",
    play: "Start evaporation",
    pause: "Pause",
    reset: "Restart",
    bh: "Black hole entropy",
    hawking: "Radiation according to Hawking (1974)",
    page: "Radiation if information escapes (Page curve)",
    pageTime: "Page time",
    axisX: "time →",
    axisY: "entropy",
    status: (t: number, bh: number, h: number, p: number) =>
      `At ${Math.round(t * 100)}% of the lifetime: black hole ${Math.round(bh * 100)}%, Hawking radiation ${Math.round(h * 100)}%, Page curve ${Math.round(p * 100)}%.`,
    beforePage:
      "Before the Page time, both scenarios look the same: the radiation looks thermal and its entropy rises.",
    afterPage:
      "After the Page time, everything is decided: if information is preserved, the radiation entropy must come back down to zero. In Hawking's calculation it keeps rising, and information is lost.",
    end: "Evaporation complete. Page curve: zero entropy, all the information is in the radiation. Hawking curve: maximum entropy, the information is gone.",
    model:
      "Simplified model: the entropy carried by the radiation equals the entropy lost by the black hole, whose entropy scales as M², with M ∝ (1 - t)^(1/3). In this model the Page time falls at about 65% of the lifetime; more realistic calculations put it a little earlier.",
  },
} as const;

const PAGE_TIME = 1 - 2 ** -1.5;
const W = 560;
const H = 380;
const PAD = { left: 48, right: 20, top: 20, bottom: 40 };

const bhEntropy = (t: number) => Math.pow(Math.max(0, 1 - t), 2 / 3);
const hawkingEntropy = (t: number) => 1 - bhEntropy(t);
const pageEntropy = (t: number) => Math.min(hawkingEntropy(t), bhEntropy(t));

const x = (t: number) => PAD.left + t * (W - PAD.left - PAD.right);
const y = (s: number) => H - PAD.bottom - s * (H - PAD.top - PAD.bottom);

function path(fn: (t: number) => number, until = 1) {
  const pts: string[] = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * until;
    pts.push(`${i === 0 ? "M" : "L"}${x(t).toFixed(1)},${y(fn(t)).toFixed(1)}`);
  }
  return pts.join(" ");
}

export default function PageCurve() {
  const { locale, reducedMotion } = useApp();
  const t = TEXT[locale];
  const [time, setTime] = useState(0.3);
  const [playing, setPlaying] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const scene = useLiveScene(figure);
  const progress = useRef(time);
  progress.current = time;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((prev) => Math.min(prev + dt / 11, 1));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    if (time >= 1) setPlaying(false);
  }, [time]);

  const bh = bhEntropy(time);
  const h = hawkingEntropy(time);
  const p = pageEntropy(time);
  const phase = time >= 0.999 ? t.end : time < PAGE_TIME ? t.beforePage : t.afterPage;
  const percent = (value: number) => `${Math.round(value * 100)}${locale === "fr" ? "\u00a0%" : "%"}`;

  return (
    <figure ref={figure} className="breakout not-prose !my-16">
      <figcaption className="font-sans text-[clamp(1.9rem,4vw,3.1rem)] font-light leading-[1.06] tracking-[-0.03em] text-white">{t.title}</figcaption>

      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-black lg:aspect-auto lg:min-h-[26rem]">
          {(!scene.moving || scene.failed) && <Still name="hawking" format="banner" sizes="(min-width: 1024px) 36rem, 100vw" className="absolute inset-0" />}
          {scene.live && (
            <div className={`absolute inset-0 transition-opacity duration-700 ${scene.ready ? "opacity-100" : "opacity-0"}`}>
              <EvaporationScene lifetime progress={progress} active={scene.visible} onReady={scene.onReady} onFail={scene.onFail} />
            </div>
          )}
          <p className="pointer-events-none absolute left-5 top-4 font-sans text-xl font-light text-white [text-shadow:0_1px_16px_rgb(0_0_0/0.9)]">{t.left(percent(Math.cbrt(1 - time)))}</p>
          <MediaBadge kind={scene.moving && !scene.failed ? "artistic" : "rendered"} locale={locale} className="pointer-events-none absolute bottom-3 left-3" />
        </div>

        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t.status(time, bh, h, p)}>
            <line x1={PAD.left} y1={y(0)} x2={W - PAD.right} y2={y(0)} stroke="rgba(255,255,255,0.3)" />
            <line x1={PAD.left} y1={y(0)} x2={PAD.left} y2={PAD.top} stroke="rgba(255,255,255,0.3)" />
            <text x={W - PAD.right} y={H - 10} textAnchor="end" fill="#b7c1cc" fontSize="14">
              {t.axisX}
            </text>
            <text x={24} y={PAD.top + 4} fill="#b7c1cc" fontSize="14" transform={`rotate(-90 24 ${PAD.top + 4})`} textAnchor="end">
              {t.axisY}
            </text>

            <line x1={x(PAGE_TIME)} y1={y(0)} x2={x(PAGE_TIME)} y2={PAD.top} stroke="rgba(255,255,255,0.25)" strokeDasharray="3 5" />
            <text x={x(PAGE_TIME) - 8} y={PAD.top + 12} textAnchor="end" fill="#b7c1cc" fontSize="13">
              {t.pageTime}
            </text>

            <path d={path(bhEntropy)} fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="2" />
            <path d={path(hawkingEntropy)} fill="none" stroke="#ff7a5c" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="7 6" />
            <path d={path(pageEntropy)} fill="none" stroke="#00e5ff" strokeOpacity="0.25" strokeWidth="3" />

            <path d={path(bhEntropy, time)} fill="none" stroke="#ffffff" strokeWidth="2" />
            <path d={path(hawkingEntropy, time)} fill="none" stroke="#ff7a5c" strokeWidth="2.5" strokeDasharray="7 6" />
            <path d={path(pageEntropy, time)} fill="none" stroke="#00e5ff" strokeWidth="4" />

            <circle cx={x(time)} cy={y(bh)} r="5" fill="#ffffff" stroke="#050610" strokeWidth="2" />
            <circle cx={x(time)} cy={y(h)} r="6" fill="#ff7a5c" stroke="#050610" strokeWidth="2" />
            <circle cx={x(time)} cy={y(p)} r="7" fill="#00e5ff" stroke="#050610" strokeWidth="2" />
          </svg>
          <ul className="mt-4 grid gap-2 text-sm text-text-secondary">
            <li className="flex items-center gap-3">
              <span aria-hidden="true" className="h-1 w-7 shrink-0 bg-[#00e5ff]" /> {t.page}
            </li>
            <li className="flex items-center gap-3">
              <span aria-hidden="true" className="w-7 shrink-0 border-t-2 border-dashed border-[#ff7a5c]" /> {t.hawking}
            </li>
            <li className="flex items-center gap-3">
              <span aria-hidden="true" className="h-0.5 w-7 shrink-0 bg-white" /> {t.bh}
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
        <button
          type="button"
          onClick={() => {
            if (reducedMotion) {
              setTime(1);
              return;
            }
            if (time >= 1) setTime(0);
            setPlaying((v) => !v);
          }}
          className="min-h-[48px] min-w-[13rem] rounded-full bg-white px-6 text-sm font-semibold text-black transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95"
        >
          {playing ? t.pause : time >= 1 ? t.reset : t.play}
        </button>
        <Range
          label={t.time}
          display={percent(time)}
          value={time}
          min={0}
          max={1}
          step={0.005}
          onChange={(value) => {
            setPlaying(false);
            setTime(value);
          }}
          className="min-w-[16rem] flex-1"
        />
      </div>

      <p className="mt-8 min-h-[6.5rem] max-w-[52ch] font-sans text-xl font-light leading-snug text-white" aria-live="polite">
        {phase}
      </p>
      <p className="mt-3 max-w-[80ch] text-sm leading-relaxed text-text-muted">
        {t.model} {t.picture}
      </p>
    </figure>
  );
}
