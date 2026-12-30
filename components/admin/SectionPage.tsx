// Mawad ke har hisse ka editor wala safha (content, contact, payment, appearance, SEO)
import Link from "next/link";
import SectionEditor from "@/components/admin/SectionEditor";
import { PageTitle } from "@/components/admin/ui";
import { loadSection } from "@/lib/admin/content-data";
import type { Section } from "@/lib/content/schema";

export default async function SectionPage({ section }: { section: Section }) {
  const loaded = await loadSection(section); // ijazat ki jaanch (payment = sirf owner) iske andar hai
  return (
    <>
      <PageTitle title={section.title} help={section.help} />
      <p className="mb-4 text-sm">
        <Link className="font-semibold text-brand-800 underline" href={`/admin/history?section=${section.id}`}>Older versions of this page</Link>
      </p>
      <SectionEditor key={section.id} id={section.id} initial={loaded} />
    </>
  );
}
