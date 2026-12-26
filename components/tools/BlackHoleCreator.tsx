"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MediaBadge from "@/components/topic/MediaBadge";
import StillNotice from "@/components/blackhole/StillNotice";
import { useApp } from "@/context/AppContext";
import { useIntersectionActive } from "@/hooks/useIntersectionActive";
import { useRayTracing } from "@/hooks/useRayTracing";
import { SITE_URL } from "@/lib/constants";
import { DEFAULT_HOLE, HOLE_LIMITS, HOLE_PRESETS, parseHole, serializeHole, type HoleConfig } from "@/lib/holeConfig";
import {
  C,
  G,
  SOLAR_MASS,
  formatDuration,
  formatLength,
  formatNumber,
  formatTemperature,
  kerrHawkingTemperature,
  kerrHorizon,
  kerrIsco,
  kerrOrbitalPeriod,
  kerrTimeFactor,
} from "@/lib/physics";

const KerrScene = dynamic(() => import("@/components/blackhole/KerrScene"), { ssr: false });

const TEXT = {
  fr: {
    scene: "Trou noir en rotation : glissez pour tourner autour, ou utilisez les flèches du clavier",
    drag: "Glissez pour tourner autour",
    presets: "Modèles",
    mass: "Masse",
    solar: "masses solaires",
    spin: "Rotation",
    spinHint: (v: string) => `${v} % du maximum`,
    view: "Angle de vue",
    viewHint: (v: number) => (Math.abs(v) < 12 ? `${v}°, par la tranche` : Math.abs(v) > 60 ? `${v}°, presque de face` : `${v}°`),
    kelvin: "Couleur du disque",
    distance: "Distance",
    distanceHint: (v: string) => `${v} rayons gravitationnels`,
    disk: "Disque de gaz",
    jets: "Jets (illustration)",
    doppler: "Vraies couleurs (Doppler)",
    values: "Ce que disent les équations",
    horizon: "Diamètre de l'horizon",
    isco: "Dernière orbite stable",
    iscoNote: "distance au centre",
    period: "Une orbite au bord du disque",
    periodNote: "vue de très loin",
    time: "1 heure sur cette orbite",
    timeNote: "écoulée au loin",
    hawking: "Température de Hawking",
    share: "Partager ce trou noir",
    copy: "Copier le lien",
    copied: "Copié",
    image: "Télécharger l'image",
    rendering: (p: number) => `Calcul en cours… ${p} %`,
    exportFailed: "L'image n'a pas pu être calculée sur cet appareil.",
    formats: { desktop: "Ordinateur (2560 × 1440)", phone: "Téléphone (1290 × 2796)", square: "Carré (1600 × 1600)" },
    formatLabel: "Format de l'image",
    embed: "Intégrer à votre site ou à votre cours",
    embedHint: "Collez ce code dans une page web : le trou noir s'affiche avec vos réglages, sans publicité ni traceur.",
    embedCopy: "Copier le code",
    file: "trou-noir",
    shareTitle: "Mon trou noir, calculé rayon par rayon",
    reset: "Réinitialiser",
  },
  en: {
    scene: "Spinning black hole: drag to orbit around it, or use the arrow keys",
    drag: "Drag to orbit",
    presets: "Models",
    mass: "Mass",
    solar: "solar masses",
    spin: "Spin",
    spinHint: (v: string) => `${v}% of the maximum`,
    view: "Viewing angle",
    viewHint: (v: number) => (Math.abs(v) < 12 ? `${v}°, edge-on` : Math.abs(v) > 60 ? `${v}°, nearly face-on` : `${v}°`),
    kelvin: "Disk colour",
    distance: "Distance",
    distanceHint: (v: string) => `${v} gravitational radii`,
    disk: "Gas disk",
    jets: "Jets (illustration)",
    doppler: "True colours (Doppler)",
    values: "What the equations say",
    horizon: "Horizon diameter",
    isco: "Last stable orbit",
    iscoNote: "distance from the centre",
    period: "One orbit at the disk's edge",
    periodNote: "seen from far away",
    time: "1 hour on that orbit",
    timeNote: "elapsed far away",
    hawking: "Hawking temperature",
    share: "Share this black hole",
    copy: "Copy the link",
    copied: "Copied",
    image: "Download the image",
    rendering: (p: number) => `Computing… ${p}%`,
    exportFailed: "The image could not be computed on this device.",
    formats: { desktop: "Desktop (2560 × 1440)", phone: "Phone (1290 × 2796)", square: "Square (1600 × 1600)" },
    formatLabel: "Image format",
    embed: "Embed it in your site or course",
    embedHint: "Paste this code into a web page: the black hole shows with your settings, with no ads or trackers.",
    embedCopy: "Copy the code",
    file: "black-hole",
    shareTitle: "My black hole, computed ray by ray",
    reset: "Reset",
  },
} as const;

