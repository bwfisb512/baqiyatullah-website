import Link from "next/link";
import { notFound } from "next/navigation";
import AdmissionDetail from "@/components/admin/AdmissionDetail";
import DocumentButton from "@/components/admin/DocumentButton";
import PrintButton from "@/components/admin/PrintButton";
import { Card, PageTitle, UrduHelp } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate } from "@/lib/admin/format";
import { adminClient } from "@/lib/admin/session";
import { documentKinds, type DocumentKind } from "@/lib/admission";
import type { PrintData } from "@/components/AdmissionPrint";
import { choiceLabel, toInput } from "@/lib/admission-settings";
import { getAdmissionState } from "@/lib/admission-state";
import { loadAppearance, loadContent } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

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

  // Path browser ko nahi jata, sirf ye ke document hai ya nahi
  const documents = (Object.keys(documentKinds) as DocumentKind[]).map((kind) => ({ kind, title: documentKinds[kind].title, given: !!a[documentKinds[kind].column] }));

  // Purane form ke khane sirf tab jab un mein kuch ho
  const old = (rows: [string, string | null][]) => rows.filter(([, v]) => v);
  const groups: { title: string; rows: [string, string | null][] }[] = [
    {
      title: "Student",
      rows: [
        ["Name", a.student_name], ["Father's name", a.father_name], ["Father's status", fatherStatus], ["Date of birth", a.date_of_birth],
        ["Nationality", a.nationality], ["B-Form number", a.b_form_no], ["Class applying for", a.applying_class], ["Entry test centre", a.test_centre],
        ...old([["Current class (old form)", a.current_class], ["Previous school (old form)", a.previous_school]]),
      ],
    },
    {
      title: "Guardian and contact",
      rows: [
        ["Name", a.guardian_name], ["Relationship", a.guardian_relation], ["Contact number", a.guardian_phone], ["WhatsApp", a.whatsapp_no], ["Address", a.address],
        ...old([["CNIC (old form)", a.guardian_cnic], ["Notes (old form)", a.notes]]),
      ],
    },
    { title: "Fee and declaration", rows: [["Transaction ID", a.transaction_id], ["Declaration accepted", a.declaration_accepted ? "Yes" : null]] },
  ];

  // Dobara print. Fee aur test ki tareekh nahi chhapti: wo ab badal chuki ho sakti hai, aur row mein save nahi hoti.
  const settings = await getAdmissionState();
  const printForm = async (lang: Lang) => {
    const { t } = await loadContent(Promise.resolve({ lang }));
    const { logo } = await loadAppearance(lang);
    const f = t.forms.admission;
    const data: PrintData = {
      tracking: a.tracking_no, submitted: toInput(a.created_at).slice(0, 10), studentName: a.student_name, fatherName: a.father_name, birth: a.date_of_birth,
      nationality: a.nationality, bForm: a.b_form_no, fatherStatus: a.father_status, className: choiceLabel(settings.classes, a.applying_class, lang),
      previousSchool: a.previous_school, guardianName: a.guardian_name, relation: a.guardian_relation, cnic: a.guardian_cnic, phone: a.guardian_phone,
      address: a.address, centre: choiceLabel(settings.centres, a.test_centre, lang), whatsapp: a.whatsapp_no, transaction: a.transaction_id,
      uploaded: documents.filter((d) => d.given).map((d) => d.kind), declared: a.declaration_accepted === true,
      extra: old([["Current class (old form)", a.current_class], ["Notes (old form)", a.notes]]) as [string, string][],
    };
    const kinds = { receipt: f.receipt, "death-certificate": f.deathCertificate, photo: f.photo, "guardian-cnic": f.guardianCnicFile };
    return { data, setup: { lang, name: t.site.name, logo, text: t.forms.admissionPrint, documents: t.admission.requiredDocuments, kinds } };
  };
  const forms = { en: await printForm("en"), ur: await printForm("ur") };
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
          <Card>
            <h2 className="mb-1 text-lg font-bold">Documents</h2>
            <UrduHelp>یہ بچوں کی نجی دستاویزات ہیں۔ لنک صرف ایک منٹ چلتا ہے، اسے کسی کو نہ بھیجیں۔</UrduHelp>
            <ul className="mt-3 grid gap-3">
              {documents.map((d) => (
                <li key={d.kind} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-mint p-3">
                  <span className="font-semibold">{d.title}</span>
                  {d.given ? <DocumentButton id={a.id} kind={d.kind} title={d.title} /> : <span className="text-sm text-muted">Not given</span>}
                </li>
              ))}
            </ul>
          </Card>
          <PrintButton id={a.id} hasPhoto={!!a.photo_path} forms={forms} />
          <p className="text-sm text-muted">Received {formatDate(a.created_at)}</p>
        </div>
        <AdmissionDetail key={`${a.id}-${a.status}`} id={a.id} status={a.status} notes={notes.data} />
      </div>
    </>
  );
}
