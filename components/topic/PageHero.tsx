"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, type ReactNode } from "react";
import Still from "@/components/blackhole/Still";
import MediaBadge from "@/components/topic/MediaBadge";
import { useApp } from "@/context/AppContext";
import { useLiveScene } from "@/hooks/useLiveScene";
import type { PageKey } from "@/lib/routes";
import { TOPIC_KEYS } from "@/lib/routes";
import { PAGE_STILLS } from "@/lib/stills";

const HeroScene = dynamic(() => import("@/components/blackhole/HeroScene"), { ssr: false });

/** « Sujet : promesse » devient un grand titre et une seconde ligne. */
function splitTitle(title: string): [string, string, string] {
  const match = title.match(/^(.+?\?)\s+(.+)$/) ?? title.match(/^(.+?)(\s*:\s+)(.+)$/);
  if (!match) return [title, "", ""];
  const [head, joint, rest] = match.length === 3 ? [match[1], " ", match[2]] : [match[1], match[2], match[3]];
  return [head, joint, rest.charAt(0).toUpperCase() + rest.slice(1)];
}

/** Ouverture d'une page : le trou noir du sujet, calculé en direct, et le titre par-dessus. */
export default function PageHero({ pageKey, title, kicker, children }: { pageKey: PageKey; title: string; kicker: string; children: ReactNode }) {
  const { locale } = useApp();
  const ref = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const scene = useLiveScene(ref);
  const immersive = (TOPIC_KEYS as readonly PageKey[]).includes(pageKey);
  const still = PAGE_STILLS[pageKey];
  const [head, joint, rest] = splitTitle(title);

  useEffect(() => {
    if (!immersive || !scene.live) return;
    const follow = () => {
      progress.current = Math.min(Math.max(window.scrollY / Math.max(ref.current?.offsetHeight ?? 1, 1), 0), 1);
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    return () => window.removeEventListener("scroll", follow);
  }, [immersive, scene.live]);

  return (
    <header
      ref={ref}
      className={`relative -mt-16 flex flex-col justify-end overflow-hidden bg-black px-4 pb-14 pt-28 sm:px-6 ${
        immersive ? "min-h-[max(100svh,36rem)]" : "min-h-[clamp(24rem,64vh,38rem)]"
      }`}
    >
      {still && <Still name={still} format="banner" eager className={`absolute inset-0 ${immersive ? "object-center" : "wide:translate-x-[16%]"}`} />}
      {immersive && scene.live && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${scene.ready ? "opacity-100" : "opacity-0"}`}>
          <HeroScene pageKey={pageKey} progress={progress} active={scene.visible} onReady={scene.onReady} onFail={scene.onFail} />
        </div>
      )}
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${
          immersive
            ? "bg-[linear-gradient(to_top,#050610_2%,rgb(5_6_16/0.82)_26%,transparent_68%)] wide:bg-[linear-gradient(to_top,#050610,transparent_46%),linear-gradient(to_right,rgb(5_6_16/0.72),transparent_62%)]"
            : "bg-[linear-gradient(to_top,#050610_4%,rgb(5_6_16/0.8)_45%,rgb(5_6_16/0.45))] wide:bg-[linear-gradient(to_top,#050610,transparent_46%),linear-gradient(to_right,#050610_17%,transparent_70%)]"
        }`}
      />
      <div className="relative mx-auto w-full max-w-6xl [text-shadow:0_2px_24px_rgb(0_0_0/0.7)]">
        <p className="text-sm font-semibold text-white/75">{kicker}</p>
        <h1 className="mt-3 text-balance font-sans font-light text-white">
          <span className={`block max-w-[15ch] leading-[0.98] tracking-[-0.04em] ${head.length > 34 ? "text-[clamp(2.3rem,min(5.6vw,10vh),5rem)] !max-w-[20ch]" : "text-[clamp(2.7rem,min(7.4vw,13vh),6.8rem)]"}`}>
            {head}
          </span>
          {rest && (
            <>
              <span className="sr-only">{joint}</span>
              <span className="mt-3 block max-w-[34ch] text-[clamp(1.2rem,2.4vw,2rem)] leading-tight tracking-[-0.02em] text-white/85">{rest}</span>
            </>
          )}
        </h1>
        {children}
      </div>
      {immersive && <MediaBadge kind={!(scene.live && scene.ready) ? "rendered" : pageKey === "hawking" ? "artistic" : "computed"} locale={locale} className="absolute right-4 top-20 sm:right-6" />}
    </header>
  );
}
