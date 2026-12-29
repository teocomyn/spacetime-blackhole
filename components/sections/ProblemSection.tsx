"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import Still from "@/components/blackhole/Still";
import MediaBadge from "@/components/topic/MediaBadge";
import Equation from "@/components/visuals/Equation";
import { useApp } from "@/context/AppContext";
import { useIntersectionActive } from "@/hooks/useIntersectionActive";
import { useRayTracing } from "@/hooks/useRayTracing";
import { ACTS, TALL, track } from "@/lib/conflictTimeline";
import { useTranslation } from "@/lib/i18n";

const ConflictScene = dynamic(() => import("@/components/blackhole/ConflictScene"), { ssr: false });

/** Apparition et disparition de chaque texte : [début, plein, plein, fin], en avancement du défilement. */
const CUES = {
  /** Raccords avec les sections voisines, sous les textes. */
  entrance: [-9, -8, 0, 0.07],
  exit: [0.965, 1, 9, 10],
  intro: [-0.16, -0.05, 0.075, 0.105],
  relativity: [0.115, 0.15, 0.275, 0.305],
  quantum: [0.37, 0.405, 0.53, 0.56],
  labels: [0.6, 0.635, 0.695, 0.72],
  question: [0.605, 0.635, 0.695, 0.715],
  answer: [0.725, 0.745, 0.815, 0.835],
  scale: [0.71, 0.73, 0.838, 0.847],
  explosion: [0.878, 0.898, 2, 3],
  infinity: [0.945, 0.968, 2, 3],
} as const;
type Cue = keyof typeof CUES;

