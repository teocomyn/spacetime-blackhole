import { C, G, SOLAR_MASS } from "@/lib/physics";

// Modèle simplifié de GW150914, partagé par le son et par la scène 3D : les deux suivent la même horloge.
const CHIRP_MASS = 30;
export const F_START = 35;
export const F_PEAK = 150;
const F_RINGDOWN = 250;
const RINGDOWN_DAMPING = 0.004;
const MASS_1 = 36;
const MASS_2 = 29;
const MASS_FINAL = 62;

// Spirale newtonienne : f(τ) = 134 Hz × (1,21 M☉ / Mc)^(5/8) × (1 s / τ)^(3/8).
const K = 134 * Math.pow(1.21 / CHIRP_MASS, 5 / 8);
const tauAt = (f: number) => Math.pow(K / f, 8 / 3);
const TAU_START = tauAt(F_START);
export const INSPIRAL = TAU_START - tauAt(F_PEAK);
export const RINGDOWN = 0.03;
export const DURATION = INSPIRAL + RINGDOWN;

/** Fréquence de l'onde et amplitude relative au temps t (s) depuis l'entrée dans la bande à 35 Hz. */
export function signalAt(t: number): { f: number; a: number } {
  if (t < INSPIRAL) {
    const f = K * Math.pow(TAU_START - Math.max(t, 0), -3 / 8);
    return { f, a: Math.pow(f / F_PEAK, 2 / 3) };
  }
  const dt = t - INSPIRAL;
  const blend = Math.min(1, dt / 0.004);
  return { f: F_PEAK + (F_RINGDOWN - F_PEAK) * blend, a: Math.exp(-dt / RINGDOWN_DAMPING) };
}

const STEPS = 6000;
const phases = (() => {
  const table = new Float64Array(STEPS + 1);
  for (let i = 1; i <= STEPS; i++) {
    table[i] = table[i - 1] + (2 * Math.PI * signalAt(((i - 0.5) / STEPS) * DURATION).f * DURATION) / STEPS;
  }
  return table;
})();

/** Phase de l'onde (radians). Les trous noirs tournent deux fois moins vite que l'onde n'oscille. */
export function phaseAt(t: number): number {
  const x = Math.min(Math.max(t / DURATION, 0), 1) * STEPS;
  const i = Math.min(Math.floor(x), STEPS - 1);
  return phases[i] + (phases[i + 1] - phases[i]) * (x - i);
}

export function waveform(points: number): number[] {
  return Array.from({ length: points }, (_, i) => {
    const t = (i / (points - 1)) * DURATION;
    return signalAt(t).a * Math.cos(phaseAt(t));
  });
}

const R_FINAL = (2 * G * MASS_FINAL * SOLAR_MASS) / (C * C);
const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * Écart et tailles des deux trous noirs, en rayons de l'horizon final. L'écart vient de la troisième loi de Kepler,
 * puis les deux horizons se rejoignent en quelques millisecondes.
 */
export function binaryAt(t: number) {
  const { f } = signalAt(Math.min(t, INSPIRAL));
  const separation = Math.cbrt((G * (MASS_1 + MASS_2) * SOLAR_MASS) / (Math.PI * f) ** 2) / R_FINAL;
  const merged = smooth(Math.min(Math.max((t - INSPIRAL) / 0.006, 0), 1));
  const total = MASS_1 + MASS_2;
  return {
    d1: (separation * (1 - merged) * MASS_2) / total,
    d2: (separation * (1 - merged) * MASS_1) / total,
    r1: MASS_1 / MASS_FINAL + (1 - MASS_1 / MASS_FINAL) * merged,
    r2: (MASS_2 / MASS_FINAL) * (1 - merged),
  };
}
