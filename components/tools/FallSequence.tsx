"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { Panel, PanelHeading, PanelNote, PanelText } from "@/components/cinematic/Panel";
import Sequence, { Dashboard, Statement, dashboardWriter } from "@/components/cinematic/Sequence";
import { useApp, type Locale } from "@/context/AppContext";
import { clamp, type StageFrame } from "@/hooks/useScrollStage";
import { distanceAt } from "@/lib/fallTimeline";
import { G, SOLAR_MASS, formatDuration, formatLength, formatNumber, maxProperTimeToSingularity, schwarzschildRadius, tidalAccelerationAtHorizon, tidalRadius } from "@/lib/physics";

const FallScene = dynamic(() => import("@/components/blackhole/FallScene"), { ssr: false });

type Kind = "stellar" | "supermassive";
const KINDS = ["supermassive", "stellar"] as const;
const MASSES: Record<Kind, number> = { stellar: 10 * SOLAR_MASS, supermassive: 4.3e6 * SOLAR_MASS };
const BODY = 2;
const EARTH_GRAVITY = 9.81;

const CUES = {
  opening: [-0.1, 0, 0.06, 0.1],
  far: [0.13, 0.17, 0.24, 0.27],
  tide: [0.31, 0.35, 0.45, 0.49],
  freeze: [0.54, 0.58, 0.66, 0.69],
  horizon: [0.73, 0.77, 0.84, 0.87],
  dashboard: [0.1, 0.14, 0.85, 0.88],
  dark: [0.87, 0.92, 2, 3],
  centre: [0.91, 0.95, 2, 3],
} as const;

function numbers(kind: Kind, locale: Locale) {
  const mass = MASSES[kind];
  const horizon = schwarzschildRadius(mass);
  const spaghetti = tidalRadius(mass, BODY, 1000);
  return {
    horizon: formatLength(horizon, locale),
    spaghetti: formatLength(spaghetti, locale),
    ratio: formatNumber(spaghetti / horizon, locale, 2),
    tide: formatNumber(tidalAccelerationAtHorizon(mass, BODY) / EARTH_GRAVITY, locale, 2),
    inside: formatDuration(maxProperTimeToSingularity(mass), locale),
  };
}

type Numbers = ReturnType<typeof numbers>;

