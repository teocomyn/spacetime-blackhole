import Link from "next/link";
import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import Faq from "@/components/topic/Faq";
import PageHero from "@/components/topic/PageHero";
import TopicHeader from "@/components/topic/TopicHeader";
import PageCard from "@/components/ui/PageCard";
import type { Locale } from "@/context/AppContext";
import { BIBLIOGRAPHY } from "@/lib/content";
import { PAGES, REFERENCE_KEYS, TOOL_KEYS, TOPIC_KEYS, pagePath, type PageKey } from "@/lib/routes";
import {
  DATE_MODIFIED,
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  type Faq as FaqItem,
} from "@/lib/seo";
import { PAGE_STILLS, WITHOUT_BANNER } from "@/lib/stills";
import { ISSUES_URL, formatDate, ui } from "@/lib/ui";

type BibliographyId = (typeof BIBLIOGRAPHY)[number]["id"];

export type ExternalSource = { label: string; url: string };

interface Props {
  pageKey: PageKey;
  locale: Locale;
  kicker: string;
  intro: ReactNode;
  readingMinutes?: number;
  faqs?: readonly FaqItem[];
  sources?: readonly BibliographyId[];
  externalSources?: readonly ExternalSource[];
  related?: readonly PageKey[];
  wide?: boolean;
  children: ReactNode;
}

export default function TopicLayout({
  pageKey,
  locale,
  kicker,
  intro,
  readingMinutes,
  faqs,
  sources,
  externalSources,
  related,
  wide = false,
  children,
}: Props) {
  const t = ui(locale);
  const page = PAGES[pageKey];
  const banner = WITHOUT_BANNER.includes(pageKey) ? undefined : PAGE_STILLS[pageKey];
  const bibliography = sources ? BIBLIOGRAPHY.filter((item) => sources.includes(item.id)) : [];
  const lead = (
    <>
      <div className="mt-5 max-w-[56ch] font-sans text-[clamp(1rem,1.35vw,1.18rem)] leading-relaxed text-white/80">{intro}</div>
      <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/60">
        {readingMinutes && <span>{t.readingTime(readingMinutes)}</span>}
        <span>
          {t.updated} {formatDate(DATE_MODIFIED, locale)}
        </span>
      </p>
    </>
  );
  const jsonLd: object[] = [articleJsonLd(pageKey, locale), breadcrumbJsonLd(pageKey, locale)];
  if (faqs?.length) jsonLd.push(faqJsonLd(faqs));

  const footerGroup = (title: string, keys: readonly PageKey[]) => (
    <div>
      <p className="mb-3 text-sm font-semibold text-white">{title}</p>
      <ul className="space-y-2">
        {keys.map((key) => (
          <li key={key}>
            <Link
              href={pagePath(key, locale)}
              className="text-sm text-text-secondary transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
            >
              {PAGES[key].navLabel[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <TopicHeader />
      <main id="main-content" className={`relative z-[2] px-4 pb-24 sm:px-6 ${banner ? "" : "pt-10"}`}>
        {banner && (
          <div className="-mx-4 sm:-mx-6">
            <PageHero pageKey={pageKey} title={page.title[locale]} kicker={kicker}>
              {lead}
            </PageHero>
          </div>
        )}
        <div className={`mx-auto ${wide ? "max-w-5xl" : "max-w-[46rem]"}`}>
          <nav aria-label="Breadcrumb" className={`text-sm text-text-muted ${banner ? "pb-6 pt-10" : "mb-8"}`}>
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href={pagePath("home", locale)} className="hover:text-white">
                  {t.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text-secondary">
                {page.navLabel[locale]}
              </li>
            </ol>
          </nav>

          {!banner && (
            <header className="mb-12">
              <p className="text-sm font-semibold text-white/75">{kicker}</p>
              <h1 className="mt-3 max-w-[22ch] text-balance font-sans text-[clamp(2.3rem,5.4vw,4.4rem)] font-light leading-[1] tracking-[-0.035em] text-white">
                {page.title[locale]}
              </h1>
              {lead}
            </header>
          )}

          <div className="prose-space">{children}</div>

          {faqs?.length ? <Faq title={t.faqTitle} items={faqs} /> : null}

          {(bibliography.length > 0 || externalSources?.length) && (
            <section aria-labelledby="sources-title" className="mt-20">
              <h2 id="sources-title" className="mb-5 font-sans text-2xl font-light tracking-[-0.02em] text-white">
                {t.sourcesTitle}
              </h2>
              <ul className="space-y-2 text-sm">
                {bibliography.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-text-secondary underline decoration-white/15 underline-offset-4 hover:text-accent-cyan"
                    >
                      {item.authors} ({item.year}), <em>{item.title}</em>
                    </a>
                    <span className="text-text-muted">, {item.venue}</span>
                  </li>
                ))}
                {externalSources?.map((item) => (
                  <li key={item.url}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-text-secondary underline decoration-white/15 underline-offset-4 hover:text-accent-cyan"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {related?.length ? (
            <section aria-labelledby="related-title" className={wide ? "mt-24" : "breakout !mb-0 !mt-24"}>
              <h2 id="related-title" className="mb-6 font-sans text-[clamp(1.9rem,3.6vw,2.9rem)] font-light tracking-[-0.03em] text-white">
                {t.relatedTitle}
              </h2>
              <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {related.map((key) => (
                  <li key={key}>
                    <PageCard pageKey={key} locale={locale} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </main>

      <footer className="relative z-[2] border-t border-white/[0.06] bg-bg-primary px-4 py-14 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {footerGroup(t.groupTopics, TOPIC_KEYS)}
          {footerGroup(t.groupTools, TOOL_KEYS)}
          {footerGroup(t.groupReference, REFERENCE_KEYS)}
          <div className="text-sm text-text-secondary">
            <p className="mb-3 text-sm font-semibold text-white">
              {t.reportError}
            </p>
            <p className="leading-relaxed">{t.reportErrorHint}</p>
            <a
              href={ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-accent-cyan underline decoration-accent-cyan/30 underline-offset-4 hover:text-white"
            >
              GitHub →
            </a>
            <p className="mt-8 text-xs text-text-muted">
              {t.credits}{" "}
              <a href="https://teocomyn.com/" className="underline decoration-white/20 underline-offset-4 hover:text-white">
                Teo Comyn
              </a>
              {" - "}
              <a href="https://experaise.com/" className="underline decoration-white/20 underline-offset-4 hover:text-white">
                Experaise
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
