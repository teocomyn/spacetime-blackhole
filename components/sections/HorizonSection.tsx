"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Still from "@/components/blackhole/Still";
import { Panel, PanelHeading, PanelNote, PanelText } from "@/components/cinematic/Panel";
import { AmbientToggle, SingularityDrone } from "@/components/media/AmbientAudio";
import MediaBadge from "@/components/topic/MediaBadge";
import { useApp } from "@/context/AppContext";
import { useIntersectionActive } from "@/hooks/useIntersectionActive";
import { useRayTracing } from "@/hooks/useRayTracing";
import { useScrollStage } from "@/hooks/useScrollStage";
import { horizonGrowth } from "@/lib/horizonTimeline";
import { useTranslation } from "@/lib/i18n";
import { pagePath } from "@/lib/routes";

const HorizonScene = dynamic(() => import("@/components/blackhole/HorizonScene"), { ssr: false });

const CUES = {
  opening: [-0.1, -0.02, 0.07, 0.105],
  sound: [-0.08, 0.02, 9, 10],
  scene: [0.105, 0.16, 9, 10],
  exit: [0.965, 1, 9, 10],
  surface: [0.25, 0.29, 0.43, 0.465],
  throw: [0.53, 0.57, 0.765, 0.8],
  leak: [0.825, 0.86, 0.9, 0.925],
  closing: [0.935, 0.965, 2, 3],
} as const;

const MAX_LETTERS = 14;
const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** 4,06e-68 → « 4 × 10⁻⁶⁸ », sans coupure de ligne. */
function scientific(value: number): string {
  const [digits, power] = value.toExponential(0).split("e");
  return `${digits}\u00a0×\u00a010${power.startsWith("-") ? "⁻" : ""}${Array.from(power.replace(/[+-]/, ""), (d) => SUPERSCRIPT[Number(d)]).join("")}`;
}

