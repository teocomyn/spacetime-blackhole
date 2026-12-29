"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import MediaBadge from "@/components/topic/MediaBadge";
import Still from "@/components/blackhole/Still";
import { useIntersectionActive } from "@/hooks/useIntersectionActive";
import { useRayTracing } from "@/hooks/useRayTracing";
import { DURATION, signalAt, waveform } from "@/lib/chirp";

const MergerScene = dynamic(() => import("@/components/blackhole/MergerScene"), { ssr: false });

const TEXT = {
  fr: {
    title: "Écoutez-les fusionner.",
    subtitle: "GW150914, le premier signal, reconstitué en son et en image.",
    play: "Écouter",
    playing: "Lecture…",
    pitchLabel: "Hauteur",
    pitchReal: "Fréquences réelles (35 à 250 Hz)",
    pitchShifted: "Transposé de deux octaves",
    speedLabel: "Vitesse",
    speedReal: "Temps réel (0,2 s)",
    speedSlow: "Ralenti ×6",
    speedVerySlow: "Ralenti ×30",
    scene: "Deux trous noirs qui tournent l'un autour de l'autre ; glissez pour changer d'angle",
    sceneNote:
      "L'image suit la même horloge que le son. L'écart entre les trous noirs vient de la loi de Kepler ; la déviation de la lumière additionne l'effet des deux trous noirs, une approximation. La spirale bleue figure l'onde émise : invisible en réalité, elle est ici très exagérée et resserrée.",
    note:
      "Son calculé dans votre navigateur à partir d'un modèle simplifié : spirale newtonienne pour une masse de chirp de 30 masses solaires, puis vibration amortie du trou noir final. Ce n'est pas l'enregistrement de LIGO, mais il en reproduit l'allure : une montée en fréquence et en volume de 35 à environ 150 Hz en 0,2 seconde.",
    speakers: "Les fréquences réelles sont graves : utilisez un casque ou choisissez la version transposée.",
    waveAria: "Forme d'onde : des oscillations de plus en plus rapides et amples, puis une extinction brutale.",
  },
  en: {
    title: "Hear them merge.",
    subtitle: "GW150914, the first signal, rebuilt in sound and picture.",
    play: "Listen",
    playing: "Playing…",
    pitchLabel: "Pitch",
    pitchReal: "Real frequencies (35 to 250 Hz)",
    pitchShifted: "Shifted up two octaves",
    speedLabel: "Speed",
    speedReal: "Real time (0.2 s)",
    speedSlow: "Slowed down ×6",
    speedVerySlow: "Slowed down ×30",
    scene: "Two black holes orbiting each other; drag to change the angle",
    sceneNote:
      "The picture runs on the same clock as the sound. The distance between the black holes comes from Kepler's law; light bending adds up the effect of the two black holes, an approximation. The blue spiral stands for the emitted wave: invisible in reality, it is greatly exaggerated and squeezed here.",
    note:
      "Sound computed in your browser from a simplified model: a Newtonian inspiral for a chirp mass of 30 solar masses, then the damped ringing of the final black hole. It is not LIGO's recording, but it reproduces its shape: a rise in frequency and loudness from 35 to about 150 Hz in 0.2 seconds.",
    speakers: "The real frequencies are low: use headphones or pick the shifted version.",
    waveAria: "Waveform: faster and larger oscillations, then a sudden fade.",
  },
} as const;

