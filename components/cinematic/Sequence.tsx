"use client";

import { useRef, type CSSProperties, type ComponentType, type ReactNode } from "react";
import type { SceneProps } from "@/components/blackhole/StageScene";
import Still from "@/components/blackhole/Still";
import MediaBadge, { type MediaKind } from "@/components/topic/MediaBadge";
import { useApp } from "@/context/AppContext";
import { useLiveScene } from "@/hooks/useLiveScene";
import { useScrollStage, type Cue, type StageFrame } from "@/hooks/useScrollStage";

interface Props {
  /** Durée du défilement, en hauteurs d'écran. */
  screens: number;
  cues: Readonly<Record<string, Cue>>;
  Scene: ComponentType<SceneProps>;
  /** Image affichée si la scène ne peut pas être calculée. */
  still: string;
  kind: MediaKind;
  /** Textes de la séquence, marqués par `data-cue`. */
  children: ReactNode;
  /** Même contenu, en texte simple : lu par les lecteurs d'écran, et affiché seul si la scène est désactivée. */
  text: ReactNode;
  /** Hauteur réservée sous les textes sur un écran étroit, pour le badge et les boutons. */
  footer?: string;
  /** Garder la même référence d'un rendu à l'autre. */
  prepare?: (stage: HTMLElement) => (frame: StageFrame) => void;
}

/** Séquence 3D pilotée par le défilement, sur toute la largeur d'une page de contenu. */
export default function Sequence({ screens, cues, Scene, still, kind, children, text, footer = "6rem", prepare }: Props) {
  const { locale } = useApp();
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progress = useRef(-0.2);
  const scene = useLiveScene(sectionRef);
  useScrollStage({ section: sectionRef, stage: stageRef, cues, enabled: scene.moving && scene.near, progress, prepare });

  if (!scene.moving) {
    return (
      <div ref={sectionRef} className="breakout not-prose">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-black sm:aspect-[21/9]">
          <Still name={still} className="absolute inset-0" />
          <MediaBadge kind="rendered" locale={locale} className="absolute bottom-3 left-3" />
        </div>
        <div className="mt-8">{text}</div>
      </div>
    );
  }

  return (
    <div ref={sectionRef} className="not-prose relative left-1/2 my-20 w-screen -translate-x-1/2" style={{ height: `${screens * 100}vh` }}>
      <div className="sr-only">{text}</div>
      <div ref={stageRef} className="sticky top-0 h-screen w-full overflow-hidden bg-black" style={{ "--panel-bottom": footer } as CSSProperties}>
        {scene.failed && <Still name={still} className="absolute inset-0" />}
        {scene.live && (
          <div className={`absolute inset-0 transition-opacity duration-700 ${scene.ready ? "opacity-100" : "opacity-0"}`}>
            <Scene progress={progress} active={scene.visible} onReady={scene.onReady} onFail={scene.onFail} />
          </div>
        )}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[22vh] bg-gradient-to-b from-bg-primary to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[14vh] bg-gradient-to-t from-bg-primary to-transparent" />
        <div className="pointer-events-none absolute inset-0 text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.85)]">{children}</div>
        <MediaBadge kind={scene.failed ? "rendered" : kind} locale={locale} className="pointer-events-none absolute bottom-4 left-4" />
      </div>
    </div>
  );
}

/** Phrase seule, au centre, en ouverture ou en conclusion d'une séquence. */
export function Statement({ cue, title, children, place = "top" }: { cue: string; title: string; children?: ReactNode; place?: "top" | "center" }) {
  return (
    <div
      data-cue={cue}
      aria-hidden="true"
      className={`invisible absolute inset-x-0 px-6 text-center ${
        place === "top" ? "-top-10 bg-gradient-to-b from-black/85 via-black/50 to-transparent pb-28 pt-[calc(14vh+2.5rem)]" : "inset-y-0 flex flex-col items-center justify-center"
      }`}
    >
      <p className="mx-auto max-w-[20ch] text-balance font-sans text-[clamp(2rem,min(5vw,9vh),4.6rem)] font-light leading-[1.02] tracking-[-0.03em]">{title}</p>
      {children && <div className="mx-auto mt-4 max-w-[48ch] text-balance text-[clamp(0.95rem,1.3vw,1.15rem)] leading-snug text-white/80">{children}</div>}
    </div>
  );
}

/** Tableau de bord : chaque valeur est écrite directement dans `data-read` à chaque image. */
export function Dashboard({ cue, items }: { cue: string; items: readonly (readonly [string, string])[] }) {
  return (
    <dl
      data-cue={cue}
      aria-hidden="true"
      className="invisible absolute inset-x-0 top-[4.75rem] mx-auto grid w-full max-w-3xl grid-cols-[1.45fr_1.1fr_1fr] items-end gap-3 px-6 wide:bottom-9 wide:top-auto wide:grid-cols-3 wide:gap-8 short:hidden"
    >
      {items.map(([key, label]) => (
        <div key={key} className="wide:text-center">
          <dt className="text-xs leading-tight text-white/70 wide:text-sm">{label}</dt>
          <dd data-read={key} className="mt-1 whitespace-nowrap font-sans text-[clamp(0.95rem,2.1vw,1.7rem)] font-light tabular-nums tracking-[-0.01em] text-white" />
        </div>
      ))}
    </dl>
  );
}

/** Écrit les valeurs d'un `Dashboard`, sans toucher au DOM quand rien ne change. */
export function dashboardWriter(stage: HTMLElement) {
  const cells = new Map(Array.from(stage.querySelectorAll<HTMLElement>("[data-read]"), (el) => [el.dataset.read ?? "", el]));
  return (values: Record<string, string>) => {
    for (const [key, value] of Object.entries(values)) {
      const cell = cells.get(key);
      if (cell && cell.textContent !== value) cell.textContent = value;
    }
  };
}
