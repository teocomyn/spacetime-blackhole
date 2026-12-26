import TopicLayout from "@/components/topic/TopicLayout";
import Quiz from "@/components/tools/Quiz";
import type { Locale } from "@/context/AppContext";

export default function QuizPage({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  return (
    <TopicLayout
      pageKey="quiz"
      locale={locale}
      kicker={fr ? "[ jeu ]" : "[ game ]"}
      intro={
        fr
          ? "Trois niveaux de huit questions, de l'horizon aux trous de ver. Chaque réponse est expliquée : même en vous trompant, vous apprenez quelque chose."
          : "Three levels of eight questions, from the horizon to wormholes. Every answer is explained: even when you are wrong, you learn something."
      }
      related={["blackHoles", "interstellar", "webb", "creator"]}
    >
      <Quiz />
    </TopicLayout>
  );
}
