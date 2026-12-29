"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import Still from "@/components/blackhole/Still";
import MediaBadge from "@/components/topic/MediaBadge";
import { useApp } from "@/context/AppContext";
import { useLiveScene } from "@/hooks/useLiveScene";

const ReverseScene = dynamic(() => import("@/components/blackhole/ReverseScene"), { ssr: false });

const TEXT = {
  fr: {
    forward: { label: "Le temps s'écoule normalement", title: "Tout entre, rien ne sort.", text: "La matière tombe en spirale, accélère, rougit et s'éteint au bord de l'horizon. C'est un trou noir." },
    backward: { label: "Le même film, à l'envers", title: "Tout sort, rien n'entre.", text: "Rien n'a changé dans les équations, sauf le sens du temps. L'horizon ne laisse plus rien entrer et rejette tout : c'est un trou blanc." },
    reverse: "Inverser le temps",
    restore: "Remettre le temps à l'endroit",
    note: "Illustration : chutes calculées avec la loi de la chute libre, lumière simplifiée.",
  },
  en: {
    forward: { label: "Time runs normally", title: "Everything goes in, nothing comes out.", text: "Matter spirals in, speeds up, reddens and fades at the edge of the horizon. This is a black hole." },
    backward: { label: "The same film, in reverse", title: "Everything comes out, nothing goes in.", text: "Nothing in the equations has changed except the direction of time. The horizon lets nothing in and throws everything out: a white hole." },
    reverse: "Reverse time",
    restore: "Set time forward again",
    note: "Illustration: the falls follow the free-fall law, the light is simplified.",
  },
} as const;

/** Un trou noir dont on inverse le temps : le film ralentit, s'arrête, et repart à l'envers en trou blanc. */
export default function TimeReversal() {
  const { locale } = useApp();
  const t = TEXT[locale];
  const ref = useRef<HTMLDivElement>(null);
  const progress = useRef(1);
  const [reversed, setReversed] = useState(false);
  const scene = useLiveScene(ref);
  const state = reversed ? t.backward : t.forward;

  if (!scene.moving) {
    return (
      <div ref={ref} className="breakout not-prose grid gap-8 sm:grid-cols-2">
        {[t.forward, t.backward].map((side) => (
          <div key={side.label}>
            <p className="text-sm font-semibold text-white/75">{side.label}</p>
            <p className="mt-1 font-sans text-3xl font-light tracking-[-0.03em] text-white">{side.title}</p>
            <p className="mt-3 leading-relaxed text-text-secondary">{side.text}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} className="not-prose relative left-1/2 my-16 h-[min(100vh,60rem)] min-h-[38rem] w-screen -translate-x-1/2 overflow-hidden bg-black">
      {scene.failed && <Still name="hawking" className="absolute inset-0" />}
      {scene.live && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${scene.ready ? "opacity-100" : "opacity-0"}`}>
          <ReverseScene progress={progress} active={scene.visible} onReady={scene.onReady} onFail={scene.onFail} />
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_bottom,#050610,transparent_16%),linear-gradient(to_top,#050610_4%,rgb(5_6_16/0.86)_34%,transparent_62%)] wide:bg-[linear-gradient(to_bottom,#050610,transparent_16%),linear-gradient(to_top,#050610,transparent_16%),linear-gradient(to_right,rgb(0_0_0/0.86),rgb(0_0_0/0.45)_34%,transparent_60%)]"
      />
      <div className="absolute inset-x-0 bottom-0 px-6 pb-16 text-white wide:inset-y-0 wide:right-auto wide:flex wide:w-[50%] wide:items-center wide:pb-0 wide:pl-[max(6vw,3rem)]">
        <div>
          <div aria-live="polite">
            <p className={`text-sm font-semibold ${reversed ? "text-[#a9ccff]" : "text-[#ffb347]"}`}>{state.label}</p>
            <p className="mt-1 max-w-[13ch] font-sans text-[clamp(2.4rem,min(5.6vw,10vh),5rem)] font-light leading-[0.98] tracking-[-0.04em]">{state.title}</p>
            <p className="mt-4 max-w-[42ch] text-[clamp(0.95rem,1.25vw,1.15rem)] leading-relaxed text-white/80">{state.text}</p>
          </div>
          <button
            type="button"
            aria-pressed={reversed}
            onClick={() => {
              progress.current = reversed ? 1 : -1;
              setReversed(!reversed);
            }}
            className="mt-6 min-h-[48px] rounded-full bg-white px-6 text-sm font-semibold text-black transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95"
          >
            {reversed ? t.restore : t.reverse}
          </button>
          <p className="mt-4 max-w-[46ch] text-xs leading-relaxed text-white/65">{t.note}</p>
        </div>
      </div>
      <MediaBadge kind="artistic" locale={locale} className="pointer-events-none absolute bottom-4 left-4 wide:left-auto wide:right-4" />
    </div>
  );
}
