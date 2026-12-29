"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useApp } from "@/context/AppContext";
import { ui } from "@/lib/ui";

// Le contenu reste dans le HTML dans les deux niveaux (lisible par les moteurs) : seul l'état ouvert change.
export default function DeepDive({ title, children }: { title: string; children: ReactNode }) {
  const { locale, readingLevel } = useApp();
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.open = readingLevel === "deep";
  }, [readingLevel]);

  return (
    <details
      ref={ref}
      className="group my-10 rounded-2xl border border-white/15 bg-white/[0.03]"
    >
      <summary className="flex min-h-[56px] sm:px-6 cursor-pointer list-none items-center gap-3 px-5 py-3 font-sans text-base text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan [&::-webkit-details-marker]:hidden">
        <span className="shrink-0 text-sm text-white/60">
          {ui(locale).deepDive}
        </span>
        <span className="font-medium text-white">{title}</span>
        <span aria-hidden="true" className="ml-auto text-xl font-light transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="prose-space px-5 pb-6 sm:px-6">{children}</div>
    </details>
  );
}
