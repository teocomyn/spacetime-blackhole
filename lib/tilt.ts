"use client";

// Inclinaison du téléphone, normalisée de -1 à 1 autour de la position tenue au départ.
// Lue uniquement dans le navigateur : rien n'est enregistré ni envoyé.
export const tilt = { x: 0, y: 0, active: false };

type OrientationWithPermission = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

let started = false;
let origin: { beta: number; gamma: number } | null = null;

const isTouch = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
const api = () => (typeof DeviceOrientationEvent === "undefined" ? null : (DeviceOrientationEvent as OrientationWithPermission));

/** iOS demande un accord explicite, donné par un geste. Les autres téléphones n'en ont pas besoin. */
export function tiltNeedsPermission() {
  return isTouch() && typeof api()?.requestPermission === "function";
}

export function startTilt() {
  if (started || !isTouch() || !api()) return;
  started = true;
  window.addEventListener(
    "deviceorientation",
    (event) => {
      if (event.beta === null || event.gamma === null) return;
      origin ??= { beta: event.beta, gamma: event.gamma };
      // L'origine suit lentement la main : l'effet revient au centre si la tenue change.
      origin.beta += (event.beta - origin.beta) * 0.004;
      origin.gamma += (event.gamma - origin.gamma) * 0.004;
      tilt.x = Math.max(-1, Math.min(1, (event.gamma - origin.gamma) / 28));
      tilt.y = Math.max(-1, Math.min(1, (event.beta - origin.beta) / 28));
      tilt.active = true;
    },
    { passive: true }
  );
  window.addEventListener("orientationchange", () => {
    origin = null;
  });
}

export async function requestTilt(): Promise<boolean> {
  try {
    const answer = await api()?.requestPermission?.();
    if (answer !== "granted") return false;
    startTilt();
    return true;
  } catch {
    return false;
  }
}
