"use client";

import { useState } from "react";
import Still from "@/components/blackhole/Still";
import MediaBadge from "@/components/topic/MediaBadge";
import { useApp } from "@/context/AppContext";

const TEXT = {
  fr: {
    film: "Choix du film",
    real: "Avec tous les effets",
    slider: "Comparer les deux images",
    alt: "Deux rendus du même trou noir : à gauche un disque uniforme comme dans le film, à droite un disque plus brillant du côté qui vient vers nous",
    note: "Deux rendus du même trou noir par le moteur de ce site (rotation 0,6, disque à 4 500 K). À gauche, le décalage des couleurs et des intensités est retiré, comme dans le film. À droite, il est rétabli : le côté du disque qui vient vers nous est plus brillant. Le contraste est adouci pour rester lisible à l'écran.",
  },
  en: {
    film: "The film's choice",
    real: "With every effect",
    slider: "Compare the two images",
    alt: "Two renders of the same black hole: on the left a uniform disk as in the film, on the right a disk brighter on the side moving towards us",
    note: "Two renders of the same black hole by this site's engine (spin 0.6, 4,500 K disk). On the left, colour and brightness shifts are removed, as in the film. On the right they are restored: the side of the disk moving towards us is brighter. The contrast is softened to stay readable on screen.",
  },
} as const;

export default function FilmComparison() {
  const { locale } = useApp();
  const t = TEXT[locale];
  const [split, setSplit] = useState(50);
  const tag = "pointer-events-none absolute top-3 rounded-full bg-black/65 px-3 py-1.5 text-xs text-white/90 backdrop-blur-md";

  return (
    <figure className="not-prose relative left-1/2 my-12 w-[min(94vw,1000px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/10 bg-bg-secondary/60">
      <div className="relative aspect-[16/9] bg-black">
        <Still name="film-avec" alt={t.alt} sizes="(max-width: 1000px) 94vw, 1000px" className="absolute inset-0" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <Still name="film-sans" sizes="(max-width: 1000px) 94vw, 1000px" className="absolute inset-0" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-white/80" style={{ left: `${split}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/70 text-sm text-white">↔</span>
        </div>
        <span className={`${tag} left-3`}>{t.film}</span>
        <span className={`${tag} right-3`}>{t.real}</span>
        <MediaBadge kind="rendered" locale={locale} className="pointer-events-none absolute bottom-3 left-3" />
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label={t.slider}
          onChange={(e) => setSplit(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="p-5 text-xs leading-relaxed text-text-muted sm:px-6">{t.note}</figcaption>
    </figure>
  );
}
