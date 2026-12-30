import Link from "next/link";
import { PageTitle, UrduHelp } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { sections } from "@/lib/content/schema";

export const metadata = { title: "Website content" };

export default async function ContentPage() {
  await requireAdmin();
  return (
    <>
      <PageTitle title="Website content" help="جس صفحے کی لکھائی یا تصویر بدلنی ہو اُسے کھولیں۔ انگریزی اور اردو ساتھ ساتھ ہیں۔" />
      <ul className="grid gap-4 md:grid-cols-2">
        {sections.filter((s) => !s.own).map((s) => (
          <li key={s.id}>
            <Link href={`/admin/content/${s.id}`} className="block h-full rounded-2xl border border-brand-200 bg-white p-5 transition hover:border-brand-700">
              <span className="text-lg font-bold text-brand-900">{s.title}</span>
              <UrduHelp>{s.help}</UrduHelp>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
