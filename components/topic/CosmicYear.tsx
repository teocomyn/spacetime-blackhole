import type { Locale } from "@/context/AppContext";

/** Âge de l'Univers en millions d'années (cosmologie Planck 2018). */
const TODAY = 13_787;
const DAY = 86_400_000;

type Event = { age: number; fr: string; en: string; accent?: boolean; hour?: boolean };
const EVENTS: Event[] = [
  { age: 0, fr: "Le Big Bang", en: "The Big Bang" },
  { age: 437, fr: "GN-z11 : un trou noir de 1,6 million de Soleils est déjà là", en: "GN-z11: a black hole of 1.6 million Suns is already there", accent: true },
  { age: TODAY - 4_540, fr: "La Terre se forme", en: "Earth forms" },
  { age: TODAY - 0.3, fr: "Notre espèce apparaît", en: "Our species appears", hour: true },
];

function dateOf(event: Event, locale: Locale) {
  // Année non bissextile, en temps universel.
  const date = new Date(Date.UTC(2023, 0, 1) + (event.age / TODAY) * 365 * DAY);
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const day = date.toLocaleDateString(tag, { day: "numeric", month: "long", timeZone: "UTC" }).replace(/^1 (?=janvier)/, "1er ");
  if (!event.hour) return day;
  const [h, m] = [date.getUTCHours(), String(date.getUTCMinutes()).padStart(2, "0")];
  return locale === "fr" ? `${day}, ${h} h ${m}` : `${day}, ${h}:${m}`;
}

/** Toute l'histoire de l'Univers ramenée à une année. */
export default function CosmicYear({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  return (
    <figure className="breakout not-prose !my-16">
      <figcaption className="max-w-[24ch] text-balance font-sans text-[clamp(1.9rem,4vw,3.1rem)] font-light leading-[1.06] tracking-[-0.03em] text-white">
        {fr ? "Si toute l'histoire de l'Univers tenait en un an" : "If the whole history of the Universe fitted into one year"}
      </figcaption>
      <div aria-hidden="true" className="relative mt-12 h-10">
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/30" />
        {Array.from({ length: 13 }, (_, i) => (
          <span key={i} className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-white/30" style={{ left: `${(i / 12) * 100}%` }} />
        ))}
        {EVENTS.map((event) => (
          <span
            key={event.age}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${event.accent ? "h-5 w-5 bg-[#ffb347] shadow-[0_0_28px_6px_rgb(255_179_71/0.45)]" : "h-3 w-3 bg-white"}`}
            style={{ left: `${(event.age / TODAY) * 100}%` }}
          />
        ))}
      </div>
      <ol className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {EVENTS.map((event) => (
          <li key={event.age}>
            <p className={`font-sans text-2xl font-light tracking-[-0.02em] ${event.accent ? "text-[#ffb347]" : "text-white"}`}>{dateOf(event, locale)}</p>
            <p className="mt-1 text-base leading-snug text-text-secondary">{fr ? event.fr : event.en}</p>
          </li>
        ))}
      </ol>
    </figure>
  );
}
