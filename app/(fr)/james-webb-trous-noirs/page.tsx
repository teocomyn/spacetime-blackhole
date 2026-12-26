import WebbPage from "@/components/pages/topics/WebbPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("webb", "fr");

export default function Page() {
  return <WebbPage locale="fr" />;
}
