import SectionPage from "@/components/admin/SectionPage";
import { requireAdmin } from "@/lib/admin/auth";
import { sectionById } from "@/lib/content/schema";

export const metadata = { title: "Payment details" };

export default async function Page() {
  await requireAdmin("owner");
  return <SectionPage section={sectionById("payment")!} />;
}
