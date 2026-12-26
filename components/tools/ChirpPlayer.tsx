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
    title: "La fusion de GW150914, son et image",
    play: "Écouter",
    playing: "Lecture…",
    pitchLabel: "Hauteur",
    pitchReal: "Fréquences réelles (35 à 250 Hz)",
    pitchShifted: "Transposé de deux octaves",
    speedLabel: "Vitesse",
    speedReal: "Temps réel (0,2 s)",
    speedSlow: "Ralenti ×6",
    speedVerySlow: "Ralenti ×30",
    scene: "Deux trous noirs qui tournent l'un autour de l'autre ; glissez pour changer d'angle",
    sceneNote:
      "L'image suit la même horloge que le son. L'écart entre les trous noirs vient de la loi de Kepler ; la déviation de la lumière additionne l'effet des deux trous noirs, une approximation. La spirale bleue figure l'onde émise : invisible en réalité, elle est ici très exagérée et resserrée.",
    note:
      "Son calculé dans votre navigateur à partir d'un modèle simplifié : spirale newtonienne pour une masse de chirp de 30 masses solaires, puis vibration amortie du trou noir final. Ce n'est pas l'enregistrement de LIGO, mais il en reproduit l'allure : une montée en fréquence et en volume de 35 à environ 150 Hz en 0,2 seconde.",
    speakers: "Les fréquences réelles sont graves : utilisez un casque ou choisissez la version transposée.",
    waveAria: "Forme d'onde : des oscillations de plus en plus rapides et amples, puis une extinction brutale.",
  },
  en: {
    title: "The GW150914 merger, sound and picture",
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
      className={`min-h-[40px] rounded-full border px-4 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${
        active ? "border-accent-cyan/50 bg-accent-cyan/10 text-accent-cyan" : "border-white/10 text-text-secondary hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  return (
    <figure className="not-prose my-10 rounded-2xl border border-white/10 bg-bg-secondary/50 p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <figcaption className="font-sans text-lg font-light text-white">{t.title}</figcaption>
        <MediaBadge kind="synthesized" locale={locale} />
      </div>

      <div ref={stage} className="relative -mx-4 mb-5 aspect-[4/3] overflow-hidden bg-black sm:-mx-6 sm:aspect-[16/9]">
        {live ? (
          <MergerScene active={inView} animate={!reducedMotion} label={t.scene} clock={clock} onFail={() => setFailed(true)} />
        ) : (
          <Still name="waves" format="banner" />
        )}
        <MediaBadge kind={live ? "computed" : "rendered"} locale={locale} className="pointer-events-none absolute bottom-3 left-3" />
      </div>

      <svg viewBox="0 0 600 120" className="h-auto w-full" role="img" aria-label={t.waveAria}>
        <line x1="0" y1="60" x2="600" y2="60" stroke="rgba(255,255,255,0.1)" />
        <path d={wavePath} fill="none" stroke="#00e5ff" strokeWidth="1.4" />
        <line ref={head} x1="0" y1="4" x2="0" y2="116" stroke="#ffffff" strokeWidth="1.5" opacity={playing ? 0.9 : 0} />
      </svg>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void play()}
          disabled={playing}
          className="min-h-[44px] rounded-full bg-white px-6 text-sm font-semibold text-black transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        >
          {playing ? t.playing : `▶ ${t.play}`}
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div role="group" aria-label={t.pitchLabel} className="flex flex-wrap gap-2">
          {option(shifted, t.pitchShifted, () => setShifted(true))}
          {option(!shifted, t.pitchReal, () => setShifted(false))}
        </div>
        <div role="group" aria-label={t.speedLabel} className="flex flex-wrap gap-2">
          {option(stretch === 30, t.speedVerySlow, () => setStretch(30))}
          {option(stretch === 6, t.speedSlow, () => setStretch(6))}
          {option(stretch === 1, t.speedReal, () => setStretch(1))}
        </div>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-text-muted">{t.note}</p>
      <p className="mt-2 text-xs leading-relaxed text-text-muted">{t.sceneNote}</p>
      {!shifted && <p className="mt-2 text-xs text-text-muted">{t.speakers}</p>}
    </figure>
  );
}
