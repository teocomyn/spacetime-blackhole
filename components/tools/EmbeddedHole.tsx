"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Still from "@/components/blackhole/Still";
import type { Locale } from "@/context/AppContext";
import { useRayTracing } from "@/hooks/useRayTracing";
import { parseHole, serializeHole, type HoleConfig } from "@/lib/holeConfig";
import { pagePath } from "@/lib/routes";

const KerrScene = dynamic(() => import("@/components/blackhole/KerrScene"), { ssr: false });

const TEXT = {
  fr: { label: "Trou noir en rotation : glissez pour tourner autour", credit: "Modifier ce trou noir" },
  en: { label: "Spinning black hole: drag to orbit around it", credit: "Edit this black hole" },
} as const;

export default function EmbeddedHole({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const able = useRayTracing();
  const [config, setConfig] = useState<HoleConfig | null>(null);
  const [visible, setVisible] = useState(true);
  const [still, setStill] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setConfig(parseHole(window.location.search));
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    // Dans un cadre, l'observateur suit la visibilité réelle à l'écran de la page qui l'accueille.
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  const query = config ? serializeHole(config) : "";
  return (
    <main className="relative h-screen w-full overflow-hidden bg-black">
      {able && config && !failed ? (
        <KerrScene
          config={config}
          active={visible}
          animate={!still}
          label={t.label}
          onView={(view) => setConfig((c) => c && { ...c, view })}
          onFail={() => setFailed(true)}
        />
      ) : (
        <Still name="creator" eager className="absolute inset-0" />
      )}
      <a
        href={`${pagePath("creator", locale)}${query ? `?${query}` : ""}`}
        target="_blank"
        rel="noopener"
        className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-[11px] text-white/80 backdrop-blur-md hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
      >
        {t.credit} · blackhole.the42laws.fr
      </a>
    </main>
  );
}