export default function HorizonSection() {
  const { locale, reducedMotion, reducedEffects } = useApp();
  const t = useTranslation(locale).finale;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const progress = useRef(-0.2);

  const able = useRayTracing();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [thrown, setThrown] = useState(false);
  const [sound, setSound] = useState(false);
  const near = useIntersectionActive(sectionRef, 0, "120% 0px");
  const visible = useIntersectionActive(sectionRef, 0);
  const onSurface = useIntersectionActive(surfaceRef, 0);

  const cinematic = !reducedMotion && !reducedEffects && able !== false;
  const live = cinematic && able === true && near && !failed;
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);
  useEffect(() => {
    if (!live) setReady(false);
  }, [live]);

  useScrollStage({ section: sectionRef, stage: stageRef, cues: CUES, enabled: cinematic && near, progress });

  const word = name.trim() || t.you;
  const bits = new TextEncoder().encode(word).length * 8;
  const reading = t.throwRead.replace("{word}", word).replace("{bits}", String(bits)).replace("{area}", scientific(horizonGrowth(bits)));

  const form = (
    <form
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        setThrown(!thrown);
      }}
      className="mt-[min(1.5rem,2.4vh)] max-w-md [text-shadow:none]"
    >
      <label htmlFor="horizon-word" className="text-sm text-white/80">
        {t.throwInput}
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="horizon-word"
          type="text"
          value={name}
          maxLength={MAX_LETTERS}
          placeholder={t.you}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => {
            setName(event.target.value);
            setThrown(false);
          }}
          className="min-h-[48px] w-full min-w-0 rounded-full border border-white/30 bg-black/60 px-5 text-base text-white placeholder:text-white/50 focus-visible:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        />
        <button
          type="submit"
          className="min-h-[48px] shrink-0 rounded-full bg-white px-6 text-sm font-semibold text-black transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95"
        >
          {thrown ? t.throwAgain : t.throwGo}
        </button>
      </div>
      <p aria-live="polite" className="mt-3 min-h-[2.8em] text-sm font-medium leading-snug text-white">
        {thrown ? reading : ""}
      </p>
    </form>
  );

  const cta = (
    <Link
      href={pagePath("paradox", locale)}
      className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-black transition-transform [text-shadow:none] hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95"
    >
      {t.cta} <span aria-hidden="true">→</span>
    </Link>
  );

  if (!cinematic) {
    return (
      <section ref={sectionRef} id="singularity" className="relative w-full overflow-hidden bg-bg-primary">
        <div className="relative h-[62vh] min-h-[22rem]">
          <Still name="horizon" className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-bg-primary" />
          <h2 className="absolute inset-x-6 top-14 mx-auto max-w-3xl text-center font-sans text-[clamp(1.5rem,3.4vw,2.8rem)] font-light leading-tight text-white">
            {t.opening}
          </h2>
          <MediaBadge kind="artistic" locale={locale} className="absolute bottom-6 left-4" />
        </div>
        <div className="mx-auto max-w-5xl px-6 pb-24 pt-10">
          <div className="grid gap-12 md:grid-cols-2 md:gap-x-16">
            <div>
              <p className="text-sm font-semibold text-accent-blue">{t.surfaceLabel}</p>
              <h3 className="mt-1 font-sans text-4xl font-light tracking-[-0.03em] text-white">{t.surfaceTitle}</h3>
              <p className="mt-4 leading-relaxed text-text-secondary">{t.surfaceDesc}</p>
              <p className="mt-3 text-sm text-text-muted">{t.surfaceNote}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#ffb347]">{t.throwLabel}</p>
              <h3 className="mt-1 font-sans text-4xl font-light tracking-[-0.03em] text-white">{t.throwTitle}</h3>
              <p className="mt-4 leading-relaxed text-text-secondary">{t.throwDesc}</p>
              {form}
              <p className="text-sm text-text-muted">{t.throwNote}</p>
            </div>
          </div>
          <div className="mx-auto mt-16 max-w-2xl text-center">
            <p className="text-balance font-sans text-2xl font-light text-white md:text-3xl">{t.leak}</p>
            <p className="mt-3 text-text-secondary">{t.leakSub}</p>
            <p className="mt-10 text-balance font-sans text-2xl font-light text-white md:text-3xl">{t.closing}</p>
            <p className="mb-8 mt-3 text-text-secondary">{t.closingSub}</p>
            {cta}
          </div>
        </div>
      </section>
    );
  }

  const headline = "mx-auto max-w-[22ch] text-balance font-sans text-[clamp(1.7rem,min(4.2vw,7.4vh),3.8rem)] font-light leading-[1.06] tracking-[-0.025em]";
  const subline = "mx-auto mt-4 max-w-[52ch] text-balance text-[clamp(0.95rem,1.3vw,1.12rem)] leading-snug text-white/80";

  return (
    <section ref={sectionRef} id="singularity" className="relative h-[700vh] w-full">
      <SingularityDrone active={sound && visible} />
      {/* Le fond 3D de la page (plongée vers le trou noir) n'est calculé que sur cette première partie… */}
      <div id="singularity-plunge" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[100vh]" />
      {/* … et la surface couverte de bits seulement ensuite. */}
      <div ref={surfaceRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-[155vh]" />

      <div className="sr-only">
        <h2>{t.opening}</h2>
        <h3>{t.surfaceTitle}</h3>
        <p>
          {t.surfaceDesc} {t.surfaceNote}
        </p>
        <h3>{t.throwTitle}</h3>
        <p>
          {t.throwDesc} {t.throwNote}
        </p>
        <h3>{t.leak}</h3>
        <p>{t.leakSub}</p>
        <h3>{t.closing}</h3>
        <p>{t.closingSub}</p>
      </div>

      <div ref={stageRef} className="sticky top-0 h-screen w-full overflow-hidden">
        <div data-cue="scene" data-steady="" className="invisible absolute inset-0 bg-black">
          {failed && <Still name="horizon" className="absolute inset-0" />}
          {live && (
            <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
              <HorizonScene progress={progress} word={word} thrown={thrown} active={onSurface} onReady={onReady} onFail={onFail} />
            </div>
          )}
        </div>
        <div data-cue="exit" aria-hidden="true" className="invisible pointer-events-none absolute inset-x-0 -bottom-10 h-[38vh] bg-gradient-to-t from-[#050608] to-transparent" />

        <div className="pointer-events-none absolute inset-0 text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.85)]">
          <div data-cue="opening" aria-hidden="true" className="invisible absolute inset-x-0 -top-10 bg-gradient-to-b from-black/85 via-black/50 to-transparent px-6 pb-28 pt-[calc(12vh+2.5rem)] text-center">
            <p className={headline}>{t.opening}</p>
            <p className={subline}>{t.openingSub}</p>
          </div>

          <Panel cue="surface" side="left">
            <div aria-hidden="true">
              <PanelHeading label={t.surfaceLabel} title={t.surfaceTitle} tone="text-accent-blue" />
              <PanelText>{t.surfaceDesc}</PanelText>
              <div className="mt-3">
                <PanelNote>{t.surfaceNote}</PanelNote>
              </div>
            </div>
          </Panel>

          <Panel cue="throw" side="right">
            <div aria-hidden="true">
              <PanelHeading label={t.throwLabel} title={t.throwTitle} tone="text-[#ffb347]" />
              <div className="short:hidden">
                <PanelText>{t.throwDesc}</PanelText>
              </div>
            </div>
            <div className="pointer-events-auto">{form}</div>
            <div aria-hidden="true">
              <PanelNote>{t.throwNote}</PanelNote>
            </div>
          </Panel>

          <div data-cue="leak" aria-hidden="true" className="invisible absolute inset-x-0 -top-10 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.94),rgb(0_0_0/0.86)_62%,transparent)] px-6 pb-24 pt-[calc(9vh+2.5rem)] text-center">
            <p className={headline}>{t.leak}</p>
            <p className={subline}>{t.leakSub}</p>
          </div>

          <div data-cue="closing" className="invisible absolute inset-x-0 -top-10 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.94),rgb(0_0_0/0.86)_62%,transparent)] px-6 pb-24 pt-[calc(9vh+2.5rem)] text-center">
            <div aria-hidden="true">
              <p className={headline}>{t.closing}</p>
              <p className={subline}>{t.closingSub}</p>
            </div>
            <div className="pointer-events-auto mt-[min(1.5rem,2.6vh)]">{cta}</div>
          </div>

          <div data-cue="sound" className="pointer-events-auto invisible absolute right-4 top-4 [text-shadow:none]">
            <AmbientToggle enabled={sound} onToggle={() => setSound((on) => !on)} labelStart={t.ambientOn} labelStop={t.ambientOff} />
          </div>
          {failed && <MediaBadge kind="artistic" locale={locale} className="absolute bottom-24 left-4 hidden wide:inline-flex" />}
        </div>
      </div>
    </section>
  );
}
