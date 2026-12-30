import Link from "next/link";
import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate } from "@/lib/admin/format";
import { adminClient } from "@/lib/admin/session";
import { sectionById } from "@/lib/content/schema";

export const metadata = { title: "Dashboard" };

type Recent = { href: string; text: string; at: string };

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const db = await adminClient();
  const drafts = await db.from("content_drafts").select("section, updated_at").order("updated_at", { ascending: false });
  if (drafts.error) throw new Error(`drafts ${drafts.error.code}`);
  const waiting = drafts.data.flatMap((d) => {
    const section = sectionById(d.section);
    return section ? [{ section, at: d.updated_at as string }] : [];
  });

  return (
    <>
      <PageTitle title={`Welcome${admin.name ? `, ${admin.name}` : ""}`} help="یہاں سے پوری ویب سائٹ سنبھالیں۔" />
      <div className="grid gap-6">
        {admin.role === "owner" && <OwnerOverview />}
        <Card>
          <h2 className="mb-3 text-lg font-bold">Drafts waiting to be published</h2>
          {waiting.length === 0 ? (
            <p className="text-muted">No drafts. The website is up to date.</p>
          ) : (
            <ul className="grid gap-2">
              {waiting.map(({ section, at }) => (
                <li key={section.id} className="flex flex-wrap justify-between gap-2">
                  <Link className="font-semibold text-brand-800 underline" href={section.own ?? `/admin/content/${section.id}`}>{section.title}</Link>
                  <span className="text-sm text-muted">{formatDate(at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

async function OwnerOverview() {
  await requireAdmin("owner");
  const db = await adminClient();
  const [counts, admissions, donations, messages] = await Promise.all([
    db.rpc("admin_counts"),
    db.from("admissions").select("id, tracking_no, created_at").order("id", { ascending: false }).limit(5),
    db.from("donations").select("id, donation_type, created_at").order("id", { ascending: false }).limit(5),
    db.from("messages").select("id, created_at").order("id", { ascending: false }).limit(5),
  ]);
  const error = counts.error ?? admissions.error ?? donations.error ?? messages.error;
  if (error) throw new Error(`dashboard ${error.code}`);
  const cards = [
    { href: "/admin/admissions", label: "New admissions", count: counts.data.admissions },
    { href: "/admin/donations", label: "Donations to verify", count: counts.data.donations },
    { href: "/admin/messages", label: "Unread messages", count: counts.data.messages },
  ];
  // Yahan bachon ke naam nahi, sirf tracking number
  const recent: Recent[] = [
    ...admissions.data!.map((r) => ({ href: `/admin/admissions/${r.id}`, text: `Admission application ${r.tracking_no}`, at: r.created_at })),
    ...donations.data!.map((r) => ({ href: "/admin/donations", text: `Donation: ${r.donation_type}`, at: r.created_at })),
    ...messages.data!.map((r) => ({ href: "/admin/messages", text: "Message from the contact form", at: r.created_at })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="block rounded-2xl border border-brand-200 bg-white p-5 transition hover:border-brand-700">
              <span className="block text-4xl font-extrabold text-brand-800">{c.count}</span>
              <span className="font-semibold">{c.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Card>
        <h2 className="mb-3 text-lg font-bold">Recent activity</h2>
        {recent.length === 0 ? (
          <p className="text-muted">Nothing has been sent from the website yet.</p>
        ) : (
          <ul className="grid gap-2">
            {recent.map((r, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2">
                <Link href={r.href} prefetch={false} className="text-brand-800 underline">{r.text}</Link>
                <span className="text-sm text-muted">{formatDate(r.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
