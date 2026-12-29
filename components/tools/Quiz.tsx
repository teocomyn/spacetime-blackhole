"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { QUIZ, type QuizLevel } from "@/lib/quiz";

const TEXT = {
  fr: {
    progress: (i: number, n: number) => `Question ${i} sur ${n}`,
    correct: "Bonne réponse.",
    wrong: "Pas tout à fait.",
    next: "Question suivante",
    finish: "Voir mon score",
    score: (s: number, n: number) => `Votre score : ${s} sur ${n}`,
    verdict: (s: number, n: number) =>
      s === n
        ? "Parfait. Vous pourriez donner le cours."
        : s >= n * 0.7
          ? "Très bien. Il reste un ou deux pièges à revoir."
          : s >= n * 0.4
            ? "Bon début. Les pages thématiques vous donneront le reste."
            : "Les trous noirs sont contre-intuitifs : c'est le bon moment pour explorer le site.",
    restart: "Recommencer",
    share: "Partager mon score",
    copied: "Copié",
    shareText: (s: number, n: number, level: string) => `J'ai fait ${s} sur ${n} au quiz trous noirs, niveau ${level}. Et vous ?`,
    choose: "Choisissez votre niveau",
    count: (n: number) => `${n} questions`,
    change: "Changer de niveau",
    levels: {
      1: { name: "Découverte", hint: "Les idées de base et les grandes dates." },
      2: { name: "Curieux", hint: "Lumière, marées, cinéma et découvertes récentes." },
      3: { name: "Expert", hint: "Rotation, information, trous de ver et ordres de grandeur." },
    },
  },
  en: {
    progress: (i: number, n: number) => `Question ${i} of ${n}`,
    correct: "Correct.",
    wrong: "Not quite.",
    next: "Next question",
    finish: "See my score",
    score: (s: number, n: number) => `Your score: ${s} out of ${n}`,
    verdict: (s: number, n: number) =>
      s === n
        ? "Perfect. You could teach the class."
        : s >= n * 0.7
          ? "Very good. One or two traps left to review."
          : s >= n * 0.4
            ? "Good start. The topic pages will give you the rest."
            : "Black holes are counter-intuitive: a great moment to explore the site.",
    restart: "Restart",
    share: "Share my score",
    copied: "Copied",
    shareText: (s: number, n: number, level: string) => `I scored ${s} out of ${n} on the black hole quiz, ${level} level. How about you?`,
    choose: "Choose your level",
    count: (n: number) => `${n} questions`,
    change: "Change level",
    levels: {
      1: { name: "Discovery", hint: "The basic ideas and the key dates." },
      2: { name: "Curious", hint: "Light, tides, cinema and recent discoveries." },
      3: { name: "Expert", hint: "Spin, information, wormholes and orders of magnitude." },
    },
  },
} as const;

