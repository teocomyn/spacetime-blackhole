"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";

// Âges de l'Univers calculés pour les décalages vers le rouge publiés (cosmologie Planck 2018).
// Masses en logarithme de masses solaires : valeur centrale, puis fourchette publiée.
const OBJECTS = [
  { id: "gnz11", name: "GN-z11", age: 437, z: "10,6", log: 6.2, range: [5.9, 6.5], anchor: "end", dx: -11, dy: 5 },
  { id: "uhz1", name: "UHZ1", age: 469, z: "10,07", log: 7.5, range: [7, 8], anchor: "end", dx: -11, dy: -4 },
  { id: "capers", name: "CAPERS-LRD-z9", age: 523, z: "9,29", log: 7.58, range: [6.65, 8.5], anchor: "middle", dx: 0, dy: -8, labelLog: 8.5 },
  { id: "mom", name: "MoM-BH*-1", age: 660, z: null, log: 5, range: null, anchor: "middle", dx: 0, dy: 22 },
  { id: "qso1", name: "Abell2744-QSO1", age: 757, z: "7,04", log: 7.7, range: null, anchor: "end", dx: -11, dy: -8 },
] as const;

/** Croissance à la limite d'Eddington, rendement 10 % : la masse est multipliée par e tous les 50 millions d'années. */
const E_FOLD = 50;
const START = 200;
const T = [200, 800] as const;
const L = [2, 9] as const;

const TEXT = {
  fr: {
    title: "Des géants trop précoces",
    axisX: "Âge de l'Univers (millions d'années)",
    axisY: "Masse (en soleils)",
    light: "Germe de 100 soleils",
    heavy: ["Germe de", "100 000 soleils"],
    mass: "masse",
    age: "vu à",
    unit: "millions d'années",
    redshift: "décalage z",
    table: "Voir les données en tableau",
    object: "Objet",
    note: "Les deux courbes montrent la croissance la plus rapide possible en régime normal, sans aucune pause depuis 200 millions d'années : la masse double tous les 35 millions d'années. Au-dessus d'une courbe, ce germe ne suffit pas. Les barres donnent la fourchette publiée quand elle existe ; toutes ces masses restent des estimations.",
    log: (v: number) => `10${sup(v)}`,
  },
  en: {
    title: "Giants too soon",
    axisX: "Age of the Universe (million years)",
    axisY: "Mass (in Suns)",
    light: "Seed of 100 Suns",
    heavy: ["Seed of", "100,000 Suns"],
    mass: "mass",
    age: "seen at",
    unit: "million years",
    redshift: "redshift z",
    table: "See the data as a table",
    object: "Object",
    note: "The two curves show the fastest growth possible in the normal regime, without a single pause since 200 million years: the mass doubles every 35 million years. Above a curve, that seed is not enough. Bars give the published range when there is one; all these masses remain estimates.",
    log: (v: number) => `10${sup(v)}`,
  },
} as const;

const DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function sup(value: number) {
  return String(value).replace(/\d/g, (d) => DIGITS[Number(d)]);
}

const MASSES: Record<(typeof OBJECTS)[number]["id"], { fr: string; en: string }> = {
  gnz11: { fr: "1,6 million (0,8 à 3,2)", en: "1.6 million (0.8 to 3.2)" },
  uhz1: { fr: "10 à 100 millions", en: "10 to 100 million" },
  capers: { fr: "38 millions (4,5 à 316)", en: "38 million (4.5 to 316)" },
  mom: { fr: "environ 100 000", en: "about 100,000" },
  qso1: { fr: "environ 50 millions", en: "about 50 million" },
};

