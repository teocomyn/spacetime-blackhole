"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback } from "react";
import { Panel, PanelHeading, PanelNote, PanelText } from "@/components/cinematic/Panel";
import Sequence, { Dashboard, Statement, dashboardWriter } from "@/components/cinematic/Sequence";
import { useApp, type Locale } from "@/context/AppContext";
import type { StageFrame } from "@/hooks/useScrollStage";
import { VANISH, massAt } from "@/lib/evaporationTimeline";
import { evaporationTimeSeconds, formatDuration, formatNumber, formatTemperature, hawkingTemperature } from "@/lib/physics";
import { pagePath } from "@/lib/routes";

const EvaporationScene = dynamic(() => import("@/components/blackhole/EvaporationScene"), { ssr: false });

const CUES = {
  opening: [-0.1, 0, 0.08, 0.12],
  sun: [0.15, 0.19, 0.25, 0.28],
  balance: [0.33, 0.37, 0.44, 0.47],
  mountain: [0.53, 0.57, 0.63, 0.66],
  last: [0.72, 0.755, 0.815, 0.84],
  dashboard: [0.13, 0.17, 0.85, 0.87],
  closing: [0.92, 0.96, 2, 3],
} as const;

const TEXT = {
  fr: {
    opening: "Un trou noir finit par fondre.",
    openingSub: "D'abord avec une lenteur infinie, puis d'un seul coup. Descendez pour accélérer le temps.",
    read: { mass: "Masse", heat: "Température", left: "Temps qu'il lui reste" },
    none: "0",
    steps: [
      { cue: "sun", side: "left", label: "Une masse solaire", title: "Plus froid que le vide.", text: "Un trou noir de la masse du Soleil est à quelques cent-millionièmes de degré du zéro absolu. L'espace qui l'entoure, à 2,7 degrés, est plus chaud que lui : aujourd'hui, il gagne plus d'énergie qu'il n'en perd.", note: "" },
      { cue: "balance", side: "left", label: "Un peu plus de la moitié de la Lune", title: "L'équilibre.", text: "Ici, le trou noir est aussi chaud que l'espace autour. Il mesure un peu plus d'un dixième de millimètre : un grain de sable fin. Plus léger que cela, il perd plus qu'il ne reçoit.", note: "" },
      { cue: "mountain", side: "right", label: "Une petite montagne", title: "Une fournaise minuscule.", text: "Mille milliards de kilos dans un volume à peine plus gros qu'un proton, à plus de cent milliards de degrés. De tels trous noirs sont peut-être nés juste après le Big Bang. On les cherche encore.", note: "" },
      { cue: "last", side: "left", label: "228 tonnes", title: "La dernière seconde.", text: "Plus il maigrit, plus il chauffe. Plus il chauffe, plus il maigrit vite. Sa dernière seconde libère l'énergie de plusieurs millions de bombes d'une mégatonne.", note: "Calcul avec les seuls photons : les autres particules hâteraient encore la fin." },
    ],
    closing: "Et ensuite, plus rien ?",
    closingSub: "Où est passé tout ce qui était tombé dedans ? Personne ne le sait vraiment.",
    cta: "Le paradoxe de l'information",
    note: "La taille à l'écran n'est pas à l'échelle. La couleur suit l'ordre des températures, pas leur valeur.",
  },
  en: {
    opening: "A black hole eventually melts away.",
    openingSub: "Endlessly slowly at first, then all at once. Scroll down to speed up time.",
    read: { mass: "Mass", heat: "Temperature", left: "Time it has left" },
    none: "0",
    steps: [
      { cue: "sun", side: "left", label: "One solar mass", title: "Colder than empty space.", text: "A black hole with the Sun's mass sits a few hundred-millionths of a degree above absolute zero. The space around it, at 2.7 degrees, is warmer: today it gains more energy than it loses.", note: "" },
      { cue: "balance", side: "left", label: "A little over half the Moon", title: "In balance.", text: "Here the black hole is exactly as warm as the space around it. It is a little over a tenth of a millimetre across: a fine grain of sand. Any lighter, and it loses more than it receives.", note: "" },
      { cue: "mountain", side: "right", label: "A small mountain", title: "A tiny furnace.", text: "A trillion kilograms in a volume barely larger than a proton, at over a hundred billion degrees. Black holes like this may have formed right after the Big Bang. The search goes on.", note: "" },
      { cue: "last", side: "left", label: "228 tonnes", title: "The last second.", text: "The thinner it gets, the hotter it gets. The hotter it gets, the faster it shrinks. Its last second releases the energy of several million one-megaton bombs.", note: "Computed with photons only: other particles would hasten the end even more." },
    ],
    closing: "And then, nothing?",
    closingSub: "Where did everything that fell in go? Nobody really knows.",
    cta: "The information paradox",
    note: "The size on screen is not to scale. The colour follows the order of the temperatures, not their value.",
  },
} as const;

