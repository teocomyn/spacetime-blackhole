"use client";

import Link from "next/link";
import Still from "@/components/blackhole/Still";
import { useApp } from "@/context/AppContext";
import { PAGES, pagePath, type PageKey } from "@/lib/routes";

const TEXT = {
  fr: {
    title: "Cette page a franchi l'horizon",
    body: "L'adresse demandée n'existe pas, ou n'existe plus. Rien ne ressort d'ici, sauf ces liens.",
    home: "Revenir à l'accueil",
  },
  en: {
    title: "This page crossed the horizon",
    body: "The address you asked for does not exist, or no longer does. Nothing gets out of here, except these links.",
    home: "Back to the home page",
  },
} as const;

const LINKS: PageKey[] = ["blackHoles", "fallingIn", "calculator", "quiz"];

export default function NotFoundPage() {
  const { locale } = useApp();
  const t = TEXT[locale];

  return (
    <main id="main-content" className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-6 py-24 text-center">
      <div className="absolute inset-0" aria-hidden="true">
        <Still name="chute" eager />
        <div className="absolute inset-0 bg-black/60" />
      </div>
      <div className="relative">
        <p className="mb-4 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-accent-cyan/80">404</p>
        <h1 className="mx-auto max-w-[16ch] font-sans text-[clamp(2.2rem,6vw,4.5rem)] font-light leading-[1.02] tracking-[-0.03em] text-white">
          {t.title}
        </h1>
        <p className="mx-auto mt-6 max-w-md leading-relaxed text-text-primary/85">{t.body}</p>
        <Link
          href={pagePath("home", locale)}
          className="mt-8 inline-flex min-h-[48px] items-center rounded-full border border-white/20 bg-white/[0.08] px-6 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        >
          {t.home}
        </Link>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm">
          {LINKS.map((key) => (
            <li key={key}>
              <Link href={pagePath(key, locale)} className="text-text-secondary underline decoration-white/20 underline-offset-4 hover:text-white">
                {PAGES[key].navLabel[locale]}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
