import InterstellarPage from "@/components/pages/topics/InterstellarPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("interstellar", "en");

export default function Page() {
  return <InterstellarPage locale="en" />;
}
