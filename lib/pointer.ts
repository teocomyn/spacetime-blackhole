"use client";

// Position du pointeur partagée par les effets (fond 3D, titre) sans provoquer de rendu React.
// x et y sont normalisés de -1 à 1 (y vers le haut), clientX/Y en pixels.
export const pointer = {
  x: 0,
  y: 0,
  clientX: -9999,
  clientY: -9999,
  active: false,
  lastMove: 0,
};

let started = false;

function update(clientX: number, clientY: number) {
  pointer.clientX = clientX;
  pointer.clientY = clientY;
  pointer.x = (clientX / window.innerWidth) * 2 - 1;
  pointer.y = -((clientY / window.innerHeight) * 2 - 1);
  pointer.active = true;
  pointer.lastMove = performance.now();
}

export function startPointerTracking() {
  if (started || typeof window === "undefined") return;
  started = true;

  window.addEventListener("pointermove", (e) => update(e.clientX, e.clientY), { passive: true });
  window.addEventListener(
    "touchmove",
    (e) => {
      const touch = e.touches[0];
      if (touch) update(touch.clientX, touch.clientY);
    },
    { passive: true }
  );
  window.addEventListener(
    "touchstart",
    (e) => {
      const touch = e.touches[0];
      if (touch) update(touch.clientX, touch.clientY);
    },
    { passive: true }
  );
  window.addEventListener("touchend", () => {
    pointer.active = false;
  });
  document.documentElement.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
  window.addEventListener("blur", () => {
    pointer.active = false;
  });
}

/** Pointeur en coordonnées de la toile (-1 à 1, y vers le haut), ou null s'il est ailleurs. */
export function pointerOver(element: Element | null, width: number, height: number) {
  if (!pointer.active) return null;
  // La toile n'occupe pas toujours tout l'écran (arrivée et sortie d'une section).
  const rect = element?.getBoundingClientRect();
  const x = ((pointer.clientX - (rect?.left ?? 0)) / width) * 2 - 1;
  const y = 1 - ((pointer.clientY - (rect?.top ?? 0)) / height) * 2;
  return Math.abs(x) <= 1 && Math.abs(y) <= 1 ? { x, y } : null;
}
