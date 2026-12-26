import EmbeddedHole from "@/components/tools/EmbeddedHole";

export default function EmbedPage({ params }: { params: { locale: string } }) {
  return <EmbeddedHole locale={params.locale === "en" ? "en" : "fr"} />;
}