function Plot({ width, height, font }: { width: number; height: number; font: number }) {
  const { locale } = useApp();
  const t = TEXT[locale];
  const [hover, setHover] = useState<number | null>(null);
  const left = font * 3.6;
  const right = 14;
  const top = 14;
  const bottom = font * 3.6;
  const x = (age: number) => left + ((age - T[0]) / (T[1] - T[0])) * (width - left - right);
  const y = (log: number) => height - bottom - ((log - L[0]) / (L[1] - L[0])) * (height - top - bottom);
  const logAt = (seed: number, age: number) => seed + (age - START) / E_FOLD / Math.LN10;
  const heavyEnd = START + (L[1] - 5) * Math.LN10 * E_FOLD;
  const item = hover === null ? null : OBJECTS[hover];

  return (
    <div className="relative" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full" aria-hidden="true">
        {[2, 3, 4, 5, 6, 7, 8, 9].map((v) => (
          <g key={v}>
            <line x1={left} x2={width - right} y1={y(v)} y2={y(v)} stroke="#ffffff" strokeOpacity={v === 2 ? 0.28 : 0.07} />
            <text x={left - 8} y={y(v) + font * 0.35} textAnchor="end" fontSize={font} fill="#b7c1cc">
              {t.log(v)}
            </text>
          </g>
        ))}
        {[200, 400, 600, 800].map((v) => (
          <text key={v} x={x(v)} y={height - bottom + font * 1.5} textAnchor={v === 800 ? "end" : "middle"} fontSize={font} fill="#b7c1cc">
            {v}
          </text>
        ))}
        <text x={(left + width - right) / 2} y={height - font * 0.5} textAnchor="middle" fontSize={font} fill="#b7c1cc">
          {t.axisX}
        </text>

        <line x1={x(200)} y1={y(2)} x2={x(800)} y2={y(logAt(2, 800))} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" />
        <line x1={x(200)} y1={y(5)} x2={x(heavyEnd)} y2={y(9)} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="6 5" />
        <text x={x(300) + 10} y={y(logAt(2, 300)) + font * 1.1} fontSize={font} fill="#ffffff">
          {t.light}
        </text>
        <text x={x(200) + 8} y={y(7.02) - font * 1.25} fontSize={font} fill="#ffffff">
          {t.heavy[0]}
          <tspan x={x(200) + 8} dy={font * 1.25}>
            {t.heavy[1]}
          </tspan>
        </text>

        {OBJECTS.map((o, i) => (
          <g key={o.id} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
            {o.range && (
              <line x1={x(o.age)} x2={x(o.age)} y1={y(o.range[0])} y2={y(o.range[1])} stroke="#ffb347" strokeOpacity="0.55" strokeWidth="2" />
            )}
            <circle cx={x(o.age)} cy={y(o.log)} r={hover === i ? 7 : 5.5} fill="#ffb347" stroke="#050610" strokeWidth="2" />
            <text x={x(o.age) + o.dx} y={y("labelLog" in o ? o.labelLog : o.log) + o.dy} textAnchor={o.anchor} fontSize={font} fill="#ffffff" stroke="#050610" strokeWidth="3" paintOrder="stroke">
              {o.name}
            </text>
            <circle cx={x(o.age)} cy={y(o.log)} r="18" fill="transparent" />
          </g>
        ))}
      </svg>
      <span className="absolute left-0 top-0 -translate-y-full pb-1 text-xs text-text-secondary">{t.axisY}</span>
      {item && (
        <div
          className="pointer-events-none absolute z-10 w-48 rounded-lg border border-white/15 bg-bg-primary p-3 text-xs leading-relaxed text-text-secondary shadow-xl"
          style={{
            left: `${(x(item.age) / width) * 100}%`,
            top: `${(y(item.log) / height) * 100}%`,
            transform: `translate(${item.age > 500 ? "calc(-100% - 14px)" : "14px"}, 14px)`,
          }}
        >
          <span className="block font-semibold text-white">{item.name}</span>
          <span className="block">
            {t.mass}
            {locale === "fr" ? " : " : ": "}
            {MASSES[item.id][locale]}
          </span>
          <span className="block">
            {t.age} {item.age} {t.unit}
          </span>
        </div>
      )}
    </div>
  );
}

export default function EarlyGiants() {
  const { locale } = useApp();
  const t = TEXT[locale];
  return (
    <figure className="breakout not-prose !my-16">
      <p className="font-sans text-[clamp(1.9rem,4vw,3.1rem)] font-light leading-[1.06] tracking-[-0.03em] text-white">{t.title}</p>
      <div className="mt-10 sm:hidden">
        <Plot width={340} height={380} font={11} />
      </div>
      <div className="mt-10 hidden sm:block">
        <Plot width={960} height={500} font={14} />
      </div>
      <figcaption className="mt-5 max-w-[80ch] text-sm leading-relaxed text-text-muted">{t.note}</figcaption>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-text-secondary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan">{t.table}</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums text-text-secondary">
            <thead>
              <tr className="border-b border-white/10 text-text-muted">
                <th className="py-2 pr-4 font-medium">{t.object}</th>
                <th className="py-2 pr-4 font-medium">{t.axisX}</th>
                <th className="py-2 pr-4 font-medium">{t.redshift}</th>
                <th className="py-2 font-medium">{t.axisY}</th>
              </tr>
            </thead>
            <tbody>
              {OBJECTS.map((o) => (
                <tr key={o.id} className="border-b border-white/5">
                  <th scope="row" className="py-2 pr-4 font-medium text-white">
                    {o.name}
                  </th>
                  <td className="py-2 pr-4">{o.age}</td>
                  <td className="py-2 pr-4">{o.z ? (locale === "fr" ? o.z : o.z.replace(",", ".")) : "–"}</td>
                  <td className="py-2">{MASSES[o.id][locale]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
