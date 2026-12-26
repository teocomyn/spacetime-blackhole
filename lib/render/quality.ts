// Qualité adaptative : on monte tant que l'image reste fluide, on redescend dès qu'elle peine,
// et on retient le plafond atteint pour ne pas osciller.

export const QUALITY_LEVELS = [
  { scale: 0.42, steps: 100 },
  { scale: 0.56, steps: 130 },
  { scale: 0.72, steps: 160 },
  { scale: 0.92, steps: 185 },
  { scale: 1.12, steps: 210 },
  { scale: 1.4, steps: 240 },
] as const;

const MAX_RENDER_PIXELS = 2.6e6;
const STORAGE_KEY = "blackHoleQuality";
const WINDOW = 1.1;

export class QualityGovernor {
  level: number;
  private ceiling: number;
  private time = 0;
  private samples: number[] = [];
  private clock = 0;
  private retryAt = Infinity;
  private patience = 25;
  private calm = 0;
  private best = Infinity;
  private warmup = 1;

  constructor(initial: number, private top: number = QUALITY_LEVELS.length - 1) {
    const ceiling = top;
    this.ceiling = ceiling;
    this.level = Math.min(initial, ceiling);
    try {
      const saved = Number(window.sessionStorage.getItem(STORAGE_KEY));
      if (window.sessionStorage.getItem(STORAGE_KEY) !== null && saved >= 0 && saved < QUALITY_LEVELS.length) {
        this.level = Math.min(saved, ceiling);
      }
    } catch {
      // Stockage indisponible : la qualité est réévaluée à chaque page.
    }
  }

  get steps() {
    return QUALITY_LEVELS[this.level].steps;
  }

  scaleFor(width: number, height: number) {
    return Math.min(QUALITY_LEVELS[this.level].scale, Math.sqrt(MAX_RENDER_PIXELS / Math.max(width * height, 1)));
  }

  private set(level: number) {
    this.level = level;
    this.calm = 0;
    this.warmup = 0.4;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, String(level));
    } catch {
      // Sans conséquence.
    }
  }

  /** À appeler à chaque image avec sa durée en secondes. Renvoie vrai si le niveau change. */
  sample(delta: number): boolean {
    if (delta > 0.25) return false; // onglet masqué ou page occupée
    if (this.warmup > 0) {
      this.warmup -= delta;
      return false;
    }
    this.time += delta;
    this.clock += delta;
    this.samples.push(delta);
    if (this.time < WINDOW) return false;
    // Médiane et non moyenne : un à-coup isolé (chargement, mise en page) ne vient pas de la carte graphique.
    const sorted = this.samples.sort((a, b) => a - b);
    const average = sorted[Math.floor(sorted.length / 2)];
    this.time = 0;
    this.samples = [];
    this.best = Math.min(this.best, average);
    if (this.clock > this.retryAt) {
      this.ceiling = this.top;
      this.retryAt = Infinity;
    }

    if ((average > 1 / 45 || average > this.best * 1.6) && this.level > 0) {
      this.ceiling = this.level - 1;
      this.retryAt = this.clock + this.patience;
      this.patience *= 3;
      this.set(this.level - 1);
      return true;
    }
    const smooth = average < 1 / 56 && average < this.best * 1.2;
    this.calm = smooth ? this.calm + 1 : 0;
    if (this.calm >= 2 && this.level < this.ceiling) {
      this.set(this.level + 1);
      return true;
    }
    return false;
  }
}

/** Téléphones et tablettes : on part de bas et on s'arrête plus tôt pour ménager la batterie. */
export function defaultQuality() {
  const small = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
  return small ? { initial: 1, ceiling: 3 } : { initial: 2, ceiling: QUALITY_LEVELS.length - 1 };
}
