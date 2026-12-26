import { PAGES, REFERENCE_KEYS, TOOL_KEYS, TOPIC_KEYS, type PageKey } from "@/lib/routes";
import { SITE_NAME, absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

// Plan du site en texte simple pour les assistants, généré à partir des mêmes routes que le sitemap.
export function GET() {
  const list = (keys: readonly PageKey[]) =>
    keys
      .flatMap((key) =>
        (["fr", "en"] as const).map(
          (locale) => `- [${PAGES[key].title[locale]}](${absoluteUrl(PAGES[key].path[locale])}): ${PAGES[key].description[locale]}`
        )
      )
      .join("\n");
  const body = `# ${SITE_NAME}

> ${PAGES.home.description.en} Free, bilingual (French and English), sourced, by Teo Comyn.

## Topics
${list(TOPIC_KEYS)}

## Interactive tools
${list(TOOL_KEYS)}

## Reference
${list(REFERENCE_KEYS)}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
