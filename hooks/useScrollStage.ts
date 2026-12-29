"use client";

import { useEffect, type MutableRefObject, type RefObject } from "react";
import { TALL } from "@/lib/conflictTimeline";

/** Apparition et disparition d'un élément : [début, plein, plein, fin], en avancement du défilement. */
export type Cue = readonly [number, number, number, number];
export type StageFrame = { p: number; now: number; width: number; height: number; tall: boolean };

export const smooth = (x: number) => x * x * (3 - 2 * x);
export const clamp = (x: number) => Math.min(Math.max(x, 0), 1);

interface Options {
  section: RefObject<HTMLElement>;
  stage: RefObject<HTMLElement>;
  cues: Readonly<Record<string, Cue>>;
  enabled: boolean;
  /** Avancement lissé dans la section, partagé avec la scène 3D. */
  progress: MutableRefObject<number>;
  /** Appelé au démarrage ; la fonction renvoyée est exécutée à chaque image. Garder la même référence. */
  prepare?: (stage: HTMLElement) => (frame: StageFrame) => void;
}

/** Séquence pilotée par le défilement : les textes sont placés directement, sans rendu React à chaque image. */
export function useScrollStage({ section, stage, cues, enabled, progress, prepare }: Options) {
  useEffect(() => {
    const sectionEl = section.current;
    const stageEl = stage.current;
    if (!enabled || !sectionEl || !stageEl) return;

    const elements = Array.from(stageEl.querySelectorAll<HTMLElement>("[data-cue]"));
    const extra = prepare?.(stageEl);
    let raf = 0;
    let last = 0;
    let settled = false;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      const rect = sectionEl.getBoundingClientRect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const goal = -rect.top / Math.max(rect.height - height, 1);
      // Première image, ou saut par une ancre : pas de rattrapage visible à travers toute la séquence.
      if (!settled || Math.abs(goal - progress.current) > 0.5) progress.current = goal;
      else progress.current += (goal - progress.current) * (1 - Math.exp(-delta * 8));
      settled = true;
      const p = progress.current;

      for (const el of elements) {
        const [a, b, c, d] = cues[el.dataset.cue ?? ""];
        const shown = p < b ? smooth(clamp((p - a) / (b - a))) : 1 - smooth(clamp((p - c) / (d - c)));
        el.style.opacity = shown.toFixed(3);
        el.style.visibility = shown < 0.01 ? "hidden" : "visible";
        // data-steady : fondu sur place, pour un calque plein écran.
        if (el.dataset.steady === undefined) el.style.transform = `translate3d(0, ${((1 - shown) * (p < b ? 34 : -34)).toFixed(1)}px, 0)`;
      }
      extra?.({ p, now, width, height, tall: width / height < TALL });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [section, stage, cues, enabled, progress, prepare]);
}
