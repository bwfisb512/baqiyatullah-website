import SectionPage from "@/components/admin/SectionPage";
import { requireAdmin } from "@/lib/admin/auth";
import { sectionById } from "@/lib/content/schema";

export const metadata = { title: "Contact details" };

export default async function Page() {
  await requireAdmin();
  return <SectionPage section={sectionById("contact")!} />;
}
