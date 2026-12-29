"use client";

import { useRef } from "react";
import { useApp } from "@/context/AppContext";
import { useTranslation } from "@/lib/i18n";
import { useTilt } from "@/hooks/useTilt";

const TIMELINE = [
  {
    id: "bekenstein-1973",
    year: "1973",
    authorFr: "Bekenstein",
    authorEn: "Bekenstein",
    titleFr: "L'entropie vit sur la surface",
    titleEn: "Entropy lives on the surface",
    descFr:
      "Bekenstein propose que l'entropie d'un trou noir soit proportionnelle à l'aire de son horizon, pas à son volume. Premier indice holographique.",
    descEn:
      "Bekenstein proposes that a black hole's entropy is proportional to its horizon area, not its volume. The first holographic hint.",
    clearFr: "Comme si la capacité d'une valise dépendait de la surface du cuir, et pas de la place à l'intérieur.",
    clearEn: "As if a suitcase's capacity depended on the area of its leather, not on the room inside.",
    color: "#7fa8e0",
  },
  {
    id: "hawking-1974",
    year: "1974",
    authorFr: "Hawking",
    authorEn: "Hawking",
    titleFr: "Les trous noirs s'évaporent",
    titleEn: "Black holes evaporate",
    descFr:
      "Hawking montre qu'un trou noir rayonne et fixe la formule S = A/4. Naît le paradoxe de l'information : que devient ce qui est tombé dedans ?",
    descEn:
      "Hawking shows that black holes radiate and fixes the formula S = A/4. The information paradox is born: what happens to what fell in?",
    clearFr: "Un glaçon oublié au soleil finit par disparaître. Un trou noir aussi, mais il lui faudrait environ 10⁶⁷ ans pour une masse solaire.",
    clearEn: "An ice cube left in the sun eventually vanishes. So would a black hole, but one solar mass would take about 10⁶⁷ years.",
    color: "#ffb347",
  },
  {
    id: "maldacena-1997",
    year: "1997",
    authorFr: "Maldacena",
    authorEn: "Maldacena",
    titleFr: "L'holographie (AdS/CFT)",
    titleEn: "Holography (AdS/CFT)",
    descFr:
      "Une théorie avec gravité dans un espace Anti-de Sitter équivaut à une théorie quantique sans gravité vivant sur sa frontière, avec une dimension de moins. La gravité se comporte comme un hologramme.",
    descEn:
      "A theory with gravity in Anti-de Sitter space is equivalent to a quantum theory without gravity living on its boundary, with one dimension fewer. Gravity behaves like a hologram.",
    clearFr: "Tout ce qui se passe dans la boîte peut se lire, sans rien perdre, sur l'emballage.",
    clearEn: "Everything that happens inside the box can be read, with nothing lost, on the wrapping.",
    color: "#5fb2ff",
  },
  {
    id: "ryu-takayanagi-2006",
    year: "2006",
    authorFr: "Ryu & Takayanagi",
    authorEn: "Ryu & Takayanagi",
    titleFr: "L'intrication mesure la géométrie",
    titleEn: "Entanglement measures geometry",
    descFr:
      "L'entropie d'intrication d'une région de la frontière est égale à l'aire d'une surface minimale à l'intérieur. Intrication et géométrie deviennent deux langages pour une même réalité.",
    descEn:
      "The entanglement entropy of a boundary region equals the area of a minimal surface in the interior. Entanglement and geometry become two languages for the same reality.",
    clearFr: "Compter les liens entre deux régions revient à mesurer une surface. Plus il y a de liens, plus la surface est grande.",
    clearEn: "Counting the links between two regions amounts to measuring a surface. The more links, the larger the surface.",
    color: "#00e5ff",
  },
  {
    id: "van-raamsdonk-2010",
    year: "2010",
    authorFr: "Van Raamsdonk",
    authorEn: "Van Raamsdonk",
    titleFr: "L'intrication coud l'espace",
    titleEn: "Entanglement stitches space together",
    descFr:
      "Réduire l'intrication entre deux moitiés de la frontière éloigne puis sépare les régions correspondantes de l'espace-temps. Sans intrication, plus d'espace d'un seul tenant.",
    descEn:
      "Reducing the entanglement between two halves of the boundary pulls the corresponding regions of spacetime apart until they disconnect. Without entanglement, space falls apart.",
    clearFr: "Coupez les fils d'un tissu un à un : il s'étire, puis finit en deux morceaux.",
    clearEn: "Cut the threads of a fabric one by one: it stretches, then ends up in two pieces.",
    color: "#b480ff",
  },
  {
    id: "verlinde-2010",
    year: "2010",
    authorFr: "Verlinde",
    authorEn: "Verlinde",
    titleFr: "La gravité serait entropique",
    titleEn: "Gravity may be entropic",
    descFr:
      "Verlinde propose que la gravité ne soit pas une force fondamentale mais émerge statistiquement, comme la pression d'un gaz. Une hypothèse encore débattue.",
    descEn:
      "Verlinde proposes that gravity is not a fundamental force but emerges statistically, like gas pressure. A hypothesis still under debate.",
    clearFr: "Un élastique tendu tire, alors qu'aucune de ses molécules ne tire : la force vient de leur nombre. La gravité serait du même genre.",
    clearEn: "A stretched rubber band pulls, yet none of its molecules does: the force comes from their number. Gravity would be of the same kind.",
    color: "#8fc1e3",
  },
  {
    id: "er-epr-2013",
    year: "2013",
    authorFr: "Maldacena & Susskind",
    authorEn: "Maldacena & Susskind",
    titleFr: "ER = EPR",
    titleEn: "ER = EPR",
    descFr:
      "Conjecture : deux particules intriquées seraient reliées par un trou de ver microscopique. La connectivité de l'espace serait faite d'intrication.",
    descEn:
      "Conjecture: two entangled particles would be linked by a microscopic wormhole. The connectivity of space would be made of entanglement.",
    clearFr: "Un tunnel relierait deux points très éloignés, mais il se refermerait trop vite pour qu'on le traverse.",
    clearEn: "A tunnel would link two very distant points, but it would close too fast for anyone to cross.",
    color: "#ffb347",
  },
  {
    id: "pastawski-2015",
    year: "2015",
    authorFr: "Pastawski, Yoshida, Harlow & Preskill",
    authorEn: "Pastawski, Yoshida, Harlow & Preskill",
    titleFr: "L'espace-temps comme code",
    titleEn: "Spacetime as a code",
    descFr:
      "La correspondance holographique se comporte comme un code correcteur d'erreurs quantique : l'information de l'intérieur est encodée de façon redondante sur la frontière.",
    descEn:
      "The holographic correspondence behaves like a quantum error-correcting code: information from the interior is redundantly encoded on the boundary.",
    clearFr: "Un QR code reste lisible même un peu abîmé. L'espace serait protégé par le même genre de copie de secours.",
    clearEn: "A QR code stays readable even when slightly damaged. Space would be protected by the same kind of backup.",
    color: "#5fb2ff",
  },
  {
    id: "page-curve-2019",
    year: "2019",
    authorFr: "Penington ; Almheiri et al.",
    authorEn: "Penington; Almheiri et al.",
    titleFr: "La courbe de Page retrouvée",
    titleEn: "The Page curve recovered",
    descFr:
      "En ajoutant des « îlots » d'intrication au calcul, deux équipes retrouvent la courbe de Page : l'information semble bien ressortir d'un trou noir qui s'évapore.",
    descEn:
      "By adding entanglement \"islands\" to the calculation, two teams recover the Page curve: information does seem to escape an evaporating black hole.",
    clearFr: "Les comptes tombent juste : tout ce qui est entré ressort. Reste à savoir par quelle porte.",
    clearEn: "The books balance: everything that went in comes out. What remains is to find the door.",
    color: "#00e5ff",
  },
];

