import type { ReactNode } from "react";

/** Bloc de texte d'une séquence : en bas sur un écran haut, sur le côté sur un écran large. */
export function Panel({ cue, side, children }: { cue: string; side: "left" | "right"; children: ReactNode }) {
  return (
    <div
      data-cue={cue}
      className={`invisible absolute inset-x-0 -bottom-10 flex bg-gradient-to-t from-black via-black/70 via-70% to-transparent px-6 pb-[var(--panel-bottom,144px)] pt-24 wide:-inset-y-10 wide:items-center wide:from-black/90 wide:via-black/60 wide:via-50% wide:py-0 wide:pb-16 ${
        side === "left" ? "wide:right-auto wide:w-[52%] wide:bg-gradient-to-r wide:pl-[max(6vw,5.5rem)] wide:pr-[8vw]" : "wide:left-auto wide:w-[56%] wide:bg-gradient-to-l wide:pl-[10vw] wide:pr-[4vw]"
      }`}
    >
      <div>{children}</div>
    </div>
  );
}

export function PanelHeading({ label, detail, title, tone }: { label: string; detail?: string; title: string; tone: string }) {
  return (
    <>
      <p className={`text-sm font-semibold ${tone}`}>
        {label} {detail && <span className="font-normal text-white/60">{detail}</span>}
      </p>
      <p className="mt-1 text-balance font-sans text-[clamp(2.8rem,min(7.6vw,14vh),7.4rem)] font-light leading-[0.92] tracking-[-0.045em]">{title}</p>
    </>
  );
}

export function PanelText({ children }: { children: ReactNode }) {
  return <p className="mt-[min(1.25rem,2vh)] max-w-[42ch] text-[clamp(0.95rem,1.25vw,1.15rem)] leading-relaxed text-white/80">{children}</p>;
}

export function PanelNote({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 max-w-[46ch] text-xs leading-relaxed text-white/75 short:hidden">{children}</p>;
}

/** Consigne d'interaction, formulée pour la souris ou pour le doigt. */
export function PointerHint({ mouse, touch }: { mouse: string; touch: string }) {
  return (
    <p className="mt-[min(1.5rem,2.4vh)] text-sm font-medium text-white">
      <span className="[@media(pointer:coarse)]:hidden">{mouse}</span>
      <span className="hidden [@media(pointer:coarse)]:inline">{touch}</span>
    </p>
  );
}
