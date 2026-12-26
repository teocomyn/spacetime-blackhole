"use client";

import { useEffect, useRef, useState } from "react";

const SIZES = {
  scene: { width: 1920, height: 1080 },
  banner: { width: 1920, height: 800 },
} as const;

/** Image fixe calculée par le moteur du site : affichée en premier, et seule si l'appareil ne peut pas faire mieux. */
export default function Still({
  name,
  className = "",
  eager = false,
  format = "scene",
  alt = "",
  sizes = "100vw",
}: {
  name: string;
  className?: string;
  eager?: boolean;
  format?: keyof typeof SIZES;
  alt?: string;
  sizes?: string;
}) {
  // 0 : premier essai, 1 : second essai, 2 : image masquée plutôt qu'une icône cassée.
  const [attempt, setAttempt] = useState(0);
  const ref = useRef<HTMLImageElement>(null);
  const retry = () => setAttempt((n) => Math.min(n + 1, 2));

  // L'échec peut précéder l'hydratation : onError ne se déclenche alors pas.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth === 0) retry();
  }, []);

  const query = attempt ? "?r=1" : "";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      onError={retry}
      src={`/renders/${name}.webp${query}`}
      srcSet={`/renders/${name}-960.webp${query} 960w, /renders/${name}.webp${query} 1920w`}
      sizes={sizes}
      alt={alt}
      {...SIZES[format]}
      loading={eager ? "eager" : "lazy"}
      {...(eager ? { fetchpriority: "high" } : {})}
      decoding="async"
      className={`h-full w-full object-cover ${attempt === 2 ? "invisible" : ""} ${className}`}
    />
  );
}
