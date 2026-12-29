"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import Still from "@/components/blackhole/Still";
import { Panel, PanelHeading, PanelNote, PanelText, PointerHint } from "@/components/cinematic/Panel";
import MediaBadge from "@/components/topic/MediaBadge";
import Range from "@/components/ui/Range";
import { useApp } from "@/context/AppContext";
import { useIntersectionActive } from "@/hooks/useIntersectionActive";
import { useRayTracing } from "@/hooks/useRayTracing";
import { useScrollStage } from "@/hooks/useScrollStage";
import { ROOM_CELSIUS, meanSpeed } from "@/lib/emergenceTimeline";
import { useTranslation } from "@/lib/i18n";

const EmergenceScene = dynamic(() => import("@/components/blackhole/EmergenceScene"), { ssr: false });

const CUES = {
  entrance: [-9, -8, 0, 0.07],
  exit: [0.965, 1, 9, 10],
  intro: [-0.14, -0.04, 0.065, 0.095],
  heat: [0.11, 0.145, 0.205, 0.24],
  molecules: [0.32, 0.355, 0.485, 0.515],
  question: [0.555, 0.59, 0.64, 0.67],
  links: [0.665, 0.7, 0.765, 0.79],
  fabric: [0.845, 0.875, 0.915, 0.94],
  weavers: [0.95, 0.975, 2, 3],
} as const;

