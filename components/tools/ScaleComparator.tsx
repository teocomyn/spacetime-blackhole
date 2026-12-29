"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { MASS_PRESETS, SIZE_REFERENCES } from "@/lib/blackHoles";
import { SOLAR_MASS, formatLength, formatNumber, schwarzschildRadius } from "@/lib/physics";

const TEXT = {
  fr: {
    pick: "Choisissez un trou noir",
    ratio: (r: string, ref: string) => `L'horizon est ${r} fois plus grand que ${ref}.`,
    ratioSmaller: (r: string, ref: string) => `L'horizon est ${r} fois plus petit que ${ref}.`,
    diameter: "Diamètre de l'horizon",
    solar: "masses solaires",
    ladder: "Tous les trous noirs sur une échelle logarithmique (chaque graduation multiplie la taille par 1 000)",
    hypothetical: "hypothétique",
    hint: "Les deux sont dessinés à la même échelle. L'objet de comparaison est ramené à un disque.",
  },
  en: {
    pick: "Pick a black hole",
    ratio: (r: string, ref: string) => `The horizon is ${r} times larger than ${ref}.`,
    ratioSmaller: (r: string, ref: string) => `The horizon is ${r} times smaller than ${ref}.`,
    diameter: "Horizon diameter",
    solar: "solar masses",
    ladder: "Every black hole on a logarithmic scale (each tick multiplies the size by 1,000)",
    hypothetical: "hypothetical",
    hint: "Both are drawn to the same scale. The comparison object is reduced to a disc.",
  },
} as const;

const PRESETS = MASS_PRESETS.filter((p) => p.id !== "asteroid" && p.id !== "moon");
const WIDTH = 1000;
const GROUND = 440;
const GAP = 60;
const BARE = 100;

/** Place un disque dessiné au rayon 100 : seule la transformation change, donc le passage d'une taille à l'autre s'anime. */
const place = (x: number, r: number) => ({
  transform: `translate(${x}px, ${GROUND - r}px) scale(${r / BARE})`,
  transition: "transform 900ms cubic-bezier(0.2, 0.8, 0.2, 1)",
});

