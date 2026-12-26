import CreatorPage from "@/components/pages/tools/CreatorPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("creator", "fr");

export default function Page() {
  return <CreatorPage locale="fr" />;
}