/** Plongée du mètre à la longueur de Planck, en puissances de dix. */
const DIVE = [0.715, 0.842] as const;
const SMALLEST = 35;

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
const spread = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export default function ProblemSection() {
  const { locale, reducedMotion, reducedEffects } = useApp();
  const t = useTranslation(locale).problem;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const exponentRef = useRef<HTMLSpanElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const landmarkRef = useRef<HTMLParagraphElement>(null);
  const progress = useRef(-0.2);

  const able = useRayTracing();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [measures, setMeasures] = useState(0);
  const near = useIntersectionActive(sectionRef, 0, "120% 0px");
  const visible = useIntersectionActive(sectionRef, 0);

  const cinematic = !reducedMotion && !reducedEffects && able !== false;
  const live = cinematic && able === true && near && !failed;
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);
  useEffect(() => {
    if (!live) setReady(false);
  }, [live]);

  const measure = useCallback(() => {
    const p = progress.current;
    if (p > CUES.quantum[0] && p < CUES.quantum[3]) setMeasures((n) => n + 1);
  }, []);

  // Textes et équations : positions écrites directement, sans rendu React à chaque image.
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!cinematic || !near || !section || !stage) return;

    const cues = Array.from(stage.querySelectorAll<HTMLElement>("[data-cue]"));
    const equations = Array.from(stage.querySelectorAll<HTMLElement>("[data-equation]"));
    const glyphs = equations.map((el) => Array.from(el.querySelectorAll<HTMLElement>("[data-glyph]")));
    const landmarks: [number, string][] = [
      [8, ""],
      [11, t.scales.atom],
      [13, ""],
      [16, t.scales.proton],
      [17, ""],
      [20, t.scales.limit],
      [34, t.scales.unknown],
      [99, t.scales.planck],
    ];
    let raf = 0;
    let last = 0;
    let settled = false;

    const read = () => {
      const rect = section.getBoundingClientRect();
      return -rect.top / Math.max(rect.height - window.innerHeight, 1);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      const goal = read();
      // Première image, ou saut par une ancre : pas de rattrapage visible à travers toute la séquence.
      if (!settled || Math.abs(goal - progress.current) > 0.5) progress.current = goal;
      else progress.current += (goal - progress.current) * (1 - Math.exp(-delta * 8));
      settled = true;
      const p = progress.current;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const tall = w / h < TALL;

      for (const el of cues) {
        const [a, b, c, d] = CUES[el.dataset.cue as Cue];
        const shown = p < b ? smooth(clamp((p - a) / (b - a))) : 1 - smooth(clamp((p - c) / (d - c)));
        el.style.opacity = shown.toFixed(3);
        el.style.visibility = shown < 0.01 ? "hidden" : "visible";
        el.style.transform = `translate3d(0, ${((1 - shown) * (p < b ? 34 : -34)).toFixed(1)}px, 0)`;
      }

      // Chaque équation part de son monde, elles se percutent au centre, puis leurs signes volent en éclats.
      const enter = track(p, [[0.6, 0], [0.635, 1]]);
      const meet = track(p, [[0.7, 0], [0.842, 1]]);
      const rise = track(p, [[0.695, 0], [0.75, 1]]);
      const burst = clamp((p - ACTS.blast) / 0.06);
      const gone = burst >= 1 || enter <= 0;
      equations.forEach((el, side) => {
        const sign = side === 0 ? -1 : 1;
        el.style.visibility = gone ? "hidden" : "visible";
        if (gone) return;
        const from = tall ? [0, side === 0 ? -0.27 * h : 0.31 * h] : [sign * 0.25 * w, 0.265 * h];
        const to = [0, sign * Math.min(w * 0.06, h * 0.09, 46) - (h < 480 ? h * 0.11 : 0)];
        const x = from[0] + (to[0] - from[0]) * meet;
        const y = from[1] + (to[1] - from[1]) * rise;
        el.style.opacity = enter.toFixed(3);
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(1 + meet * 0.35).toFixed(3)})`;
        const strain = meet * meet * 7;
        glyphs[side].forEach((glyph, i) => {
          const n = i + side * 20;
          const wobble = now * 0.001 * (3 + 4 * spread(n, 1)) + n * 2.4;
          let gx = Math.sin(wobble) * strain;
          let gy = Math.cos(wobble * 1.3) * strain;
          let turn = Math.sin(wobble * 0.7) * strain * 1.2;
          let size = 1;
          if (burst > 0) {
            const angle = spread(n, 2) * Math.PI * 2;
            const far = (1 - (1 - burst) ** 2.4) * (0.35 + 0.65 * spread(n, 3)) * Math.max(w, h);
            gx += Math.cos(angle) * far;
            gy += Math.sin(angle) * far;
            turn += (spread(n, 4) - 0.5) * 900 * burst;
            size = 1 + burst * 2.6 * spread(n, 5);
          }
          glyph.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0) rotate(${turn.toFixed(1)}deg) scale(${size.toFixed(2)})`;
          glyph.style.opacity = (1 - smooth(burst)).toFixed(3);
        });
      });

      const depth = clamp((p - DIVE[0]) / (DIVE[1] - DIVE[0])) * SMALLEST;
      if (exponentRef.current) exponentRef.current.textContent = depth < 0.5 ? "0" : `−${Math.round(depth)}`;
      if (markerRef.current) markerRef.current.style.transform = `scaleX(${(depth / SMALLEST).toFixed(4)})`;
      const landmark = landmarks.find(([end]) => Math.round(depth) <= end);
      if (landmarkRef.current) landmarkRef.current.textContent = landmark?.[1] ?? "";
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [cinematic, near, t]);

  const spoken = (
    <div className="sr-only">
      <h2>{t.staticTitle}</h2>
      <p>{t.text1}</p>
      <h3>{t.sceneTitle}</h3>
      <p>{t.sceneDesc}</p>
      <h3>{t.actorTitle}</h3>
      <p>{t.actorDesc}</p>
      <p>
        {t.text3Title} {t.text3Desc}
      </p>
      <p>
        {t.explosion} {t.text4}
      </p>
    </div>
  );

  if (!cinematic) {
    return (
      <section ref={sectionRef} id="problem" className="relative w-full overflow-hidden bg-bg-primary">
        {spoken}
        <div aria-hidden="true" className="relative">
          <div className="relative h-[62vh] min-h-[22rem]">
            <Still name="conflit" className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-bg-primary" />
            <p className="absolute inset-x-6 top-14 mx-auto max-w-3xl text-center font-sans text-[clamp(1.5rem,3.4vw,2.8rem)] font-light leading-tight text-white">
              {t.text1}
            </p>
            <MediaBadge kind="rendered" locale={locale} className="absolute bottom-6 left-4" />
          </div>
          <div className="mx-auto max-w-5xl px-6 pb-24 pt-10">
            <div className="grid gap-10 md:grid-cols-2 md:gap-16">
              <Static label={`${t.grLabel} · ${t.grYear}`} title={t.sceneTitle} body={t.sceneDesc} equation="einstein" tone="text-accent-blue" />
              <Static label={`${t.qmLabel} · ${t.qmYear}`} title={t.actorTitle} body={t.actorDesc} equation="schrodinger" tone="text-accent-purple" />
            </div>
            <div className="mx-auto mt-16 max-w-2xl text-center">
              <p className="font-sans text-2xl font-light text-white md:text-3xl">{t.text3Title}</p>
              <p className="mt-3 text-text-secondary">{t.text3Desc}</p>
              <p className="mt-10 font-sans text-3xl font-semibold text-white md:text-4xl">{t.explosion}</p>
              <p className="mt-2 text-text-secondary">{t.text4}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const result = measures === 0 ? t.measureHint : measures === 1 ? t.measureOne : t.measureMany.replace("{n}", String(measures));

  return (
    <section ref={sectionRef} id="problem" className="relative h-[560vh] w-full bg-black">
      {spoken}
      <div ref={stageRef} onClick={measure} className="sticky top-0 h-screen w-full overflow-hidden bg-black">
        {failed && <Still name="conflit" className="absolute inset-0" />}
        {live && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
            <ConflictScene progress={progress} measures={measures} active={visible} onReady={onReady} onFail={onFail} />
          </div>
        )}

        <div data-cue="entrance" aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-10 h-[50vh] bg-gradient-to-b from-black via-black/70 to-transparent" />
        <div data-cue="exit" aria-hidden="true" className="invisible pointer-events-none absolute inset-x-0 -bottom-10 h-[38vh] bg-gradient-to-t from-bg-primary to-transparent" />

        <div className="pointer-events-none absolute inset-0 text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.85)]">
          <div data-cue="intro" aria-hidden="true" className="invisible absolute inset-x-6 top-[13vh] text-center">
            <p className="mx-auto max-w-[24ch] font-sans text-[clamp(1.9rem,min(4.6vw,8vh),4.2rem)] font-light leading-[1.06] tracking-[-0.025em]">
              {t.text1}
            </p>
          </div>

          <Panel cue="relativity" side="left">
            <div aria-hidden="true">
              <Heading label={t.grLabel} year={t.grYear} title={t.sceneTitle} tone="text-accent-blue" />
              <p className="mt-[min(1.25rem,2vh)] max-w-[42ch] text-[clamp(0.95rem,1.25vw,1.15rem)] leading-relaxed text-white/80">{t.sceneDesc}</p>
              <Equation name="einstein" className="mt-[min(1.5rem,2.4vh)] text-[clamp(1.25rem,2vw,1.9rem)]" />
              <p className="mt-[min(1.5rem,2.4vh)] text-sm font-medium text-white">
                <span className="[@media(pointer:coarse)]:hidden">{t.grHint}</span>
                <span className="hidden [@media(pointer:coarse)]:inline">{t.grHintTouch}</span>
              </p>
              <p className="mt-1.5 max-w-[46ch] text-xs leading-relaxed text-white/75 short:hidden">{t.grNote}</p>
            </div>
          </Panel>

          <Panel cue="quantum" side="right">
            <div aria-hidden="true">
              <Heading label={t.qmLabel} year={t.qmYear} title={t.actorTitle} tone="text-accent-purple" />
              <p className="mt-[min(1.25rem,2vh)] max-w-[42ch] text-[clamp(0.95rem,1.25vw,1.15rem)] leading-relaxed text-white/80">{t.actorDesc}</p>
              <Equation name="schrodinger" className="mt-[min(1.5rem,2.4vh)] text-[clamp(1.25rem,2vw,1.9rem)]" />
            </div>
            <div className="mt-[min(1.5rem,2.4vh)]">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  measure();
                }}
                className="pointer-events-auto inline-flex min-h-[48px] items-center gap-3 rounded-full bg-white px-6 text-sm font-semibold text-black transition-transform [text-shadow:none] hover:scale-[1.03] active:scale-95"
              >
                <span aria-hidden="true" className="relative h-3 w-3 rounded-full border-2 border-black after:absolute after:inset-[2px] after:rounded-full after:bg-black" />
                {t.measure}
              </button>
              <p aria-live="polite" className="mt-3 min-h-[2.6em] max-w-[44ch] text-sm leading-snug text-white/80">
                {result}
              </p>
              <p aria-hidden="true" className="mt-1 max-w-[46ch] short:hidden text-xs leading-relaxed text-white/75">
                {t.qmNote}
              </p>
            </div>
          </Panel>

          <div aria-hidden="true">
            <div data-cue="question" className="invisible absolute inset-x-0 -top-10 bg-gradient-to-b from-black/80 via-black/45 to-transparent px-16 pb-20 pt-[calc(6vh+2.5rem)] text-center wide:pt-[calc(9vh+2.5rem)]">
              <p className="mx-auto max-w-[36ch] text-balance font-sans text-[clamp(1.35rem,min(3.4vw,6vh),3.1rem)] font-light leading-[1.08] tracking-[-0.02em]">
                {t.text3Title}
              </p>
            </div>
            <div data-cue="answer" className="invisible absolute inset-x-0 -top-10 bg-gradient-to-b from-black/85 via-black/60 to-transparent px-6 pb-24 pt-[calc(11vh+2.5rem)] text-center wide:pt-[calc(9vh+2.5rem)]">
              <p className="mx-auto max-w-[46ch] text-balance font-sans text-[clamp(1.1rem,min(2vw,3.6vh),1.8rem)] font-light leading-snug">{t.text3Desc}</p>
            </div>

            <div data-cue="labels" className="invisible absolute inset-0">
              <div className="absolute inset-x-0 -bottom-10 h-[46vh] bg-gradient-to-t from-black/90 to-transparent" />
              <WorldLabel title={t.grLabel} text={t.grSub} className="left-0 top-[16.5vh] w-full wide:top-[81vh] wide:w-1/2" />
              <WorldLabel title={t.qmLabel} text={t.qmSub} className="right-0 top-[84vh] w-full wide:top-[81vh] wide:w-1/2" />
            </div>


            {(["einstein", "schrodinger"] as const).map((name) => (
              <div key={name} data-equation className="invisible absolute left-1/2 top-1/2 whitespace-nowrap">
                <Equation name={name} className="text-[clamp(1.45rem,3.3vw,3.2rem)] [text-shadow:0_0_18px_rgb(0_0_0/0.95),0_0_4px_rgb(0_0_0/0.8)]" />
              </div>
            ))}

            <div data-cue="scale" className="invisible absolute inset-x-0 -bottom-10 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-6 pb-[calc(max(13vh,5.25rem)+2.5rem)] pt-[12vh] text-center">
              <p className="font-sans text-[clamp(2.4rem,min(6vw,10vh),5.4rem)] font-light leading-none tabular-nums tracking-[-0.03em]">
                10
                <sup className="ml-[0.06em] inline-block min-w-[1.5em] text-left align-super text-[0.5em]" ref={exponentRef}>
                  0
                </sup>
                <span className="text-[0.5em]">m</span>
              </p>
              <div className="mx-auto mt-4 h-px w-[min(32rem,80vw)] bg-white/25">
                <span ref={markerRef} className="block h-[3px] -translate-y-px origin-left scale-x-0 bg-white" />
              </div>
              <p ref={landmarkRef} className="mt-3 min-h-[1.5em] text-sm font-medium text-white/85" />
            </div>

            <p
              data-cue="explosion"
              className="invisible absolute inset-x-0 -top-10 bg-gradient-to-b from-black/80 via-black/50 to-transparent px-6 pb-24 pt-[calc(13vh+2.5rem)] text-balance text-center font-sans text-[clamp(2.1rem,min(6.4vw,11vh),6rem)] font-semibold leading-[0.98] tracking-[-0.035em]"
            >
              {t.explosion}
            </p>
            <p data-cue="infinity" className="invisible absolute inset-x-6 bottom-[max(17vh,5rem)] text-center font-sans text-[clamp(1.1rem,min(2.2vw,4vh),1.9rem)]">
              {t.text4}
            </p>
          </div>

          {failed && <MediaBadge kind="rendered" locale={locale} className="absolute bottom-24 left-4 hidden wide:inline-flex" />}
        </div>
      </div>

      {/* La fin de l'accueil fond au noir avant la première image. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-full h-40 bg-gradient-to-t from-black to-transparent" />
    </section>
  );
}

function Panel({ cue, side, children }: { cue: Cue; side: "left" | "right"; children: React.ReactNode }) {
  return (
    <div
      data-cue={cue}
      className={`invisible absolute inset-x-0 -bottom-10 flex bg-gradient-to-t from-black via-black/75 to-transparent px-6 pb-[144px] pt-24 wide:-inset-y-10 wide:items-center wide:from-black/90 wide:via-black/60 wide:py-0 wide:pb-16 ${
        side === "left" ? "wide:right-auto wide:w-[52%] wide:bg-gradient-to-r wide:pl-[max(6vw,5.5rem)] wide:pr-[8vw]" : "wide:left-auto wide:w-[56%] wide:bg-gradient-to-l wide:pl-[10vw] wide:pr-[4vw]"
      }`}
    >
      <div>{children}</div>
    </div>
  );
}

function Heading({ label, year, title, tone }: { label: string; year: string; title: string; tone: string }) {
  return (
    <>
      <p className={`text-sm font-semibold ${tone}`}>
        {label} <span className="font-normal text-white/60">{year}</span>
      </p>
      <p className="mt-1 font-sans text-[clamp(2.8rem,min(7.6vw,14vh),7.4rem)] font-light leading-[0.92] tracking-[-0.045em]">{title}</p>
    </>
  );
}

function WorldLabel({ title, text, className }: { title: string; text: string; className: string }) {
  return (
    <div className={`absolute px-4 text-center short:hidden ${className}`}>
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-0.5 hidden text-sm text-white/75 wide:block">{text}</p>
    </div>
  );
}

function Static(props: { label: string; title: string; body: string; equation: "einstein" | "schrodinger"; tone: string }) {
  return (
    <div>
      <p className={`text-sm font-semibold ${props.tone}`}>{props.label}</p>
      <p className="mt-1 font-sans text-5xl font-light tracking-[-0.03em] text-white">{props.title}</p>
      <p className="mt-4 leading-relaxed text-text-secondary">{props.body}</p>
      <Equation name={props.equation} className="mt-5 text-2xl text-white" />
    </div>
  );
}
