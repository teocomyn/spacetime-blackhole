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
    score: (s: number, n: number) => `Votre score : ${s} sur ${n}`,
    verdict: (s: number, n: number) =>
      s === n
        ? "Parfait. Vous pourriez donner le cours."
        : s >= n * 0.7
          ? "Très bien. Il reste un ou deux pièges à revoir."
          : s >= n * 0.4
            ? "Bon début. Les pages thématiques vous donneront le reste."
            : "Les trous noirs sont contre-intuitifs : c'est le bon moment pour explorer le site.",
    restart: "Recommencer",
    share: "Partager mon score",
    copied: "Copié",
    shareText: (s: number, n: number, level: string) => `J'ai fait ${s} sur ${n} au quiz trous noirs, niveau ${level}. Et vous ?`,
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
      <section aria-labelledby="quiz-level" className="not-prose my-10">
        <h2 id="quiz-level" className="font-sans text-xl font-light text-white">
          {t.choose}
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {([1, 2, 3] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => start(value)}
              className="group rounded-2xl border border-white/10 bg-bg-secondary/60 p-5 text-left transition-colors hover:border-accent-cyan/40 hover:bg-accent-cyan/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              <span className="block font-sans text-lg text-white group-hover:text-accent-cyan">{t.levels[value].name}</span>
              <span className="mt-2 block text-sm leading-relaxed text-text-secondary">{t.levels[value].hint}</span>
              <span className="mt-4 block text-xs text-text-muted">{t.count(QUIZ.filter((item) => item.level === value).length)}</span>
            </button>
          ))}
        </div>
      </section>
    );
  }

  if (done) {
    return (
      <div className="not-prose my-10 rounded-2xl border border-white/10 bg-bg-secondary/50 p-6 text-center">
        <p className="font-sans text-3xl font-light text-white" role="status">
          {t.score(score, questions.length)}
        </p>
        <p className="mt-3 text-text-secondary">{t.verdict(score, questions.length)}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => start(level)}
            className="min-h-[44px] rounded-full border border-accent-cyan/40 bg-accent-cyan/10 px-5 text-sm text-accent-cyan hover:bg-accent-cyan/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            {t.restart}
          </button>
          <button
            type="button"
            onClick={() => void share()}
            className="min-h-[44px] rounded-full border border-white/15 px-5 text-sm text-text-secondary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            {copied ? t.copied : t.share}
          </button>
          <button
            type="button"
            onClick={() => start(null)}
            className="min-h-[44px] rounded-full border border-white/15 px-5 text-sm text-text-secondary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            {t.change}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="not-prose my-10 rounded-2xl border border-white/10 bg-bg-secondary/50 p-4 sm:p-6">
      <p className="flex justify-between gap-4 text-xs text-text-muted">
        <span>{t.progress(index + 1, questions.length)}</span>
        <span>{t.levels[level].name}</span>
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div className="h-full bg-accent-cyan transition-all" style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>

      <fieldset className="mt-6">
        <legend className="font-sans text-xl font-light leading-snug text-white">{q.question[locale]}</legend>
        <div className="mt-5 space-y-3">
          {q.choices.map((choice, i) => {
            const isAnswer = i === q.answer;
            const isPicked = i === picked;
            const state =
              picked === null
                ? "border-white/10 hover:border-accent-blue/40 hover:bg-accent-blue/[0.05]"
                : isAnswer
                  ? "border-accent-cyan/60 bg-accent-cyan/10"
                  : isPicked
                    ? "border-accent-red/60 bg-accent-red/10"
                    : "border-white/5 opacity-60";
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
                className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-4 text-left text-sm text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${state}`}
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
        <div className="mt-6" role="status">
          <p className={`font-semibold ${picked === q.answer ? "text-accent-cyan" : "text-accent-red"}`}>
            {picked === q.answer ? t.correct : t.wrong}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">{q.explanation[locale]}</p>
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
            className="mt-5 min-h-[44px] rounded-full bg-white px-6 text-sm font-semibold text-black hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            {index + 1 >= questions.length ? t.finish : t.next} →
          </button>
        </div>
      )}
    </div>
  );
}
