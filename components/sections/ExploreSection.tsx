"use client";

import PageCard from "@/components/ui/PageCard";
import { useApp } from "@/context/AppContext";
import { REFERENCE_KEYS, TOOL_KEYS, TOPIC_KEYS, type PageKey } from "@/lib/routes";
import { ui } from "@/lib/ui";
import { useTilt } from "@/hooks/useTilt";

export default function ExploreSection() {
  const { locale } = useApp();
  const t = ui(locale);
  const tilt = useTilt(9);

  const group = (title: string, keys: readonly PageKey[], columns: string) => (
    <div>
      <h3 className="mb-5 font-sans text-xl font-light text-white">{title}</h3>
      <ul className={`grid grid-cols-2 gap-3 sm:gap-4 ${columns}`}>
        {keys.map((key) => (
          <li key={key} className="reveal-3d">
            <PageCard pageKey={key} locale={locale} {...tilt} className="tilt" />
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <section id="explore" className="relative bg-[#050608] px-6 pb-36 pt-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-[18ch] font-sans text-[clamp(2.4rem,6vw,5rem)] font-light leading-[1] tracking-[-0.035em] text-white">
          {t.exploreTitle}
        </h2>
        <p className="mt-6 max-w-2xl text-[clamp(1rem,1.4vw,1.2rem)] leading-relaxed text-text-secondary">{t.exploreSubtitle}</p>

        <div className="mt-14 space-y-16">
          {group(t.groupTopics, TOPIC_KEYS, "lg:grid-cols-4")}
          {group(t.groupTools, TOOL_KEYS, "lg:grid-cols-4")}
          {group(t.groupReference, REFERENCE_KEYS, "sm:grid-cols-3")}
        </div>
      </div>
    </section>
  );
}