export default function Quiz() {
  const { locale } = useApp();
  const t = TEXT[locale];
  const [level, setLevel] = useState<QuizLevel | null>(null);
  const questions = useMemo(() => QUIZ.filter((item) => item.level === level), [level]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  const q = questions[index];

  const start = (next: QuizLevel | null) => {
    setLevel(next);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
    setCopied(false);
  };

  const share = async () => {
    if (!level) return;
    const text = t.shareText(score, questions.length, t.levels[level].name);
    const url = window.location.href;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ text, url });
      } catch {
        // Partage annulé par la personne.
      }
      return;
    }
    await navigator.clipboard?.writeText(`${text} ${url}`);
    setCopied(true);
  };

  if (!level) {
    return (
      <section aria-labelledby="quiz-level" className="breakout not-prose">
        <h2 id="quiz-level" className="font-sans text-[clamp(1.9rem,4vw,3.1rem)] font-light tracking-[-0.03em] text-white">
          {t.choose}
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {([1, 2, 3] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => start(value)}
              className="group flex min-h-[15rem] flex-col rounded-2xl border border-white/15 bg-[#0a0c12] p-6 text-left transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-white/60 motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              <span aria-hidden="true" className="font-sans text-6xl font-extralight leading-none tracking-[-0.05em] text-[#ffb347]">
                {value}
              </span>
              <span className="mt-auto block pt-8 font-sans text-2xl font-light tracking-[-0.02em] text-white">{t.levels[value].name}</span>
              <span className="mt-2 block text-base leading-relaxed text-text-secondary">{t.levels[value].hint}</span>
              <span className="mt-4 block text-sm text-text-muted">{t.count(QUIZ.filter((item) => item.level === value).length)}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  if (done) {
    return (
      <div className="breakout not-prose py-10 text-center">
        <p className="font-sans text-[clamp(2.8rem,8vw,6.5rem)] font-extralight leading-none tracking-[-0.05em] text-white" role="status">
          {t.score(score, questions.length)}
        </p>
        <p className="mx-auto mt-6 max-w-xl text-lg text-text-secondary">{t.verdict(score, questions.length)}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => start(level)}
            className="min-h-[48px] rounded-full bg-white px-7 text-base font-semibold text-black transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan active:scale-95"
          >
            {t.restart}
          </button>
          <button
            type="button"
            onClick={() => void share()}
            className="min-h-[48px] rounded-full border border-white/25 px-6 text-base text-white/80 hover:border-white/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            {copied ? t.copied : t.share}
          </button>
          <button
            type="button"
            onClick={() => start(null)}
            className="min-h-[48px] rounded-full border border-white/25 px-6 text-base text-white/80 hover:border-white/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            {t.change}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="breakout not-prose">
      <p className="flex justify-between gap-4 text-sm text-text-muted">
        <span>{t.progress(index + 1, questions.length)}</span>
        <span>{t.levels[level].name}</span>
      </p>
      <div className="mt-3 h-0.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div className="h-full bg-white transition-all duration-500" style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>

      <fieldset className="mt-10">
        <legend className="max-w-4xl text-balance font-sans text-[clamp(1.7rem,3.8vw,3.2rem)] font-light leading-[1.08] tracking-[-0.03em] text-white">{q.question[locale]}</legend>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {q.choices.map((choice, i) => {
            const isAnswer = i === q.answer;
            const isPicked = i === picked;
            const state =
              picked === null
                ? "border-white/20 hover:border-white/60 hover:bg-white/[0.04]"
                : isAnswer
                  ? "border-accent-cyan/60 bg-accent-cyan/10"
                  : isPicked
                    ? "border-accent-red/60 bg-accent-red/10"
                    : "border-white/10 opacity-50";
            return (
              <button
                key={choice.en}
                type="button"
                disabled={picked !== null}
                aria-pressed={isPicked}
                onClick={() => {
                  setPicked(i);
                  if (isAnswer) setScore((s) => s + 1);
                }}
                className={`flex min-h-[64px] w-full items-center gap-4 rounded-2xl border px-5 py-3 text-left text-base text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${state}`}
              >
                <span aria-hidden="true" className="font-semibold text-text-muted">
                  {String.fromCharCode(65 + i)}
                </span>
                {choice[locale]}
              </button>
            );
          })}
        </div>
      </fieldset>

      {picked !== null && (
        <div className="mt-8 max-w-3xl" role="status">
          <p className={`text-xl font-medium ${picked === q.answer ? "text-accent-cyan" : "text-accent-red"}`}>
            {picked === q.answer ? t.correct : t.wrong}
          </p>
          <p className="mt-3 text-lg leading-relaxed text-text-secondary">{q.explanation[locale]}</p>
          <button
            type="button"
            onClick={() => {
              if (index + 1 >= questions.length) {
                setDone(true);
                return;
              }
              setIndex((i) => i + 1);
              setPicked(null);
            }}
            className="mt-7 min-h-[48px] rounded-full bg-white px-7 text-base font-semibold text-black transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan active:scale-95"
          >
            {index + 1 >= questions.length ? t.finish : t.next} →
          </button>
        </div>
      )}
    </div>
  );
}