const FORMATS = { desktop: [2560, 1440], phone: [1290, 2796], square: [1600, 1600] } as const;
type Format = keyof typeof FORMATS;

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan";
const pill = `min-h-[40px] rounded-full border px-4 text-xs transition-colors ${focus}`;
const on = "border-accent-cyan/50 bg-accent-cyan/10 text-accent-cyan";
const off = "border-white/10 text-text-secondary hover:text-white";

const [MASS_MIN, MASS_MAX] = HOLE_LIMITS.mass;
const massToSlider = (m: number) => Math.log(m / MASS_MIN) / Math.log(MASS_MAX / MASS_MIN);
const sliderToMass = (s: number) => Number((MASS_MIN * Math.pow(MASS_MAX / MASS_MIN, s)).toPrecision(3));

function Slider({
  id,
  label,
  value,
  text,
  min,
  max,
  step,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  text: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id} className="text-white">
          {label}
        </label>
        <span className="text-right text-xs tabular-nums text-text-secondary">{text}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-8 w-full cursor-pointer accent-accent-cyan"
      />
    </div>
  );
}

export default function BlackHoleCreator() {
  const { locale, reducedMotion } = useApp();
  const t = TEXT[locale];
  const [config, setConfig] = useState<HoleConfig>(DEFAULT_HOLE);
  const [loaded, setLoaded] = useState(false);
  const [preset, setPreset] = useState<string | null>(null);
  const [format, setFormat] = useState<Format>("desktop");
  const [progress, setProgress] = useState<number | null>(null);
  const [exportFailed, setExportFailed] = useState(false);
  const [copied, setCopied] = useState<"link" | "code" | null>(null);
  const [failed, setFailed] = useState(false);
  const able = useRayTracing();
  const stage = useRef<HTMLDivElement>(null);
  const inView = useIntersectionActive(stage, 0);
  const azimuth = useRef(0.3);

  // Les réglages viennent de l'adresse, puis l'adresse suit les réglages.
  useEffect(() => {
    setConfig(parseHole(window.location.search));
    if (window.matchMedia("(max-width: 640px)").matches) setFormat("phone");
    setLoaded(true);
  }, []);
  const query = useMemo(() => serializeHole(config), [config]);
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, loaded]);

  const update = useCallback((patch: Partial<HoleConfig>) => {
    setConfig((c) => ({ ...c, ...patch }));
    setPreset(null);
  }, []);
  const onView = useCallback((view: number) => {
    setConfig((c) => ({ ...c, view: Math.max(HOLE_LIMITS.view[0], Math.min(HOLE_LIMITS.view[1], view)) }));
  }, []);
  const onAzimuth = useCallback((value: number) => {
    azimuth.current = value;
  }, []);

  const values = useMemo(() => {
    const kg = config.mass * SOLAR_MASS;
    const rg = (G * kg) / (C * C);
    const isco = kerrIsco(config.spin);
    return [
      { label: t.horizon, value: formatLength(2 * kerrHorizon(config.spin) * rg, locale) },
      { label: t.isco, value: formatLength(isco * rg, locale), note: t.iscoNote },
      { label: t.period, value: formatDuration(kerrOrbitalPeriod(kg, config.spin, isco), locale), note: t.periodNote },
      { label: t.time, value: formatDuration(3600 * kerrTimeFactor(config.spin, isco), locale), note: t.timeNote },
      { label: t.hawking, value: formatTemperature(kerrHawkingTemperature(kg, config.spin), locale) },
    ];
  }, [config.mass, config.spin, locale, t]);

  const copy = async (what: "link" | "code", text: string) => {
    await navigator.clipboard?.writeText(text);
    setCopied(what);
    setTimeout(() => setCopied(null), 2500);
  };

  const shareLink = async () => {
    const url = `${SITE_URL}${window.location.pathname}${query ? `?${query}` : ""}`;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: t.shareTitle, url });
      } catch {
        // Partage annulé par la personne.
      }
      return;
    }
    await copy("link", url);
  };

  const download = async () => {
    setExportFailed(false);
    setProgress(0);
    try {
      const { exportHole } = await import("@/lib/render/exportImage");
      const [width, height] = FORMATS[format];
      const blob = await exportHole(config, azimuth.current, width, height, (p) => setProgress(Math.round(p * 100)));
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${t.file}-${width}x${height}.jpg`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    } catch (error) {
      console.error(error);
      setExportFailed(true);
    } finally {
      setProgress(null);
    }
  };

  const embedCode = `<iframe src="${SITE_URL}/embed/${locale}${query ? `?${query}` : ""}" width="100%" height="460" style="border:0;border-radius:16px" loading="lazy" title="${t.shareTitle}"></iframe>`;
  const live = able !== false && !failed;
  const presetNote = HOLE_PRESETS.find((p) => p.id === preset)?.note[locale];
  const n = (value: number, digits = 3) => formatNumber(value, locale, digits);

  const toggle = (key: "disk" | "jets" | "doppler", label: string) => (
    <button key={key} type="button" aria-pressed={config[key]} onClick={() => update({ [key]: !config[key] })} className={`${pill} ${config[key] ? on : off}`}>
      {label}
    </button>
  );

  return (
    <div className="not-prose relative left-1/2 w-[min(94vw,1240px)] -translate-x-1/2">
      <div role="group" aria-label={t.presets} className="mb-4 flex flex-wrap gap-2">
        {HOLE_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={preset === p.id}
            onClick={() => {
              setConfig({ ...DEFAULT_HOLE, ...p.config });
              setPreset(p.id);
            }}
            className={`${pill} ${preset === p.id ? on : off}`}
          >
            {p.name[locale]}
          </button>
        ))}
        <button type="button" onClick={() => { setConfig({ ...DEFAULT_HOLE }); setPreset(null); }} className={`${pill} ${off}`}>
          {t.reset}
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(300px,1fr)] lg:items-start">
        <div className="sticky top-16 z-10 lg:top-20">
          <div ref={stage} className="relative h-[44vh] min-h-[260px] overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.55)] lg:h-[min(72vh,640px)]">
            {live ? (
              able && loaded && (
                <KerrScene config={config} active={inView && progress === null} animate={!reducedMotion} label={t.scene} onView={onView} onAzimuth={onAzimuth} onFail={() => setFailed(true)} />
              )
            ) : (
              <StillNotice name="creator" />
            )}
            <MediaBadge kind={live ? "computed" : "rendered"} locale={locale} className="pointer-events-none absolute bottom-3 left-3" />
            {live && <span className="pointer-events-none absolute bottom-4 right-4 hidden text-[11px] text-white/60 sm:block">{t.drag}</span>}
          </div>
          {presetNote && <p className="mt-3 hidden text-sm leading-relaxed text-text-secondary lg:block">{presetNote}</p>}
        </div>

        <div className="space-y-5 rounded-2xl border border-white/10 bg-bg-secondary/60 p-5">
          {presetNote && <p className="text-sm leading-relaxed text-text-secondary lg:hidden">{presetNote}</p>}
          <Slider id="hole-mass" label={t.mass} value={massToSlider(config.mass)} text={`${n(config.mass)} ${t.solar}`} min={0} max={1} step={0.001} onChange={(s) => update({ mass: sliderToMass(s) })} />
          <Slider id="hole-spin" label={t.spin} value={config.spin} text={t.spinHint(n(config.spin * 100))} min={0} max={0.998} step={0.002} onChange={(spin) => update({ spin })} />
          <Slider id="hole-view" label={t.view} value={config.view} text={t.viewHint(config.view)} min={HOLE_LIMITS.view[0]} max={HOLE_LIMITS.view[1]} step={1} onChange={(view) => update({ view })} />
          <Slider id="hole-kelvin" label={t.kelvin} value={config.kelvin} text={formatTemperature(config.kelvin, locale)} min={HOLE_LIMITS.kelvin[0]} max={HOLE_LIMITS.kelvin[1]} step={100} onChange={(kelvin) => update({ kelvin })} />
          <Slider id="hole-distance" label={t.distance} value={config.distance} text={t.distanceHint(n(config.distance))} min={HOLE_LIMITS.distance[0]} max={HOLE_LIMITS.distance[1]} step={1} onChange={(distance) => update({ distance })} />
          <div className="flex flex-wrap gap-2">
            {toggle("disk", t.disk)}
            {toggle("doppler", t.doppler)}
            {toggle("jets", t.jets)}
          </div>
        </div>
      </div>

      <h2 className="mt-12 font-sans text-xl font-light text-white">{t.values}</h2>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {values.map((item) => (
          <div key={item.label} className="rounded-xl border border-white/10 bg-bg-secondary/60 p-4">
            <dt className="text-xs text-text-secondary">{item.label}</dt>
            <dd className="mt-2 font-sans text-xl font-light tabular-nums text-white">{item.value}</dd>
            {item.note && <dd className="mt-1 text-xs text-text-muted">{item.note}</dd>}
          </div>
        ))}
      </dl>

      <section aria-labelledby="share-title" className="mt-10 rounded-2xl border border-white/10 bg-bg-secondary/60 p-5 sm:p-6">
        <h2 id="share-title" className="font-sans text-xl font-light text-white">
          {t.share}
        </h2>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => void shareLink()} className={`min-h-[44px] rounded-full bg-white px-6 text-sm font-semibold text-black transition-opacity hover:opacity-90 ${focus}`}>
            {copied === "link" ? t.copied : t.copy}
          </button>
          {live && able && (
            <>
              <button type="button" disabled={progress !== null} onClick={() => void download()} className={`min-h-[44px] rounded-full border border-accent-cyan/40 bg-accent-cyan/10 px-6 text-sm text-accent-cyan transition-colors hover:bg-accent-cyan/20 disabled:opacity-70 ${focus}`}>
                {progress === null ? t.image : t.rendering(progress)}
              </button>
              <select aria-label={t.formatLabel} value={format} onChange={(e) => setFormat(e.target.value as Format)} className={`min-h-[44px] rounded-full border border-white/15 bg-bg-primary px-4 text-sm text-text-secondary ${focus}`}>
                {(Object.keys(FORMATS) as Format[]).map((key) => (
                  <option key={key} value={key}>
                    {t.formats[key]}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
        <p role="status" className="mt-3 text-sm text-accent-red">
          {exportFailed ? t.exportFailed : ""}
        </p>
        <details className="mt-3">
          <summary className={`cursor-pointer text-sm text-text-secondary hover:text-white ${focus}`}>{t.embed}</summary>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">{t.embedHint}</p>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-white/10 bg-black/50 p-4 text-xs leading-relaxed text-text-primary/85">{embedCode}</pre>
          <button type="button" onClick={() => void copy("code", embedCode)} className={`mt-3 ${pill} ${off}`}>
            {copied === "code" ? t.copied : t.embedCopy}
          </button>
        </details>
      </section>
    </div>
  );
}
