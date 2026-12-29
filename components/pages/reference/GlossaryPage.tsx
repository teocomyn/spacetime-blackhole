import JsonLd from "@/components/JsonLd";
import TopicLayout from "@/components/topic/TopicLayout";
import type { Locale } from "@/context/AppContext";
import { GLOSSARY } from "@/lib/content";
import { pagePath } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";

export default function GlossaryPage({ locale }: { locale: Locale }) {
  const fr = locale === "fr";
  const url = absoluteUrl(pagePath("glossary", locale));
  const termSet = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: fr ? "Glossaire des trous noirs" : "Black hole glossary",
    url,
    inLanguage: locale,
    hasDefinedTerm: GLOSSARY.map((item) => ({
      "@type": "DefinedTerm",
      name: fr ? item.termFr : item.termEn,
      description: fr ? item.defFr : item.defEn,
      url: `${url}#${item.id}`,
    })),
  };

  return (
    <TopicLayout
      pageKey="glossary"
      locale={locale}
      kicker={fr ? "Référence" : "Reference"}
      intro={
        fr
          ? "Les mots des trous noirs et de la gravité quantique, définis en quelques lignes. Chaque terme a son ancre : vous pouvez lier directement une définition."
          : "The vocabulary of black holes and quantum gravity, defined in a few lines. Each term has its own anchor, so you can link straight to a definition."
      }
      related={["blackHoles", "hawking", "paradox", "sources"]}
    >
      <JsonLd data={termSet} />
      <dl className="not-prose breakout !mt-8 border-t border-white/15">
        {GLOSSARY.map((item) => (
          <div key={item.id} id={item.id} className="grid scroll-mt-24 gap-x-10 gap-y-3 border-b border-white/15 py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <dt className="font-sans text-[clamp(1.5rem,2.8vw,2.3rem)] font-light leading-tight tracking-[-0.03em] text-white">
              <a href={`#${item.id}`} className="decoration-white/40 decoration-1 underline-offset-8 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan">
                {fr ? item.termFr : item.termEn}
              </a>
            </dt>
            <dd className="text-lg leading-relaxed text-text-secondary">{fr ? item.defFr : item.defEn}</dd>
          </div>
        ))}
      </dl>
    </TopicLayout>
  );
}
