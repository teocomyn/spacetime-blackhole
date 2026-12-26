"use client";

import Still from "./Still";
import { useApp } from "@/context/AppContext";
import { ui } from "@/lib/ui";

/** Remplace une scène en direct lorsque l'appareil ne peut pas la calculer. */
export default function StillNotice({ name = "hero" }: { name?: string }) {
  const { locale } = useApp();
  return (
    <div className="relative h-full w-full bg-black">
      <Still name={name} className="absolute inset-0" />
      <p className="absolute inset-x-4 top-20 mx-auto max-w-md rounded-xl border border-white/10 bg-black/70 px-4 py-3 text-center text-xs leading-relaxed text-text-secondary backdrop-blur-md">
        {ui(locale).noWebgl}
      </p>
    </div>
  );
}
