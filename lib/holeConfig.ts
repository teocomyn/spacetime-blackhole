import type { Uniforms } from "@/lib/render/engine";
import { cameraUniforms } from "@/lib/render/camera";
import { kerrIsco } from "@/lib/physics";

/** Réglages d'un trou noir créé par le visiteur. Ils tiennent dans l'adresse de la page, donc dans un lien à partager. */
export type HoleConfig = {
  /** En masses solaires. */
  mass: number;
  /** Rotation, de 0 à 0,998. */
  spin: number;
  /** Hauteur de la caméra au-dessus du plan du disque, en degrés. */
  view: number;
  /** Température (couleur) du disque, en kelvins. */
  kelvin: number;
  /** Distance de la caméra, en rayons gravitationnels GM/c². */
  distance: number;
  disk: boolean;
  jets: boolean;
  /** Faux : couleurs uniformes, comme dans le film Interstellar. */
  doppler: boolean;
};

export const DEFAULT_HOLE: HoleConfig = {
  mass: 4.3e6,
  spin: 0.9,
  view: 9,
  kelvin: 5200,
  distance: 50,
  disk: true,
  jets: false,
  doppler: true,
};

export const HOLE_LIMITS = {
  mass: [3, 7e10],
  spin: [0, 0.998],
  view: [-83, 83],
  kelvin: [2200, 14000],
  distance: [32, 120],
} as const;

const KEYS = { mass: "m", spin: "a", view: "i", kelvin: "t", distance: "z", disk: "d", jets: "j", doppler: "v" } as const;

export function serializeHole(config: HoleConfig): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(KEYS) as (keyof HoleConfig)[]) {
    const value = config[key];
    if (value === DEFAULT_HOLE[key]) continue;
    params.set(KEYS[key], typeof value === "boolean" ? (value ? "1" : "0") : String(Number(value.toPrecision(4))));
  }
  return params.toString();
}

export function parseHole(search: string): HoleConfig {
  const params = new URLSearchParams(search);
  const config = { ...DEFAULT_HOLE };
  for (const key of ["mass", "spin", "view", "kelvin", "distance"] as const) {
    const raw = params.get(KEYS[key]);
    const value = Number(raw);
    if (raw === null || raw === "" || !Number.isFinite(value)) continue;
    const [min, max] = HOLE_LIMITS[key];
    config[key] = Math.min(max, Math.max(min, value));
  }
  for (const key of ["disk", "jets", "doppler"] as const) {
    const raw = params.get(KEYS[key]);
    if (raw === "0" || raw === "1") config[key] = raw === "1";
  }
  return config;
}

const DISK_OUTER = 24;
const FOV = 44;

/** Le champ s'élargit sur les cadres étroits : le disque reste entier sur un téléphone. */
export function holeUniforms(config: HoleConfig, azimuth: number, aspect: number): Uniforms {
  const inner = kerrIsco(config.spin);
  const widen = Math.max(1, 1.45 / aspect);
  const fov = (360 / Math.PI) * Math.atan(Math.tan((FOV * Math.PI) / 360) * widen);
  return {
    uSpin: config.spin,
    uDiskInner: inner,
    uDiskOuter: config.disk ? DISK_OUTER : inner + 0.01,
    uDiskPower: config.disk ? 1.05 : 0,
    uDiskKelvin: config.kelvin,
    uJets: config.jets ? 1 : 0,
    uDoppler: config.doppler ? 1 : 0,
    ...cameraUniforms({ distance: config.distance, azimuth, elevation: (config.view * Math.PI) / 180, fov }),
  };
}

export type HolePreset = {
  id: string;
  name: { fr: string; en: string };
  note: { fr: string; en: string };
  config: Partial<HoleConfig>;
};

export const HOLE_PRESETS: HolePreset[] = [
  {
    id: "sgr-a",
    name: { fr: "Sgr A*", en: "Sgr A*" },
    note: {
      fr: "Masse mesurée : 4,3 millions de masses solaires. Sa rotation reste mal connue ; ici, une valeur compatible avec l'image de 2022, qui suggère aussi un disque vu plutôt de face.",
      en: "Measured mass: 4.3 million solar masses. Its spin is still poorly known; this value is compatible with the 2022 image, which also suggests a disk seen rather face-on.",
    },
    config: { mass: 4.3e6, spin: 0.9, view: 60, kelvin: 4200 },
  },
  {
    id: "m87",
    name: { fr: "M87*", en: "M87*" },
    note: {
      fr: "6,5 milliards de masses solaires, et un jet observé, incliné d'environ 17° par rapport à nous. La rotation est une valeur plausible, pas une mesure.",
      en: "6.5 billion solar masses, and an observed jet, tilted about 17° from our line of sight. The spin is a plausible value, not a measurement.",
    },
    config: { mass: 6.5e9, spin: 0.9, view: 73, kelvin: 5000, jets: true, distance: 66 },
  },
  {
    id: "interstellar",
    name: { fr: "Interstellar", en: "Interstellar" },
    note: {
      fr: "Les réglages des images du film : rotation 0,6, disque uniforme à 4 500 K, décalage Doppler retiré. Masse de 100 millions de soleils, celle que retient Kip Thorne.",
      en: "The settings of the film's images: spin 0.6, uniform 4,500 K disk, Doppler shift removed. Mass of 100 million Suns, the value Kip Thorne uses.",
    },
    config: { mass: 1e8, spin: 0.6, view: 6, kelvin: 4500, doppler: false },
  },
  {
    id: "cygnus",
    name: { fr: "Cygnus X-1", en: "Cygnus X-1" },
    note: {
      fr: "21 masses solaires et l'une des rotations les plus rapides mesurées. Son disque, bien plus chaud que la couleur affichée, brille surtout en rayons X.",
      en: "21 solar masses and one of the fastest spins ever measured. Its disk, far hotter than the colour shown, shines mostly in X-rays.",
    },
    config: { mass: 21.2, spin: 0.998, view: 62, kelvin: 12000, jets: true, distance: 60 },
  },
  {
    id: "gaia",
    name: { fr: "Gaia BH1", en: "Gaia BH1" },
    note: {
      fr: "Le plus proche connu : 9,6 masses solaires et aucun disque. On ne verrait que le ciel déformé autour d'un cercle noir.",
      en: "The nearest known: 9.6 solar masses and no disk. You would only see the sky warped around a black circle.",
    },
    config: { mass: 9.62, spin: 0, view: 8, disk: false, distance: 40 },
  },
];
