import Link from "next/link";
import { notFound } from "next/navigation";
import AdmissionDetail from "@/components/admin/AdmissionDetail";
import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate } from "@/lib/admin/format";
import { adminClient } from "@/lib/admin/session";
import { loadContent } from "@/lib/content";

// Unwan mein bache ka naam nahi: browser ki history mein bhi na jaye
export const metadata = { title: "Admission application" };

export default async function AdmissionPage({ params }: PageProps<"/admin/admissions/[id]">) {
  await requireAdmin("owner");
  const { id } = await params;
  if (!/^\d{1,15}$/.test(id)) notFound();
  const db = await adminClient();
  const [record, notes] = await Promise.all([
    db.from("admissions").select("*").eq("id", Number(id)).maybeSingle(),
    db.from("admission_notes").select("id, note, created_at, author_email").eq("admission_id", Number(id)).order("id", { ascending: false }),
  ]);
  if (record.error || notes.error) throw new Error(`admission ${record.error?.code ?? notes.error?.code}`);
  const a = record.data;
  if (!a) notFound();
  const { t } = await loadContent(Promise.resolve({ lang: "en" }));
  const fatherStatus = t.forms.admission.fatherStatusOptions.find((o) => o.value === a.father_status)?.label ?? a.father_status;

  const groups: { title: string; rows: [string, string | null][] }[] = [
    { title: "Student", rows: [["Name", a.student_name], ["Father's name", a.father_name], ["Father's status", fatherStatus], ["Date of birth", a.date_of_birth], ["Current class", a.current_class], ["Previous school", a.previous_school]] },
    { title: "Guardian", rows: [["Name", a.guardian_name], ["Relationship", a.guardian_relation], ["Phone", a.guardian_phone], ["CNIC", a.guardian_cnic], ["Address", a.address], ["Notes from the form", a.notes]] },
  ];
  return (
    <>
      <Link href="/admin/admissions" className="text-sm font-semibold text-brand-800 underline">All admissions</Link>
      <PageTitle title={a.tracking_no} />
      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <div className="grid content-start gap-4">
          {groups.map((g) => (
            <Card key={g.title}>
              <h2 className="mb-3 text-lg font-bold">{g.title}</h2>
              <dl className="grid gap-3 sm:grid-cols-2">
                {g.rows.map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-sm text-muted">{k}</dt>
                    <dd className="font-semibold break-words whitespace-pre-wrap" dir="auto">{v || "Not given"}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          ))}
          <p className="text-sm text-muted">Received {formatDate(a.created_at)}</p>
        </div>
        <AdmissionDetail key={`${a.id}-${a.status}`} id={a.id} status={a.status} notes={notes.data} />
      </div>
    </>
  );
}