export default function TimelineSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { locale } = useApp();
  const t = useTranslation(locale);
  const isEn = locale === "en";
  const tilt = useTilt(6);

  return (
    <section ref={containerRef} id="timeline" className="relative w-full bg-gradient-to-b from-black/85 via-black/10 to-black/45 py-32 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 md:px-8 relative">
        <div className="text-center mb-32">
          <h2 className="mx-auto mb-5 max-w-[18ch] text-balance font-sans text-[clamp(2.4rem,6vw,5rem)] font-light leading-[1] tracking-[-0.035em] text-white">
            {t.timeline.title}
          </h2>
          <p className="text-[clamp(1rem,1.4vw,1.2rem)] text-text-secondary">
            {t.timeline.subtitle}
          </p>
        </div>

        <div className="absolute left-8 md:left-1/2 top-64 bottom-12 w-[2px] bg-gradient-to-b from-transparent via-white/10 to-transparent md:-translate-x-1/2" />

        <div className="relative z-10 flex flex-col gap-24 md:gap-32">
          {TIMELINE.map((item, index) => {
            const isLeft = index % 2 === 0;
            return (
              <article
                key={item.id}
                className={`reveal-3d ${isLeft ? "reveal-left" : "reveal-right"} flex flex-col md:flex-row items-start md:items-center relative w-full pl-10 md:pl-0 ${
                  isLeft ? "md:justify-start" : "md:justify-end"
                }`}
              >
                <div
                  className="hidden md:block absolute left-1/2 -translate-x-1/2 h-4 w-4 rounded-full border border-bg-primary"
                  style={{ backgroundColor: item.color, boxShadow: `0 0 15px ${item.color}` }}
                  aria-hidden="true"
                />

                <div
                  className="md:hidden absolute left-0 top-6 h-3 w-3 rounded-full border border-bg-primary"
                  style={{ backgroundColor: item.color, boxShadow: `0 0 10px ${item.color}` }}
                  aria-hidden="true"
                />

                <div
                  className={`w-full md:w-[45%] md:pl-0 ${
                    isLeft ? "md:pr-16" : "md:pl-16"
                  } group relative`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:group-hover:opacity-100" />

                  <div
                    {...tilt}
                    className="tilt p-6 md:p-8 rounded-2xl border border-white/10 bg-[#060814]/70 backdrop-blur-md hover:border-white/20"
                  >
                    <div className="flex flex-wrap items-baseline gap-4 mb-4">
                      <span className="font-sans text-3xl md:text-5xl" style={{ color: item.color }}>
                        {item.year}
                      </span>
                      <span className="text-sm text-text-secondary">
                        {isEn ? item.authorEn : item.authorFr}
                      </span>
                    </div>

                    <h3 className="font-sans text-xl md:text-2xl text-white mb-3 font-medium">
                      {isEn ? item.titleEn : item.titleFr}
                    </h3>

                    <p className="font-sans text-text-secondary leading-relaxed">
                      {isEn ? item.descEn : item.descFr}
                    </p>

                    <p className="mt-5 text-[1.05rem] leading-relaxed text-white">
                      <span className="block text-sm font-semibold" style={{ color: item.color }}>
                        {t.timeline.clear}
                      </span>
                      {isEn ? item.clearEn : item.clearFr}
                    </p>

                    <div
                      className="absolute top-0 left-6 right-6 h-[1px] opacity-20 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${item.color}, transparent)`,
                      }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
