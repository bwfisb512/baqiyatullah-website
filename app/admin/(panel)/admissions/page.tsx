import { AdmissionsList } from "@/components/admin/records";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdmissionState } from "@/lib/admission-state";

export const metadata = { title: "Admissions" };

export default async function AdmissionsPage() {
  await requireAdmin("owner");
  const { classes, centres } = await getAdmissionState(); // filter: band ki hui classes bhi
  return (
    <>
      <PageTitle title="Admissions" help="داخلے کی درخواستیں۔ تفصیل دیکھنے کے لیے کسی نام پر کلک کریں۔" />
      <AdmissionsList classes={classes.map((c) => c.value)} centres={centres.map((c) => c.value)} />
    </>
  );
}
