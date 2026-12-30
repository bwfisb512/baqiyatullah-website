import { DonationsList } from "@/components/admin/records";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { loadContent } from "@/lib/content";

export const metadata = { title: "Donations" };

export default async function DonationsPage() {
  await requireAdmin("owner");
  const { t } = await loadContent(Promise.resolve({ lang: "en" }));
  return (
    <>
      <PageTitle title="Donations" help="رقم اکاؤنٹ میں دیکھ لینے کے بعد ہی “Mark as verified” دبائیں۔" />
      <DonationsList types={t.donationTypes.map(({ value, label }) => ({ value, label }))} />
    </>
  );
}
