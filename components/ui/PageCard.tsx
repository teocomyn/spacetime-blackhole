import Link from "next/link";
import type { ComponentProps } from "react";
import Still from "@/components/blackhole/Still";
import type { Locale } from "@/context/AppContext";
import { PAGES, pagePath, type PageKey } from "@/lib/routes";
import { PAGE_STILLS } from "@/lib/stills";

type Props = { pageKey: PageKey; locale: Locale } & Omit<ComponentProps<typeof Link>, "href" | "children">;

/** Carte vers une page du site, illustrée par une image du moteur. */
export default function PageCard({ pageKey, locale, className = "", ...rest }: Props) {
  const still = PAGE_STILLS[pageKey];
  return (
    <Link
      href={pagePath(pageKey, locale)}
      {...rest}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0a0c12] transition-colors hover:border-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan ${className}`}
    >
      {still && (
        <span aria-hidden="true" className="relative block aspect-[16/10] overflow-hidden bg-black">
          <Still
            name={still}
            format="banner"
            sizes="(min-width: 1024px) 280px, 50vw"
            className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.07] motion-reduce:transform-none"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-[#0a0c12] via-transparent to-transparent" />
        </span>
      )}
      <span className="flex flex-1 flex-col p-4 sm:p-5">
        <span className="font-sans text-base font-medium leading-snug text-white sm:text-lg">{PAGES[pageKey].navLabel[locale]}</span>
        <span className="mt-2 hidden flex-1 text-sm leading-relaxed text-text-secondary sm:block">{PAGES[pageKey].description[locale]}</span>
      </span>
    </Link>
  );
}