export default function IntuitionSection() {
  const { locale, reducedMotion, reducedEffects } = useApp();
  const t = useTranslation(locale).intuition;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progress = useRef(-0.2);

  const able = useRayTracing();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [celsius, setCelsius] = useState(ROOM_CELSIUS);
  const near = useIntersectionActive(sectionRef, 0, "120% 0px");
  const visible = useIntersectionActive(sectionRef, 0);

  const cinematic = !reducedMotion && !reducedEffects && able !== false;
  const live = cinematic && able === true && near && !failed;
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);
  useEffect(() => {
    if (!live) setReady(false);
  }, [live]);

  useScrollStage({ section: sectionRef, stage: stageRef, cues: CUES, enabled: cinematic && near, progress });

  const number = (value: number) => new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB").format(value);
  const speed = meanSpeed(celsius);
  const reading = t.speed.replace("{ms}", number(Math.round(speed))).replace("{kmh}", number(Math.round((speed * 3.6) / 10) * 10));
  const degrees = `${celsius < 0 ? "−" : ""}${Math.abs(celsius)} °C`;

  if (!cinematic) {
    const steps = [
      [t.heatLabel, t.heatTitle, t.heatDesc],
      [t.moleculeLabel, t.moleculeTitle, t.moleculeDesc],
      [t.linkLabel, t.linkTitle, t.linkDesc],
      [t.fabricLabel, t.fabricTitle, t.fabricDesc],
    ];
    return (
      <section ref={sectionRef} id="intuition" className="relative w-full overflow-hidden bg-bg-primary">
        <div className="relative h-[62vh] min-h-[22rem]">
          <Still name="emergence" className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-bg-primary" />
          <h2 className="absolute inset-x-6 top-14 mx-auto max-w-3xl text-center font-sans text-[clamp(1.5rem,3.4vw,2.8rem)] font-light leading-tight text-white">
            {t.intro}
          </h2>
          <MediaBadge kind="rendered" locale={locale} className="absolute bottom-6 left-4" />
        </div>
        <div className="mx-auto max-w-5xl px-6 pb-24 pt-10">
          <div className="grid gap-12 md:grid-cols-2 md:gap-x-16">
            {steps.map(([label, title, body]) => (
              <div key={title}>
                <p className="text-sm font-semibold text-accent-blue">{label}</p>
                <h3 className="mt-1 font-sans text-4xl font-light tracking-[-0.03em] text-white">{title}</h3>
                <p className="mt-4 leading-relaxed text-text-secondary">{body}</p>
              </div>
            ))}
          </div>
          <div className="mx-auto mt-16 max-w-2xl text-center">
            <p className="text-balance font-sans text-2xl font-light text-white md:text-3xl">{t.weavers}</p>
            <p className="mt-3 text-text-secondary">{t.weaversSub}</p>
            <p className="mt-6 text-sm text-text-muted">{t.linkNote}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="intuition" className="relative h-[600vh] w-full bg-black">
      <div className="sr-only">
        <h2>{t.staticTitle}</h2>
        <p>{t.intro}</p>
        <h3>{t.heatTitle}</h3>
        <p>{t.heatDesc}</p>
        <h3>{t.moleculeTitle}</h3>
        <p>{t.moleculeDesc}</p>
        <h3>{t.question}</h3>
        <p>
          {t.linkDesc} {t.linkNote}
        </p>
        <h3>{t.fabricTitle}</h3>
        <p>{t.fabricDesc}</p>
        <p>
          {t.weavers} {t.weaversSub}
        </p>
      </div>

      <div ref={stageRef} className="sticky top-0 h-screen w-full overflow-hidden bg-black">
        {failed && <Still name="emergence" className="absolute inset-0" />}
        {live && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
            <EmergenceScene progress={progress} celsius={celsius} active={visible} onReady={onReady} onFail={onFail} />
          </div>
        )}

        <div data-cue="entrance" aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-10 h-[50vh] bg-gradient-to-b from-bg-primary via-black/70 to-transparent" />
        <div data-cue="exit" aria-hidden="true" className="invisible pointer-events-none absolute inset-x-0 -bottom-10 h-[38vh] bg-gradient-to-t from-bg-primary to-transparent" />

        <div className="pointer-events-none absolute inset-0 text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.85)]">
          <div data-cue="intro" aria-hidden="true" className="invisible absolute inset-x-0 -top-10 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-6 pb-28 pt-[calc(13vh+2.5rem)] text-center">
            <p className="mx-auto max-w-[20ch] text-balance font-sans text-[clamp(1.9rem,min(4.6vw,8vh),4.2rem)] font-light leading-[1.06] tracking-[-0.025em]">
              {t.intro}
            </p>
          </div>

          <Panel cue="heat" side="left">
            <div aria-hidden="true">
              <PanelHeading label={t.heatLabel} title={t.heatTitle} tone="text-[#ffb347]" />
              <PanelText>{t.heatDesc}</PanelText>
              <div className="mt-[min(1.5rem,2.4vh)] flex max-w-xs items-center gap-3 text-xs text-white/80">
                {t.cold}
                <span className="h-2 flex-1 rounded-full bg-[linear-gradient(to_right,#0b0724,#57106e,#bc3754,#f98e09,#fcffa4)]" />
                {t.hot}
              </div>
              <PointerHint mouse={t.heatHint} touch={t.heatHintTouch} />
            </div>
          </Panel>

          <Panel cue="molecules" side="right">
            <div aria-hidden="true">
              <PanelHeading label={t.moleculeLabel} title={t.moleculeTitle} tone="text-[#ffb347]" />
              <PanelText>{t.moleculeDesc}</PanelText>
            </div>
            <Range
              label={t.airTemperature}
              display={degrees}
              value={celsius}
              min={-150}
              max={600}
              step={10}
              onChange={setCelsius}
              className="mt-[min(1.5rem,2.4vh)] max-w-md"
            />
            <p aria-live="polite" className="mt-1 text-sm font-medium tabular-nums text-white">
              {reading}
            </p>
            <div aria-hidden="true">
              <PanelNote>{t.moleculeNote}</PanelNote>
            </div>
          </Panel>

          <div aria-hidden="true">
            <div data-cue="question" className="invisible absolute inset-x-0 -top-10 bg-gradient-to-b from-black/80 via-black/45 to-transparent px-6 pb-24 pt-[calc(11vh+2.5rem)] text-center">
              <p className="mx-auto max-w-[22ch] text-balance font-sans text-[clamp(1.7rem,min(4.2vw,7.4vh),3.8rem)] font-light leading-[1.06] tracking-[-0.025em]">
                {t.question}
              </p>
            </div>

            <Panel cue="links" side="left">
              <PanelHeading label={t.linkLabel} title={t.linkTitle} tone="text-accent-purple" />
              <PanelText>{t.linkDesc}</PanelText>
              <div className="mt-3">
                <PanelNote>{t.linkNote}</PanelNote>
              </div>
            </Panel>

            <Panel cue="fabric" side="right">
              <PanelHeading label={t.fabricLabel} title={t.fabricTitle} tone="text-accent-blue" />
              <PanelText>{t.fabricDesc}</PanelText>
              <PointerHint mouse={t.fabricHint} touch={t.fabricHintTouch} />
            </Panel>

            <div data-cue="weavers" className="invisible absolute inset-x-0 -top-10 bg-gradient-to-b from-black/85 via-black/60 to-transparent px-6 pb-28 pt-[calc(11vh+2.5rem)] text-center">
              <p className="mx-auto max-w-[24ch] text-balance font-sans text-[clamp(1.7rem,min(4.2vw,7.4vh),3.8rem)] font-light leading-[1.06] tracking-[-0.025em]">
                {t.weavers}
              </p>
              <p className="mx-auto mt-4 max-w-[46ch] text-balance text-[clamp(0.95rem,1.4vw,1.2rem)] leading-snug text-white/80">{t.weaversSub}</p>
            </div>
          </div>

          {failed && <MediaBadge kind="rendered" locale={locale} className="absolute bottom-24 left-4 hidden wide:inline-flex" />}
        </div>
      </div>
    </section>
  );
}
