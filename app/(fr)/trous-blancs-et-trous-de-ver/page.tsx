import WhiteHolesPage from "@/components/pages/topics/WhiteHolesPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("whiteHoles", "fr");

export default function Page() {
  return <WhiteHolesPage locale="fr" />;
}
