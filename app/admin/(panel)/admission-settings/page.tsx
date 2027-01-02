import AdmissionSettings from "@/components/admin/AdmissionSettings";
import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { adminClient } from "@/lib/admin/session";
import { readState } from "@/lib/admission-settings";
import { loadContent } from "@/lib/content";

export const metadata = { title: "Admission settings" };

export default async function AdmissionSettingsPage() {
  await requireAdmin("owner");
  const db = await adminClient();
  // Yahan cache nahi: owner ko hamesha database ki asal haalat dikhti hai
  const [{ data, error }, en, ur] = await Promise.all([
    db.rpc("admission_state"),
    loadContent(Promise.resolve({ lang: "en" })),
    loadContent(Promise.resolve({ lang: "ur" })),
  ]);
  // PGRST202 = function nahi mila: SQL abhi nahi chali
  if (error && error.code !== "PGRST202") throw new Error(`admission_state ${error.code}`);
  const state = readState(data);
  const view = ({ t }: typeof en) => ({
    text: t.admissionPage.status,
    contact: { phones: t.site.phones, whatsapp: t.site.whatsapp, email: t.site.email, address: t.site.address },
  });
  return (
    <>
      <PageTitle title="Admission settings" help="داخلے کھولیں یا بند کریں، تاریخیں، فیس، جماعتیں اور ٹیسٹ مراکز۔ محفوظ کرتے ہی ویب سائٹ بدل جاتی ہے۔" />
      {state ? (
        <AdmissionSettings initial={state} views={{ en: view(en), ur: view(ur) }} />
      ) : (
        <Card><p>This page is not ready yet. Your developer must run supabase/admission-settings.sql in Supabase first. Until then, admissions stay open.</p></Card>
      )}
    </>
  );
}
