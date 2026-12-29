"use client";

import { useApp } from "@/context/AppContext";
import { useTranslation } from "@/lib/i18n";

const LINK = "underline decoration-white/30 underline-offset-4 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan";
const BUTTON =
  "inline-flex min-h-[48px] items-center rounded-full px-6 text-sm font-semibold transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan active:scale-95";

/** Épilogue : fond transparent, la page se referme sur le trou noir du début (rendu par SpacetimeBackdrop). */
export default function FooterSection() {
  const { locale } = useApp();
  const t = useTranslation(locale).footer;
  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="footer" className="relative flex min-h-screen w-full flex-col items-center justify-between gap-[clamp(13rem,34vh,24rem)] overflow-hidden px-6 pb-28 pt-[max(11vh,5.5rem)] short:gap-10 text-center text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#050608,rgb(5_6_8/0.72)_22%,transparent_48%,transparent_62%,rgb(0_0_0/0.85)_88%)]" />

      <div className="relative">
        <h2 className="text-balance font-sans text-[clamp(2.1rem,min(5.2vw,8.6vh),4.4rem)] font-light leading-[1.02] tracking-[-0.035em]">
          {t.line1} {t.line1b}
          <br />
          {t.line2}
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-balance text-[clamp(1rem,1.4vw,1.2rem)] leading-relaxed text-white/80">{t.quote}</p>
      </div>

      <div className="relative">
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => goTo("simulation")} className={`${BUTTON} bg-white text-black`}>
            {t.replaySim}
          </button>
          <button type="button" onClick={() => goTo("hero")} className={`${BUTTON} border border-white/30 bg-black/50 text-white`}>
            {t.backTop}
          </button>
        </div>
        <div className="mt-7 space-y-1.5 text-xs leading-relaxed text-white/65">
          <p className="mx-auto max-w-xl text-balance">{t.credits}</p>
          <p>
            {t.madeByPrefix}{" "}
            <a href="https://teocomyn.com/" className={LINK}>
              Teo Comyn
            </a>
            {" · "}
            <a href="https://experaise.com/" className={LINK}>
              Experaise
            </a>
            {" · "}
            <a href="https://github.com/teocomyn/spacetime-blackhole" target="_blank" rel="noopener noreferrer" className={LINK}>
              {t.source}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
