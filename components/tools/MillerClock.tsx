"use client";

import { useEffect, useRef } from "react";
import { useApp, type Locale } from "@/context/AppContext";

/** Sept ans pour une heure : heures écoulées sur Terre par heure passée sur la planète de Miller. */
const FACTOR = 7 * 8766;

const TEXT = {
  fr: {
    here: "Vous êtes sur cette page depuis",
    there: "Si elle était sur la planète de Miller, il se serait écoulé sur Terre",
    note: "Une seconde là-bas, dix-sept heures ici. Une minute, un mois et demi. Le temps de regarder le film, plus de dix-neuf ans.",
  },
  en: {
    here: "You have been on this page for",
    there: "If it were on Miller's planet, the time gone by on Earth would be",
    note: "One second there, seventeen hours here. One minute, a month and a half. Watching the film would take over nineteen years.",
  },
} as const;

function earthTime(seconds: number, locale: Locale): string {
  const fr = locale === "fr";
  const plural = (n: number, one: string, many: string) => `${n}\u00a0${n > 1 ? many : one}`;
  const hours = Math.floor((seconds * FACTOR) / 3600);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30.44);
  const years = Math.floor(months / 12);
  const and = fr ? " et " : " and ";
  if (years > 0) return plural(years, fr ? "an" : "year", fr ? "ans" : "years") + and + (fr ? `${months % 12}\u00a0mois` : plural(months % 12, "month", "months"));
  if (months > 0) return (fr ? `${months}\u00a0mois` : plural(months, "month", "months")) + and + plural(Math.floor(days - months * 30.44), fr ? "jour" : "day", fr ? "jours" : "days");
  if (days > 0) return plural(days, fr ? "jour" : "day", fr ? "jours" : "days") + and + `${hours % 24}\u00a0h`;
  return `${hours}\u00a0h`;
}

/** Compteur en direct : le temps passé sur la page, et ce qu'il vaudrait au bord de Gargantua. */
export default function MillerClock() {
  const { locale } = useApp();
  const t = TEXT[locale];
  const here = useRef<HTMLSpanElement>(null);
  const there = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const start = performance.now();
    const tick = () => {
      const seconds = Math.round((performance.now() - start) / 1000);
      if (here.current) here.current.textContent = `${Math.floor(seconds / 60)}\u00a0min\u00a0${String(seconds % 60).padStart(2, "0")}\u00a0s`;
      if (there.current) there.current.textContent = earthTime(seconds, locale);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [locale]);

  return (
    <div className="breakout not-prose !my-16 border-y border-white/15 py-12">
      <div aria-hidden="true" className="grid gap-10 md:grid-cols-[1fr_1.7fr] md:items-end">
        <p>
          <span className="block max-w-[22ch] text-base text-white/70">{t.here}</span>
          <span ref={here} className="mt-3 block whitespace-nowrap font-sans text-[clamp(2rem,4vw,3.2rem)] font-light tabular-nums tracking-[-0.03em] text-white">
            0
          </span>
        </p>
        <p>
          <span className="block max-w-[36ch] text-base text-white/70">{t.there}</span>
          <span ref={there} className="mt-3 block min-h-[1em] font-sans text-[clamp(2.6rem,7vw,6rem)] font-light leading-[0.98] tabular-nums tracking-[-0.045em] text-[#ffb347]">
            0
          </span>
        </p>
      </div>
      <p className="mt-8 max-w-[60ch] text-base leading-relaxed text-text-secondary">{t.note}</p>
    </div>
  );
}