const TONES = ["text-[#ff8a5c]", "text-[#ffb347]", "text-[#ffe9b0]", "text-[#bcd6ff]"];

const formatMass = (kg: number, locale: Locale) =>
  kg < 1e7 ? `${formatNumber(kg / 1000, locale)} ${locale === "fr" ? "tonnes" : "tonnes"}` : `${formatNumber(kg, locale)} kg`;

export default function EvaporationSequence() {
  const { locale } = useApp();
  const t = TEXT[locale];

  const prepare = useCallback(
    (stage: HTMLElement) => {
      const write = dashboardWriter(stage);
      return ({ p }: StageFrame) => {
        const mass = massAt(p);
        write(
          p >= VANISH
            ? { mass: t.none, heat: "", left: t.none }
            : { mass: formatMass(mass, locale), heat: formatTemperature(hawkingTemperature(mass), locale), left: formatDuration(evaporationTimeSeconds(mass), locale) }
        );
      };
    },
    [locale, t]
  );

  const cta = (
    <Link
      href={pagePath("paradox", locale)}
      className="pointer-events-auto mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-black transition-transform [text-shadow:none] hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95"
    >
      {t.cta} <span aria-hidden="true">→</span>
    </Link>
  );

  return (
    <Sequence
      screens={6.5}
      cues={CUES}
      Scene={EvaporationScene}
      still="hawking"
      kind="artistic"
      prepare={prepare}
      text={
        <>
          <dl className="grid gap-8 sm:grid-cols-2">
            {t.steps.map((step) => (
              <div key={step.cue}>
                <dt className="font-sans text-2xl font-light text-white">
                  {step.label}
                  {locale === "fr" ? " : " : ": "}
                  {step.title.charAt(0).toLowerCase() + step.title.slice(1)}
                </dt>
                <dd className="mt-2 leading-relaxed text-text-secondary">
                  {step.text} {step.note}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 leading-relaxed text-text-secondary">
            {t.closing} {t.closingSub}
          </p>
        </>
      }
    >
      <Statement cue="opening" title={t.opening}>
        {t.openingSub}
      </Statement>
      {t.steps.map((step, i) => (
        <Panel key={step.cue} cue={step.cue} side={step.side}>
          <div aria-hidden="true">
            <PanelHeading label={step.label} title={step.title} tone={TONES[i]} />
            <PanelText>{step.text}</PanelText>
            <div className="mt-3">
              <PanelNote>{step.note || t.note}</PanelNote>
            </div>
          </div>
        </Panel>
      ))}
      <Dashboard cue="dashboard" items={Object.entries(t.read)} />
      <div data-cue="closing" className="invisible absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <p aria-hidden="true" className="max-w-[20ch] text-balance font-sans text-[clamp(2rem,min(5vw,9vh),4.6rem)] font-light leading-[1.02] tracking-[-0.03em]">
          {t.closing}
        </p>
        <p aria-hidden="true" className="mt-4 max-w-[48ch] text-balance text-[clamp(0.95rem,1.3vw,1.15rem)] text-white/80">
          {t.closingSub}
        </p>
        {cta}
      </div>
    </Sequence>
  );
}
