"use client";

import { useEffect, useRef } from "react";
import { RayEngine, type PointsLayer, type Uniforms } from "@/lib/render/engine";
import { QUALITY_LEVELS, QualityGovernor, defaultQuality } from "@/lib/render/quality";

export type FrameInfo = { delta: number; time: number; width: number; height: number; fps: number };

interface Props {
  fragment: string;
  /** Nuage de points facultatif ; garder la même référence d'un rendu à l'autre. */
  points?: PointsLayer;
  /** Faux : le rendu est en pause (section hors écran). */
  active: boolean;
  /** Faux : une image est calculée seulement quand `version` change ou que la taille change. */
  animate: boolean;
  frame: (info: FrameInfo) => Uniforms;
  bloom?: number;
  exposure?: number;
  version?: unknown;
  onReady?: () => void;
  onFail?: () => void;
  className?: string;
}

/** Toile WebGL plein cadre : boucle de rendu, qualité adaptative, compilation en arrière-plan. */
export default function RayCanvas({ fragment, points, active, animate, frame, bloom = 0.34, exposure, version, onReady, onFail, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({ active, animate, frame, onReady, onFail, dirty: true });
  Object.assign(state.current, { active, animate, frame, onReady, onFail });

  useEffect(() => {
    state.current.dirty = true;
  }, [version, animate, active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let engine: RayEngine;
    try {
      engine = new RayEngine(canvas, { fragment, points, bloom, exposure });
    } catch {
      state.current.onFail?.();
      return;
    }
    const { initial, ceiling } = defaultQuality();
    const quality = new QualityGovernor(initial, ceiling);
    let raf = 0;
    let last = 0;
    let time = 0;
    let fps = 60;
    let started = false;
    let stopped = false;
    const size = { width: canvas.clientWidth, height: canvas.clientHeight };

    const fail = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      state.current.onFail?.();
    };

    const applySize = () => {
      if (size.width < 2 || size.height < 2) return;
      // Image fixe : pas de contrainte de fluidité, on calcule directement en haute définition.
      const scale = state.current.animate ? quality.scaleFor(size.width, size.height) : QUALITY_LEVELS[3].scale;
      engine.resize(size.width, size.height, scale, window.devicePixelRatio || 1);
      state.current.dirty = true;
    };

    const tick = (now: number) => {
      if (stopped) return;
      raf = requestAnimationFrame(tick);
      const s = state.current;
      if (!s.active || (!s.animate && !s.dirty) || size.width < 2) {
        last = 0;
        return;
      }
      try {
        if (!engine.ready()) return;
        const delta = last ? (now - last) / 1000 : 0;
        last = now;
        const step = Math.min(delta, 0.1);
        if (s.animate) time += step;
        if (delta > 0) fps += (1 / delta - fps) * 0.08;
        const steps = s.animate ? quality.steps : QUALITY_LEVELS[4].steps;
        engine.render({ uTime: time, uMaxSteps: steps, ...s.frame({ delta: step, time, width: size.width, height: size.height, fps }) });
        s.dirty = false;
        if (!started) {
          started = true;
          s.onReady?.();
        }
        if (s.animate && delta > 0 && quality.sample(delta)) applySize();
      } catch (error) {
        console.error(error);
        fail();
      }
    };

    const observer = new ResizeObserver(([entry]) => {
      size.width = entry.contentRect.width;
      size.height = entry.contentRect.height;
      applySize();
    });
    observer.observe(canvas);
    applySize();
    const onLost = (event: Event) => {
      event.preventDefault();
      fail();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    raf = requestAnimationFrame(tick);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      engine.dispose();
    };
  }, [fragment, points, bloom, exposure]);

  return <canvas ref={canvasRef} className={className ?? "block h-full w-full"} aria-hidden="true" />;
}