export default function ChirpPlayer() {
  const { locale, reducedMotion } = useApp();
  const t = TEXT[locale];
  const [shifted, setShifted] = useState(true);
  const [stretch, setStretch] = useState<1 | 6 | 30>(30);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const run = useRef<{ start: number; stretch: number } | null>(null);
  const head = useRef<SVGLineElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useIntersectionActive(stage, 0);
  const able = useRayTracing();
  const live = able === true && !failed;

  const clock = useCallback(() => {
    if (!run.current || !ctxRef.current) return null;
    return Math.min(Math.max((ctxRef.current.currentTime - run.current.start) / run.current.stretch, 0), DURATION);
  }, []);

  // Tête de lecture sur la forme d'onde, déplacée sans rendu React.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const x = (((clock() ?? 0) / DURATION) * 600).toFixed(1);
      head.current?.setAttribute("x1", x);
      head.current?.setAttribute("x2", x);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, clock]);

  useEffect(() => () => void ctxRef.current?.close(), []);

  const wave = useMemo(() => waveform(900), []);
  const wavePath = useMemo(
    () =>
      wave
        .map((v, i) => `${i === 0 ? "M" : "L"}${((i / (wave.length - 1)) * 600).toFixed(1)},${(60 - v * 50).toFixed(1)}`)
        .join(" "),
    [wave]
  );

  const play = async () => {
    const ctx = ctxRef.current ?? new AudioContext();
    ctxRef.current = ctx;
    if (ctx.state === "suspended") await ctx.resume();

    const pitch = shifted ? 4 : 1;
    const duration = DURATION * stretch + 0.05;
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.ceil(duration * rate), rate);
    const data = buffer.getChannelData(0);
    let phase = 0;
    for (let i = 0; i < data.length; i++) {
      const tPhys = i / rate / stretch;
      const { f, a } = signalAt(Math.min(tPhys, DURATION));
      phase += (2 * Math.PI * f * pitch) / rate;
      const fadeIn = Math.min(1, i / (rate * 0.01));
      data[i] = tPhys > DURATION ? 0 : 0.6 * a * fadeIn * Math.sin(phase);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    const start = ctx.currentTime + 0.04;
    run.current = { start, stretch };
    setPlaying(true);
    source.onended = () => {
      run.current = null;
      setPlaying(false);
    };
    source.start(start);
  };

  const option = (active: boolean, label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[44px] rounded-full border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${
        active ? "border-white bg-white text-black" : "border-white/25 text-white/80 hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  return (
    <figure className="not-prose relative left-1/2 my-16 w-screen -translate-x-1/2">
      <div ref={stage} className="relative h-[min(88vh,58rem)] min-h-[36rem] overflow-hidden bg-black">
        {live ? (
          <MergerScene active={inView} animate={!reducedMotion} label={t.scene} clock={clock} onFail={() => setFailed(true)} />
        ) : (
          <Still name="waves" format="banner" />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#050610,transparent_16%),linear-gradient(to_top,#050610_6%,rgb(5_6_16/0.72)_30%,transparent_54%)]"
        />
        <MediaBadge kind={live ? "computed" : "rendered"} locale={locale} className="pointer-events-none absolute right-4 top-20 sm:right-6" />
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-sans text-[clamp(2.6rem,min(6.6vw,12vh),6rem)] font-light leading-[0.95] tracking-[-0.045em] text-white">{t.title}</p>
              <p className="mt-3 text-base text-white/80">{t.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => void play()}
              disabled={playing}
              className="pointer-events-auto min-h-[56px] rounded-full bg-white px-8 text-base font-semibold text-black transition-transform hover:scale-[1.03] disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95"
            >
              {playing ? t.playing : `▶ ${t.play}`}
            </button>
          </div>
          <svg viewBox="0 0 600 120" preserveAspectRatio="none" className="mt-4 h-24 w-full sm:h-28" role="img" aria-label={t.waveAria}>
            <line x1="0" y1="60" x2="600" y2="60" stroke="rgba(255,255,255,0.15)" vectorEffect="non-scaling-stroke" />
            <path d={wavePath} fill="none" stroke="#8fd0ff" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
            <line ref={head} x1="0" y1="4" x2="0" y2="116" stroke="#ffffff" strokeWidth="2" vectorEffect="non-scaling-stroke" opacity={playing ? 0.95 : 0} />
          </svg>
        </figcaption>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="flex flex-wrap gap-x-10 gap-y-4">
          <div role="group" aria-label={t.speedLabel} className="flex flex-wrap items-center gap-2">
            <span aria-hidden="true" className="mr-1 text-sm text-white/60">
              {t.speedLabel}
            </span>
            {option(stretch === 30, t.speedVerySlow, () => setStretch(30))}
            {option(stretch === 6, t.speedSlow, () => setStretch(6))}
            {option(stretch === 1, t.speedReal, () => setStretch(1))}
          </div>
          <div role="group" aria-label={t.pitchLabel} className="flex flex-wrap items-center gap-2">
            <span aria-hidden="true" className="mr-1 text-sm text-white/60">
              {t.pitchLabel}
            </span>
            {option(shifted, t.pitchShifted, () => setShifted(true))}
            {option(!shifted, t.pitchReal, () => setShifted(false))}
          </div>
        </div>
        <div className="mt-6 grid max-w-5xl gap-x-10 gap-y-3 text-sm leading-relaxed text-text-muted md:grid-cols-2">
          <div>
            <MediaBadge kind="synthesized" locale={locale} className="mb-2" />
            <p>{t.note}</p>
            {!shifted && <p className="mt-2 text-white">{t.speakers}</p>}
          </div>
          <p>{t.sceneNote}</p>
        </div>
      </div>
    </figure>
  );
}
