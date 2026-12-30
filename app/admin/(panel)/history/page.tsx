import Link from "next/link";
import RestoreButton from "@/components/admin/RestoreButton";
import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { formatDate } from "@/lib/admin/format";
import { adminClient } from "@/lib/admin/session";
import { sections } from "@/lib/content/schema";

export const metadata = { title: "Older versions" };

export default async function HistoryPage({ searchParams }: PageProps<"/admin/history">) {
  const admin = await requireAdmin();
  const { section: wanted } = await searchParams;
  const allowed = sections.filter((s) => !s.owner || admin.role === "owner");
  const section = allowed.find((s) => s.id === wanted) ?? allowed[0];
  const db = await adminClient();
  const [versions, live] = await Promise.all([
    db.from("content_versions").select("id, created_at, created_by_email").eq("section", section.id).order("id", { ascending: false }).limit(50),
    db.from("content_published").select("version_id").eq("section", section.id).maybeSingle(),
  ]);
  if (versions.error || live.error) throw new Error(`versions ${versions.error?.code ?? live.error?.code}`);
  const href = section.own ?? `/admin/content/${section.id}`;
  return (
    <>
      <PageTitle title="Older versions" help="ہر بار شائع کرنے پر ایک نقل محفوظ ہوتی ہے۔ یہاں سے پرانی نقل واپس لا سکتے ہیں۔" />
      <nav aria-label="Pages" className="mb-4 flex flex-wrap gap-2">
        {allowed.map((s) => (
          <Link key={s.id} href={`/admin/history?section=${s.id}`} aria-current={s === section ? "page" : undefined} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${s === section ? "bg-brand-700 text-white" : "bg-white text-brand-900 ring-1 ring-brand-200"}`}>
            {s.title}
          </Link>
        ))}
      </nav>
      <Card>
        <h2 className="text-lg font-bold">{section.title}</h2>
        <ul className="mt-2 divide-y divide-brand-100">
          {versions.data.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-semibold">{formatDate(v.created_at)}{v.id === live.data?.version_id && <span className="ms-2 rounded-full bg-brand-50 px-2 py-0.5 text-sm text-brand-900 ring-1 ring-brand-200">Live now</span>}</p>
                <p className="text-sm break-all text-muted">{v.created_by_email}</p>
              </div>
              {v.id !== live.data?.version_id && <RestoreButton section={section.id} version={v.id} href={href} />}
            </li>
          ))}
          <li className="flex flex-wrap items-center justify-between gap-3 py-3">
            <p className="font-semibold">Original text from when the website was made{!live.data && <span className="ms-2 rounded-full bg-brand-50 px-2 py-0.5 text-sm text-brand-900 ring-1 ring-brand-200">Live now</span>}</p>
            {live.data && <RestoreButton section={section.id} version={null} href={href} />}
          </li>
        </ul>
      </Card>
    </>
  );
}
