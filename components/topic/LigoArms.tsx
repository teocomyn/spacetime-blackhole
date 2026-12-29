import type { Locale } from "@/context/AppContext";

const TEXT = {
  fr: { laser: "Laser", detector: "Détecteur", armX: "Bras de 4 km", note: "Schéma : au passage d'une onde, un bras s'allonge pendant que l'autre raccourcit. L'effet est grossi près de cent milliards de milliards de fois.", label: "Schéma de LIGO : un laser se partage entre deux bras perpendiculaires dont les longueurs varient en sens inverse." },
  en: { laser: "Laser", detector: "Detector", armX: "4 km arm", note: "Diagram: as a wave passes, one arm lengthens while the other shortens. The effect is magnified nearly a hundred billion billion times.", label: "Diagram of LIGO: a laser splits between two perpendicular arms whose lengths vary in opposite directions." },
} as const;

/** L'interféromètre de LIGO, dont les bras respirent en sens inverse au passage d'une onde. */
export default function LigoArms({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  return (
    <figure className="breakout not-prose grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
      <svg viewBox="0 0 520 360" role="img" aria-label={t.label} className="h-auto w-full overflow-visible">
        <g stroke="#ffffff" strokeOpacity="0.12" strokeWidth="26" strokeLinecap="round">
          <path d="M150 260H470M150 260V30" />
        </g>
        <path d="M40 260H150M150 260V322" stroke="#ff5a4d" strokeWidth="3" />
        <g className="ligo-x" style={{ transformOrigin: "150px 260px" }}>
          <path d="M150 260H440" stroke="#ff5a4d" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <rect x="440" y="240" width="9" height="40" rx="2" fill="#fff" />
        </g>
        <g className="ligo-y" style={{ transformOrigin: "150px 260px" }}>
          <path d="M150 260V60" stroke="#ff5a4d" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <rect x="130" y="51" width="40" height="9" rx="2" fill="#fff" />
        </g>
        <path d="M134 276L166 244" stroke="#9fd2ff" strokeWidth="5" strokeLinecap="round" />
        <rect x="6" y="246" width="40" height="28" rx="5" fill="#fff" />
        <circle cx="150" cy="330" r="13" fill="#2a1210" stroke="#fff" strokeOpacity="0.6" />
        <circle cx="150" cy="330" r="9" fill="#ff8a5c" className="ligo-light" />
        <g fill="#fff" fillOpacity="0.8" fontSize="14">
          <text x="6" y="298">
            {t.laser}
          </text>
          <text x="172" y="335">
            {t.detector}
          </text>
          <text x="300" y="298">
            {t.armX}
          </text>
          <text x="180" y="120">
            {t.armX}
          </text>
        </g>
      </svg>
      <figcaption className="text-sm leading-relaxed text-text-secondary">{t.note}</figcaption>
    </figure>
  );
}