const TEXT = {
  fr: {
    toggle: "Dans quel trou noir tomber ?",
    stellar: { name: "Un petit", detail: "10 Soleils" },
    supermassive: { name: "Un géant", detail: "Sgr A*" },
    read: { distance: "Distance du centre", tide: "Écart de force, tête-pieds", time: "Une heure ici, vue de loin" },
    opening: "Vous tombez.",
    openingSub: "Choisissez votre trou noir, puis descendez.",
    far: {
      label: "Encore loin",
      title: "Le ciel se tord.",
      text: (n: Numbers) => `L'horizon ne mesure que ${n.horizon} de rayon, mais il déforme déjà tout le décor. Vous voyez l'arrière du disque par-dessus le trou noir : sa lumière en a fait le tour.`,
    },
    tide: {
      stellar: {
        title: "Étiré en spaghetti.",
        text: (n: Numbers) => `Vos pieds, plus proches, tombent plus vite que votre tête. Dès ${n.spaghetti} du centre, soit ${n.ratio} fois le rayon de l'horizon, l'écart dépasse 100 fois votre poids. Votre voyage s'est arrêté bien avant cette image.`,
      },
      supermassive: {
        title: "Rien de spécial.",
        text: (n: Numbers) => `L'horizon d'un géant est si loin du centre que vos pieds et votre tête sont attirés presque pareil. Même à l'horizon, l'écart n'est que de ${n.tide} g : vous ne sentez rien.`,
      },
      label: "Les marées",
      note: "Silhouette illustrative, étirement réduit pour tenir à l'écran.",
    },
    freeze: {
      label: "Vu de loin",
      title: "Vous vous figez.",
      text: () => "Un ami resté à distance voit votre montre ralentir, votre image rougir, puis s'arrêter au bord. Il ne vous verra jamais entrer. Pour vous, la montre bat normalement.",
    },
    horizon: {
      label: "L'horizon",
      title: "Aucun choc.",
      text: () => "Ni bruit, ni mur, ni panneau : vous passez sans le savoir. Tout le ciel se resserre en un rond de lumière, juste derrière vous.",
      note: "Image calculée pour un observateur qui reste immobile à chaque distance. En chute libre, le ciel paraîtrait un peu moins resserré.",
    },
    centre: (n: Numbers) => `Il vous reste au plus ${n.inside}.`,
    centreSub: "À l'intérieur, le centre n'est plus un endroit devant vous. C'est un moment de votre avenir, comme demain matin : aucune fusée ne permet de l'éviter.",
  },
  en: {
    toggle: "Which black hole do you fall into?",
    stellar: { name: "A small one", detail: "10 Suns" },
    supermassive: { name: "A giant", detail: "Sgr A*" },
    read: { distance: "Distance from the centre", tide: "Head-to-feet difference in pull", time: "One hour here, seen from afar" },
    opening: "You are falling.",
    openingSub: "Choose your black hole, then scroll down.",
    far: {
      label: "Still far away",
      title: "The sky bends.",
      text: (n: Numbers) => `The horizon is only ${n.horizon} in radius, yet it already warps the whole scene. You can see the back of the disk above the black hole: its light has gone around it.`,
    },
    tide: {
      stellar: {
        title: "Stretched like spaghetti.",
        text: (n: Numbers) => `Your feet, being closer, fall faster than your head. From ${n.spaghetti} out, ${n.ratio} times the horizon radius, the difference exceeds 100 times your weight. Your journey ended long before this picture.`,
      },
      supermassive: {
        title: "Nothing special.",
        text: (n: Numbers) => `A giant's horizon is so far from its centre that your feet and your head are pulled almost equally. Even at the horizon, the difference is only ${n.tide} g: you feel nothing.`,
      },
      label: "The tides",
      note: "Illustrative figure, stretched less than in reality to fit the screen.",
    },
    freeze: {
      label: "Seen from afar",
      title: "You freeze.",
      text: () => "A friend watching from a distance sees your watch slow down, your image redden, then stop at the edge. They will never see you go in. For you, the watch ticks normally.",
    },
    horizon: {
      label: "The horizon",
      title: "No bump.",
      text: () => "No sound, no wall, no sign: you go through without knowing. The whole sky shrinks into a disc of light, right behind you.",
      note: "Picture computed for an observer hovering at each distance. In free fall, the sky would look slightly less squeezed.",
    },
    centre: (n: Numbers) => `You have at most ${n.inside} left.`,
    centreSub: "Inside, the centre is no longer a place ahead of you. It is a moment in your future, like tomorrow morning: no rocket can avoid it.",
  },
} as const;

/** « 1 h 07 min », ou « 1 jour 3 h » : durée courte, lisible d'un coup d'œil. */
function clockTime(hours: number, locale: Locale) {
  const minutes = Math.round(hours * 60);
  const space = "\u00a0";
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  return locale === "fr" ? `${h}${space}h${space}${m}${space}min` : `${h}${space}h${space}${m}${space}min`;
}

function Silhouette({ stellar, head, feet }: { stellar: boolean; head: string; feet: string }) {
  const arrow = (y: number, length: number) => <path d={`M78 ${y}v${length}m-5 -6l5 6l5 -6`} fill="none" stroke="#ffb347" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <div
      data-cue="tide"
      data-steady=""
      aria-hidden="true"
      className="invisible absolute left-1/2 top-[8.5rem] -translate-x-1/2 wide:left-[26%] wide:top-1/2 wide:-translate-y-1/2"
    >
      <svg viewBox="0 0 130 170" className="h-[clamp(120px,24vh,230px)] w-auto overflow-visible" role="presentation">
        <g data-body style={{ transformOrigin: "40px 85px", transition: "transform 0.35s ease-out" }} fill="none" stroke="#fff" strokeLinecap="round">
          <circle cx="40" cy="16" r="11" fill="#fff" stroke="none" />
          <path d="M40 42v36" strokeWidth="20" />
          <path d="M28 40l-9 40M52 40l9 40" strokeWidth="7" />
          <path d="M35 86l-3 64M45 86l3 64" strokeWidth="9" />
        </g>
        {arrow(10, stellar ? 14 : 26)}
        {arrow(112, stellar ? 46 : 26)}
        <text x="90" y="24" fontSize="11" fill="#fff" fillOpacity="0.8">
          {head}
        </text>
        <text x="90" y="138" fontSize="11" fill="#fff" fillOpacity="0.8">
          {feet}
        </text>
      </svg>
    </div>
  );
}

