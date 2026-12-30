import { MessagesList } from "@/components/admin/records";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { loadContent } from "@/lib/content";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireAdmin("owner");
  const { t } = await loadContent(Promise.resolve({ lang: "en" }));
  return (
    <>
      <PageTitle title="Messages" help="رابطہ فارم سے آئے ہوئے پیغامات۔" />
      <MessagesList kinds={t.forms.contact.kinds.map(({ value, label }) => ({ value, label }))} />
    </>
  );
}
