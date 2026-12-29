import type { ReactNode } from "react";

/** Étape datée d'un récit : l'année en très grand, l'histoire à côté. */
export default function Milestone({ year, title, children }: { year: string; title: string; children: ReactNode }) {
  return (
    <section className="breakout !my-0 grid gap-x-12 border-t border-white/15 py-14 md:grid-cols-[minmax(0,22rem)_1fr]">
      <h2 className="!mt-0">
        <span className="block font-sans text-[clamp(4.5rem,10vw,8.5rem)] leading-[0.85] tracking-[-0.06em] text-white">{year}</span>
        <span className="mt-4 block text-[clamp(1.4rem,2.2vw,1.9rem)] leading-tight text-white/85">{title}</span>
      </h2>
      <div className="reveal-soft max-w-[42rem] [&>p+p]:mt-5 [&>p:first-child]:mt-6 md:[&>p:first-child]:mt-2">{children}</div>
    </section>
  );
}
