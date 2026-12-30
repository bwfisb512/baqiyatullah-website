import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SectionPage from "@/components/admin/SectionPage";
import { requireAdmin } from "@/lib/admin/auth";
import { sectionById } from "@/lib/content/schema";

export const metadata: Metadata = { title: "Edit content" };

export default async function EditContentPage({ params }: PageProps<"/admin/content/[section]">) {
  await requireAdmin();
  const section = sectionById((await params).section);
  if (!section || section.own) notFound();
  return <SectionPage section={section} />;
}
