/** Ce que reçoit chaque mise en scène à chaque image. */
export type StageInput = {
  /** Avancement du défilement dans la section, de 0 à 1. */
  p: number;
  time: number;
  delta: number;
  aspect: number;
  /** Curseur en coordonnées écran (-1 à 1), ou null s'il est absent. */
  pointer: { x: number; y: number } | null;
};