export default function ScaleComparator() {
  const { locale, reducedMotion } = useApp();
  const t = TEXT[locale];
  const [selected, setSelected] = useState("sgr-a");

  const preset = PRESETS.find((p) => p.id === selected) ?? PRESETS[0];
  const diameter = 2 * schwarzschildRadius(preset.mass);

  // Objet de référence : le plus proche en ordre de grandeur, pour que les deux restent visibles.
  const reference = SIZE_REFERENCES.reduce((best, ref) =>
    Math.abs(Math.log10(ref.size / diameter)) < Math.abs(Math.log10(best.size / diameter)) ? ref : best
  );
  const scale = Math.min((WIDTH - GAP - 80) / (diameter + reference.size), 400 / Math.max(diameter, reference.size));
  const hole = Math.max(2, (diameter / 2) * scale);
  const other = Math.max(2, (reference.size / 2) * scale);
  const left = (WIDTH - 2 * (hole + other) - GAP) / 2;
  const ratio = diameter / reference.size;
  const sentence =
    ratio >= 1
      ? t.ratio(formatNumber(ratio, locale, 2), reference[locale])
      : t.ratioSmaller(formatNumber(1 / ratio, locale, 2), reference[locale]);
  const still = reducedMotion ? { transition: "none" } : null;

  const minLog = -3;
  const maxLog = 15;
  const ladderX = (size: number) => 20 + ((Math.log10(size) - minLog) / (maxLog - minLog)) * 960;

  return (
    <div className="breakout not-prose">
      <fieldset>
        <legend className="mb-3 text-base text-white">{t.pick}</legend>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={selected === p.id}
              onClick={() => setSelected(p.id)}
              className={`min-h-[44px] rounded-full border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${
                selected === p.id ? "border-white bg-white text-black" : "border-white/20 text-white/75 hover:border-white/50 hover:text-white"
              }`}
            >
              {p.name[locale]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-12 flex flex-wrap items-end justify-between gap-x-12 gap-y-4" aria-live="polite">
        <div>
          <p className="font-sans text-[clamp(2.6rem,7.5vw,6.5rem)] font-extralight leading-none tracking-[-0.05em] text-white">{formatLength(diameter, locale)}</p>
          <p className="mt-3 text-base text-text-muted">
            {t.diameter}, {formatNumber(preset.mass / SOLAR_MASS, locale)} {t.solar}
            {preset.hypothetical && ` (${t.hypothetical})`}
          </p>
        </div>
        <p className="max-w-md text-lg leading-relaxed text-text-secondary">
          <span className="text-white">{sentence}</span> {preset.note[locale]}
        </p>
      </div>

      <svg viewBox={`0 0 ${WIDTH} 500`} className="mt-10 h-auto w-full overflow-visible" role="img" aria-label={sentence}>
        <defs>
          <radialGradient id="scale-glow">
            <stop offset="62%" stopColor="#ffb347" stopOpacity="0" />
            <stop offset="71%" stopColor="#ffd9a3" stopOpacity="0.95" />
            <stop offset="77%" stopColor="#ff8a3c" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ff6a1e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <line x1="0" x2={WIDTH} y1={GROUND} y2={GROUND} stroke="rgb(255 255 255 / 0.2)" />
        <g style={{ ...place(left + hole, hole), ...still }}>
          <circle r={BARE * 1.4} fill="url(#scale-glow)" />
          <circle r={BARE} fill="#000" />
        </g>
        <g style={{ ...place(left + 2 * hole + GAP + other, other), ...still }}>
          <circle r={BARE} fill="rgb(143 208 255 / 0.1)" stroke="#8fd0ff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <dl className="mt-2 flex flex-wrap justify-center gap-x-10 gap-y-2 text-base">
        <div className="flex items-center gap-2.5">
          <dt aria-hidden="true" className="h-3.5 w-3.5 rounded-full bg-black shadow-[0_0_0_2px_#ffb347]" />
          <dd className="text-white">{preset.name[locale]}</dd>
        </div>
        <div className="flex items-center gap-2.5">
          <dt aria-hidden="true" className="h-3.5 w-3.5 rounded-full border border-[#8fd0ff] bg-[#8fd0ff]/20" />
          <dd className="text-white">
            {reference[locale]}, {formatLength(reference.size, locale)}
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-center text-sm text-text-muted">{t.hint}</p>

      <figure className="mt-20">
        <figcaption className="mb-6 text-base text-text-secondary">{t.ladder}</figcaption>
        <div className="overflow-x-auto pb-2" tabIndex={0} role="group" aria-label={t.ladder}>
          <svg viewBox="0 0 1000 270" className="h-auto w-full min-w-[820px]" role="img" aria-label={t.ladder}>
            <line x1="20" y1="80" x2="980" y2="80" stroke="rgb(255 255 255 / 0.25)" />
            {[-3, 0, 3, 6, 9, 12, 15].map((exp) => (
              <g key={exp}>
                <line x1={ladderX(10 ** exp)} y1="72" x2={ladderX(10 ** exp)} y2="88" stroke="rgb(255 255 255 / 0.5)" />
                <text x={ladderX(10 ** exp)} y="106" textAnchor={exp === -3 ? "start" : exp === 15 ? "end" : "middle"} fill="#b7c1cc" fontSize="12">
                  {formatLength(10 ** exp, locale)}
                </text>
              </g>
            ))}
            {SIZE_REFERENCES.filter((r) => r.size >= 1e-3 && r.size <= 1e15).map((ref) => (
              <g key={ref.en}>
                <circle cx={ladderX(ref.size)} cy="80" r="3" fill="#8fd0ff" />
                <text x={ladderX(ref.size)} y="128" fill="#8c97a4" fontSize="12" textAnchor="end" transform={`rotate(-35 ${ladderX(ref.size)} 128)`}>
                  {ref[locale]}
                </text>
              </g>
            ))}
            {PRESETS.map((p, i) => {
              const x = ladderX(2 * schwarzschildRadius(p.mass));
              const active = p.id === preset.id;
              return (
                <g key={p.id}>
                  <line x1={x} y1={active ? 34 : 48 + (i % 3) * 6} x2={x} y2="80" stroke="#ffb347" strokeOpacity={active ? 1 : 0.4} />
                  <circle cx={x} cy="80" r={active ? 7 : 4} fill="#000" stroke="#ffb347" strokeWidth={active ? 2 : 1} />
                  {active && (
                    <text x={x} y="24" textAnchor={x > 900 ? "end" : x < 100 ? "start" : "middle"} fill="#fff" fontSize="16">
                      {p.name[locale]}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </figure>
    </div>
  );
}
