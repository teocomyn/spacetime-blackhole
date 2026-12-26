import "../../../globals.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { inter, rootViewport } from "@/components/layout/RootShell";
import { SITE_URL } from "@/lib/constants";

// Module à intégrer sur d'autres sites : ni menu, ni curseur, ni données structurées, et absent des moteurs.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Emergent Spacetime",
  robots: { index: false, follow: true },
};
export const viewport = rootViewport;
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ locale: "fr" }, { locale: "en" }];
}

export default function EmbedLayout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  if (params.locale !== "fr" && params.locale !== "en") notFound();
  return (
    <html lang={params.locale} className={`dark ${inter.variable}`}>
      <body className="overflow-hidden bg-black font-sans text-text-primary antialiased">{children}</body>
    </html>
  );
}
