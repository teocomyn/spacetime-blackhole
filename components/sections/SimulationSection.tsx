"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import StillNotice from "@/components/blackhole/StillNotice";
import { PanelNote, PanelText } from "@/components/cinematic/Panel";
import Range from "@/components/ui/Range";
import { useApp } from "@/context/AppContext";
import { useHasEntered, useIntersectionActive } from "@/hooks/useIntersectionActive";
import { useRayTracing } from "@/hooks/useRayTracing";
import { SIM_MODES } from "@/lib/constants";
import { useTranslation } from "@/lib/i18n";
import type { SimMode } from "@/lib/types";
import { heldTogether, sceneWeave } from "@/lib/weave";

const WeaveScene = dynamic(() => import("@/components/blackhole/WeaveScene"), { ssr: false });
const MassScene = dynamic(() => import("@/components/blackhole/MassScene"), { ssr: false });
const BridgeScene = dynamic(() => import("@/components/blackhole/BridgeScene"), { ssr: false });

/** Rayon de l'horizon d'un trou noir d'une masse solaire, en kilomètres : 2GM/c². */
const HORIZON_KM = 2.953;
const STILLS: Record<SimMode, string> = { entanglement: "emergence", blackhole: "hero", wormhole: "pont" };
const TONES: Record<SimMode, string> = { entanglement: "text-accent-blue", blackhole: "text-[#ffb347]", wormhole: "text-accent-purple" };

export default function SimulationSection() {
  const { locale, reducedMotion, reducedEffects } = useApp();
  const t = useTranslation(locale).simulation;
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [mode, setModeState] = useState<SimMode>("entanglement");
  const [bond, setBond] = useState(1);
  const [suns, setSuns] = useState(20);
  const [link, setLink] = useState(1);

  const able = useRayTracing();
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  const near = useIntersectionActive(sectionRef, 0, "400px 0px");
  const mounted = useHasEntered(near);
  const animate = !reducedMotion && !reducedEffects;

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("mode");
    // Ancien mode « décohérence » : c'est maintenant le même tissu, liens déjà coupés.
    if (wanted === "decoherence") setBond(0.3);
    else if (SIM_MODES.includes(wanted as SimMode)) setModeState(wanted as SimMode);
  }, []);

  // L'URL ne change que sur une action du visiteur, pour garder des liens propres.
  const setMode = useCallback((next: SimMode) => {
    setModeState(next);
    const url = new URL(window.location.href);
    url.searchParams.set("mode", next);
    window.history.replaceState({}, "", url.toString());
  }, []);

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const target = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: SIM_MODES.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = (target + SIM_MODES.length) % SIM_MODES.length;
    setMode(SIM_MODES[next]);
    tabRefs.current[next]?.focus();
  };

  const held = useMemo(() => (bond >= 1 ? 1 : heldTogether(sceneWeave().weave, bond)), [bond]);
  const percent = (value: number) => `${Math.round(value * 100)}${locale === "fr" ? " " : ""}%`;
  const current = t.modes[mode];
  const reading = {
    entanglement: (held > 0.9 ? t.whole : bond > 0.12 ? t.torn : t.dust).replace("{n}", percent(Math.max(held, 0.01))),
    blackhole: t.horizon.replace("{km}", String(Math.round(suns * HORIZON_KM))),
    wormhole: link > 0.45 ? t.bridgeOpen : link > 0.1 ? t.bridgeThin : t.bridgeBroken,
  }[mode];

  return (
    <section ref={sectionRef} id="simulation" className="relative w-full overflow-clip bg-black wide:min-h-screen">
      {/* Écran haut : la scène reste épinglée au-dessus des réglages. Écran large : elle occupe la droite. */}
      <div className="sticky top-0 z-20 h-[42vh] w-full wide:absolute wide:inset-y-0 wide:left-[34%] wide:z-0 wide:h-auto wide:w-[66%]">
        <div className="relative h-full wide:sticky wide:top-0 wide:h-screen">
        {able === false || failed ? (
          <StillNotice name={STILLS[mode]} />
        ) : (
          mounted &&
          able && (
            <>
              {mode === "entanglement" && <WeaveScene bond={bond} active={near} animate={animate} onFail={onFail} />}
              {mode === "blackhole" && <MassScene suns={suns} active={near} animate={animate} label={current.aria} onFail={onFail} />}
              {mode === "wormhole" && <BridgeScene link={link} active={near} animate={animate} label={current.aria} onFail={onFail} />}
            </>
          )
        )}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#050610,transparent_18%,transparent_78%,#000)] wide:bg-[linear-gradient(to_right,#000,transparent_34%),linear-gradient(to_bottom,#050610,transparent_14%,transparent_86%,#000)]" />
        </div>
      </div>

      <div className="relative z-10 px-6 pb-32 pt-2 text-white wide:pointer-events-none wide:flex wide:min-h-screen wide:w-[46%] wide:items-center wide:py-24 wide:pl-[max(6vw,5.5rem)] wide:pr-0">
        <div className="w-full wide:pointer-events-auto">
          <p className="text-sm font-semibold text-white/70">{t.kicker}</p>
          <h2 className="mt-1 font-sans text-[clamp(1.9rem,min(3.4vw,7vh),3.2rem)] font-light leading-[1.04] tracking-[-0.03em]">{t.title}</h2>

          <div role="tablist" aria-label={t.title} className="mt-6 flex flex-wrap gap-2">
            {SIM_MODES.map((id, index) => (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${id}`}
                tabIndex={mode === id ? 0 : -1}
                aria-selected={mode === id}
                aria-controls="lab-panel"
                onClick={() => setMode(id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
                className={`min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors ${
                  mode === id ? "border-white bg-white text-black" : "border-white/25 text-white/80 hover:border-white/60 hover:text-white"
                }`}
              >
                {t.modes[id].label}
              </button>
            ))}
          </div>

          <div id="lab-panel" role="tabpanel" aria-labelledby={`tab-${mode}`} className="mt-7 max-w-md wide:min-h-[21rem]">
            <p className={`text-sm font-semibold ${TONES[mode]}`}>{current.question}</p>
            <PanelText>{current.desc}</PanelText>
            {mode === "entanglement" && (
              <Range label={t.entanglement} display={percent(bond)} value={bond} min={0} max={1} step={0.01} onChange={setBond} className="mt-5" />
            )}
            {mode === "blackhole" && (
              <Range label={t.mass} display={t.suns.replace("{n}", String(suns))} value={suns} min={5} max={30} step={1} onChange={setSuns} className="mt-5" />
            )}
            {mode === "wormhole" && (
              <Range label={t.epr} display={percent(link)} value={link} min={0} max={1} step={0.01} onChange={setLink} className="mt-5" />
            )}
            <p aria-live="polite" className="mt-1 min-h-[2.8em] text-sm font-medium leading-snug text-white">
              {reading}
            </p>
            {mode === "entanglement" && (
              <button
                type="button"
                onClick={() => setBond(bond > 0.5 ? 0 : 1)}
                className="mb-4 mt-2 inline-flex min-h-[44px] items-center rounded-full bg-white px-5 text-sm font-semibold text-black transition-transform hover:scale-[1.03] active:scale-95"
              >
                {bond > 0.5 ? t.cut : t.rebuild}
              </button>
            )}
            <PanelNote>{current.note}</PanelNote>
          </div>
        </div>
      </div>
    </section>
  );
}
