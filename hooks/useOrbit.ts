"use client";

import { useEffect, useRef, type RefObject } from "react";

export type Orbit = { azimuth: number; elevation: number };

const LIMIT = 1.45;

/**
 * Rotation de la caméra à la souris, au doigt (geste horizontal, la page reste défilable) et aux flèches du clavier.
 * Renvoie une référence lue à chaque image, sans rendu React.
 */
export function useOrbit(ref: RefObject<HTMLElement | null>, initial: Orbit, onChange?: () => void) {
  const orbit = useRef<Orbit & { va: number; ve: number; dragging: boolean }>({ ...initial, va: 0, ve: 0, dragging: false });
  const notify = useRef(onChange);
  notify.current = onChange;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last: { x: number; y: number } | null = null;

    const turn = (da: number, de: number) => {
      const o = orbit.current;
      o.azimuth += da;
      o.elevation = Math.max(-LIMIT, Math.min(LIMIT, o.elevation + de));
      o.va = da;
      o.ve = de;
      notify.current?.();
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      last = { x: e.clientX, y: e.clientY };
      orbit.current.dragging = true;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!last) return;
      turn(-(e.clientX - last.x) * 0.006, (e.clientY - last.y) * 0.005);
      last = { x: e.clientX, y: e.clientY };
    };
    const up = () => {
      last = null;
      orbit.current.dragging = false;
    };
    const key = (e: KeyboardEvent) => {
      const step = 0.12;
      if (e.key === "ArrowLeft") turn(-step, 0);
      else if (e.key === "ArrowRight") turn(step, 0);
      else if (e.key === "ArrowUp") turn(0, step);
      else if (e.key === "ArrowDown") turn(0, -step);
      else return;
      e.preventDefault();
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("keydown", key);
    };
  }, [ref]);

  return orbit;
}

/** Inertie après un geste, à appeler à chaque image. */
export function coast(orbit: Orbit & { va: number; ve: number; dragging: boolean }) {
  if (orbit.dragging) return;
  orbit.azimuth += orbit.va;
  orbit.elevation = Math.max(-LIMIT, Math.min(LIMIT, orbit.elevation + orbit.ve));
  orbit.va *= 0.92;
  orbit.ve *= 0.92;
}
