export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://blackhole.the42laws.fr"
).replace(/\/$/, "");

export const SECTIONS = [
  { id: "hero", labelFr: "Accueil", labelEn: "Home" },
  { id: "problem", labelFr: "Conflit", labelEn: "Conflict" },
  { id: "intuition", labelFr: "Émergence", labelEn: "Emergence" },
  { id: "simulation", labelFr: "Laboratoire", labelEn: "Lab" },
  { id: "timeline", labelFr: "Frise", labelEn: "Timeline" },
  { id: "singularity", labelFr: "Horizon", labelEn: "Horizon" },
  { id: "horizons", labelFr: "Observés", labelEn: "Observed" },
  { id: "unknowns", labelFr: "Inconnus", labelEn: "Unknowns" },
  { id: "explore", labelFr: "Explorer", labelEn: "Explore" },
] as const;

export const SIM_MODES = [
  "entanglement",
  "blackhole",
  "wormhole",
] as const;
