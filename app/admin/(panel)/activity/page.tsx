import Link from "next/link";
import { Card, PageTitle, buttonStyles } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate, statusLabel } from "@/lib/admin/format";
import { adminClient } from "@/lib/admin/session";
import { momentText } from "@/lib/admission-settings";
import { sectionById } from "@/lib/content/schema";

export const metadata = { title: "Activity log" };

type Entry = { id: number; created_at: string; actor_email: string | null; action: string; target_id: string | null; details: Record<string, unknown> };

// Dakhle ki settings: har badla hua khana purani aur nayi value ke sath
const settingNames: Record<string, string> = {
  is_open: "Admissions", opens_at: "Opening date", closes_at: "Closing date", notice_open_en: "Open notice (English)", notice_open_ur: "Open notice (Urdu)",
  notice_closed_en: "Closed notice (English)", notice_closed_ur: "Closed notice (Urdu)", test_date: "Entry test date", fee: "Registration fee",
  classes: "Classes", centres: "Test centres", show_on_home: "Notice on the home page",
};
function settingValue(key: string, v: unknown): string {
  if (v === null || v === "") return "empty";
  if (key === "is_open") return v ? "Open" : "Closed";
  if (key === "show_on_home") return v ? "shown" : "hidden";
  if (Array.isArray(v)) return v.map((c) => `${c.en} / ${c.ur}${c.on ? "" : " (off)"}`).join(", ");
  return key.endsWith("_at") ? momentText(String(v), "en") : String(v);
}
function settingChanges(d: Entry["details"]) {
  return Object.entries(d).map(([key, v]) => {
    const { from, to } = (v ?? {}) as { from?: unknown; to?: unknown };
    return `${settingNames[key] ?? key}: from “${settingValue(key, from ?? null)}” to “${settingValue(key, to ?? null)}”`;
  });
}

// Log ki har line saada jumle mein. Naya "action" ho to uska asal naam dikhta hai.
function describe({ action, target_id: id, details: d }: Entry) {
  const page = id === "image_alts" ? "photo descriptions" : (sectionById(id ?? "")?.title ?? id);
  const lines: Record<string, string> = {
    "admission.status": `Changed admission no. ${id} from “${statusLabel(String(d.from))}” to “${statusLabel(String(d.to))}”`,
    "admission.note_added": `Added a private note to admission no. ${id}`,
    "admission.note_deleted": `Deleted a private note from admission no. ${id}`,
    "donation.verified": `Marked donation no. ${id} as ${d.to ? "verified" : "not verified"}`,
    "message.state": `Message no. ${id}: ${d.archived ? "archived" : d.read ? "read" : "unread"}`,
    "admin.added": `Gave ${d.email} access as ${d.role}`,
    "admin.role": `Changed ${d.email} from ${d.from} to ${d.to}`,
    "admin.removed": `Removed the access of ${d.email}`,
    "content.draft_saved": `Saved a draft: ${page}`,
    "content.published": `Published: ${page}`,
    "media.uploaded": "Uploaded a photo",
    "media.alt_changed": "Changed a photo description",
    "media.deleted": "Deleted a photo",
    "admission.settings": "Changed the admission settings",
    "export.csv": `Downloaded a CSV file with ${d.rows} rows`,
  };
  return lines[action] ?? action;
}

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  await requireAdmin("owner");
  const page = Math.min(Math.max(Number((await searchParams).page) || 0, 0), 10000) | 0;
  const size = 50;
  const db = await adminClient();
  const { data, error } = await db.from("audit_log").select("id, created_at, actor_email, action, target_id, details").order("id", { ascending: false }).range(page * size, page * size + size);
  if (error) throw new Error(`audit_log ${error.code}`);
  const rows = (data as Entry[]).slice(0, size);
  return (
    <>
      <PageTitle title="Activity log" help="کس نے، کب، کیا بدلا۔ یہ فہرست کوئی تبدیل نہیں کر سکتا۔" />
      <Card>
        {rows.length === 0 && <p className="text-muted">Nothing yet.</p>}
        <ul className="divide-y divide-brand-100">
          {rows.map((r) => (
            <li key={r.id} className="py-3">
              <p className="font-semibold break-words">{describe(r)}</p>
              {r.action === "admission.settings" && <ul className="my-1 list-disc ps-5 text-sm break-words">{settingChanges(r.details).map((c) => <li key={c}><bdi>{c}</bdi></li>)}</ul>}
              <p className="text-sm break-all text-muted">{r.actor_email} · {formatDate(r.created_at)}</p>
            </li>
          ))}
        </ul>
      </Card>
      <div className="mt-4 flex justify-center gap-3">
        {page > 0 && <Link className={buttonStyles.outline} href={`/admin/activity?page=${page - 1}`}>Newer</Link>}
        {data.length > size && <Link className={buttonStyles.outline} href={`/admin/activity?page=${page + 1}`}>Older</Link>}
      </div>
    </>
  );
}