export default function FallSequence() {
  const { locale } = useApp();
  const t = TEXT[locale];
  const [kind, setKind] = useState<Kind>("supermassive");
  const n = numbers(kind, locale);
  const tide = t.tide[kind];

  const prepare = useCallback(
    (stage: HTMLElement) => {
      const write = dashboardWriter(stage);
      const body = stage.querySelector<SVGGElement>("[data-body]");
      const mass = MASSES[kind];
      const horizon = schwarzschildRadius(mass);
      return ({ p }: StageFrame) => {
        const r = distanceAt(p) * horizon;
        const pull = (2 * G * mass * BODY) / r ** 3 / EARTH_GRAVITY;
        write({
          distance: formatLength(r, locale),
          tide: `${formatNumber(pull, locale, 2)} g`,
          time: clockTime(1 / Math.sqrt(1 - horizon / r), locale),
        });
        const stretch = kind === "stellar" ? 1.15 + 0.5 * clamp((p - 0.33) / 0.12) : 1;
        if (body) body.style.transform = `scale(${(1 / stretch ** 1.6).toFixed(3)}, ${stretch.toFixed(3)})`;
      };
    },
    [kind, locale]
  );

  const blocks = [
    { title: t.far.title, text: t.far.text(n) },
    ...KINDS.map((k) => ({ title: `${t[k].name} (${t[k].detail})${locale === "fr" ? " : " : ": "}${t.tide[k].title}`, text: t.tide[k].text(numbers(k, locale)) })),
    { title: t.freeze.title, text: t.freeze.text() },
    { title: t.horizon.title, text: `${t.horizon.text()} ${t.horizon.note}` },
    { title: t.centre(n), text: t.centreSub },
  ];

  return (
    <Sequence
      screens={6.5}
      cues={CUES}
      Scene={FallScene}
      still="chute"
      kind="computed"
      footer="10.5rem"
      prepare={prepare}
      text={
        <dl className="grid gap-8 sm:grid-cols-2">
          {blocks.map((block) => (
            <div key={block.title}>
              <dt className="font-sans text-2xl font-light text-white">{block.title}</dt>
              <dd className="mt-2 leading-relaxed text-text-secondary">{block.text}</dd>
            </div>
          ))}
        </dl>
      }
    >
      <Statement cue="opening" title={t.opening}>
        {t.openingSub}
      </Statement>
      <Silhouette stellar={kind === "stellar"} head={locale === "fr" ? "tête" : "head"} feet={locale === "fr" ? "pieds" : "feet"} />
      {(
        [
          ["far", "left", "text-[#ffb347]", t.far.title, t.far.text(n), t.far.label, ""],
          ["tide", "right", "text-[#ffb347]", tide.title, tide.text(n), t.tide.label, t.tide.note],
          ["freeze", "left", "text-[#ff8a5c]", t.freeze.title, t.freeze.text(), t.freeze.label, ""],
          ["horizon", "right", "text-accent-blue", t.horizon.title, t.horizon.text(), t.horizon.label, t.horizon.note],
        ] as const
      ).map(([cue, side, tone, title, text, label, note]) => (
        <Panel key={cue} cue={cue} side={side}>
          <div aria-hidden="true">
            <PanelHeading label={label} title={title} tone={tone} />
            <PanelText>{text}</PanelText>
            {note && (
              <div className="mt-3">
                <PanelNote>{note}</PanelNote>
              </div>
            )}
          </div>
        </Panel>
      ))}
      <div data-cue="dark" data-steady="" className="invisible absolute inset-0 bg-black" />
      <Statement cue="centre" title={t.centre(n)} place="center">
        {t.centreSub}
      </Statement>
      <Dashboard cue="dashboard" items={Object.entries(t.read)} />
      <div
        role="radiogroup"
        aria-label={t.toggle}
        className="pointer-events-auto absolute bottom-[3.4rem] left-4 flex rounded-full border border-white/20 bg-black/60 p-1 text-sm backdrop-blur-md [text-shadow:none] wide:bottom-auto wide:left-auto wide:right-6 wide:top-20 short:!bottom-3 short:!top-auto"
      >
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={kind === k}
            onClick={() => setKind(k)}
            className={`min-h-[44px] rounded-full px-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${kind === k ? "bg-white text-black" : "text-white/80 hover:text-white"}`}
          >
            {t[k].name} <span className={`max-sm:sr-only ${kind === k ? "text-black/65" : "text-white/60"}`}>{t[k].detail}</span>
          </button>
        ))}
      </div>
    </Sequence>
  );
}
