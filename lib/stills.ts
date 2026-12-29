import type { PageKey } from "@/lib/routes";

/** Image de chaque page, calculée par le moteur du site : bandeau en tête de page et vignette dans les cartes. */
export const PAGE_STILLS: Partial<Record<PageKey, string>> = {
  blackHoles: "blackHoles",
  fallingIn: "chute",
  hawking: "hawking",
  paradox: "paradox",
  waves: "waves",
  webb: "webb",
  whiteHoles: "whiteHoles",
  interstellar: "interstellar",
  creator: "creator",
  calculator: "calculator",
  scale: "hero",
  quiz: "singularite",
  glossary: "horizon",
  sources: "pont",
  teachers: "conflit",
};

/** Pages où l'outil doit être visible tout de suite : pas de bandeau au-dessus. */
export const WITHOUT_BANNER: readonly PageKey[] = ["creator", "scale"];
