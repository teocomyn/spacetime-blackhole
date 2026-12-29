import type { ReactNode } from "react";

/** L'idée de la section en une phrase et une image du quotidien. */
export default function Plain({ locale, children }: { locale: "fr" | "en"; children: ReactNode }) {
  return (
    <aside className="not-prose reveal-soft my-12">
      <p className="text-sm font-semibold text-[#ffb347]">{locale === "fr" ? "En clair" : "In plain words"}</p>
      <p className="mt-2 text-pretty font-sans text-[clamp(1.35rem,2.6vw,1.95rem)] font-light leading-[1.28] tracking-[-0.015em] text-white">{children}</p>
    </aside>
  );
}
