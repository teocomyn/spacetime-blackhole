"use client";

import { useApp } from "@/context/AppContext";
import { useTranslation } from "@/lib/i18n";

const OPEN_QUESTIONS = {
  fr: [
    {
      question: "Comment l'espace bouge-t-il ?",
      known: "Dans un univers modèle, on sait retrouver les équations d'Einstein à partir de l'intrication, quand la gravité est faible.",
      missing: "Le cas général : un univers entier qui s'étire, comme le nôtre depuis le Big Bang.",
    },
    {
      question: "De quoi l'information est-elle faite ?",
      known: "On sait compter les bits d'un trou noir : leur nombre dépend de la surface de l'horizon.",
      missing: "Dire ce que sont ces bits. C'est comme connaître le nombre de pages d'un livre sans savoir dans quel alphabet il est écrit.",
    },
    {
      question: "Et dans notre Univers ?",
      known: "Les calculs les plus solides portent sur un univers modèle, refermé comme une boîte.",
      missing: "La version pour le nôtre, qui n'a pas de paroi et dont l'expansion accélère.",
    },
    {
      question: "Comment le vérifier ?",
      known: "Les ondes gravitationnelles et les images de trous noirs s'accordent, jusqu'ici, avec la théorie d'Einstein.",
      missing: "Une prédiction mesurable, propre à cette idée. Sans elle, aussi belle soit-elle, elle reste une hypothèse.",
    },
  ],
  en: [
    {
      question: "How does space move?",
      known: "In a model universe, Einstein's equations can be recovered from entanglement when gravity is weak.",
      missing: "The general case: a whole universe that stretches, as ours has done since the Big Bang.",
    },
    {
      question: "What is information made of?",
      known: "We can count the bits of a black hole: their number depends on the surface of the horizon.",
      missing: "Saying what those bits are. It is like knowing how many pages a book has without knowing which alphabet it is written in.",
    },
    {
      question: "What about our own Universe?",
      known: "The most solid calculations apply to a model universe, closed like a box.",
      missing: "The version for ours, which has no wall and whose expansion is speeding up.",
    },
    {
      question: "How could we check?",
      known: "Gravitational waves and images of black holes agree, so far, with Einstein's theory.",
      missing: "A measurable prediction specific to this idea. Without one, however beautiful, it remains a hypothesis.",
    },
  ],
} as const;

export default function UnknownsSection() {
  const { locale } = useApp();
  const t = useTranslation(locale).unknowns;

  return (
    <section id="unknowns" className="relative w-full bg-[#050608] px-6 py-28 md:py-36">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-[16ch] font-sans text-[clamp(2.4rem,6vw,5rem)] font-light leading-[1] tracking-[-0.035em] text-white">{t.title}</h2>
        <p className="mt-6 max-w-2xl text-[clamp(1rem,1.4vw,1.2rem)] leading-relaxed text-text-secondary">{t.subtitle}</p>

        <ul className="mt-16 md:mt-24">
          {OPEN_QUESTIONS[locale].map(({ question, known, missing }) => (
            <li key={question} className="reveal-3d grid gap-x-12 gap-y-6 border-t border-white/15 py-10 md:grid-cols-[1.15fr_1fr_1fr] md:py-14">
              <h3 className="max-w-[14ch] text-balance font-sans text-[clamp(1.7rem,2.9vw,2.5rem)] font-light leading-[1.08] tracking-[-0.025em] text-white">
                {question}
              </h3>
              <div>
                <p className="text-sm font-semibold text-accent-blue">{t.known}</p>
                <p className="mt-2 leading-relaxed text-text-secondary">{known}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#ffb347]">{t.missing}</p>
                <p className="mt-2 leading-relaxed text-white/90">{missing}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
