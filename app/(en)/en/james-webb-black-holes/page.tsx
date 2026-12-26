import WebbPage from "@/components/pages/topics/WebbPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("webb", "en");

export default function Page() {
  return <WebbPage locale="en" />;
}
