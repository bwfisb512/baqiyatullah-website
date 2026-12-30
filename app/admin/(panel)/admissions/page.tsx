import { AdmissionsList } from "@/components/admin/records";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Admissions" };

export default async function AdmissionsPage() {
  await requireAdmin("owner");
  return (
    <>
      <PageTitle title="Admissions" help="داخلے کی درخواستیں۔ تفصیل دیکھنے کے لیے کسی نام پر کلک کریں۔" />
      <AdmissionsList />
    </>
  );
}
