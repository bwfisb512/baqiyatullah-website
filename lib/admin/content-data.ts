// Admin panel ke liye mawad parhna (draft, live aur purane versions)
import "server-only";
import type { Section } from "@/lib/content/schema";
import { cleanSection, type SectionData } from "@/lib/content/editable";
import { sectionDefaults } from "@/lib/content/merge";
import { requireAdmin } from "./auth";
import { adminClient } from "./session";

export type Loaded = {
  data: SectionData; // jo editor mein dikhega: draft ho to draft, warna live
  live: SectionData; // jo website par is waqt hai
  revision: number | null; // draft ka number (null = draft nahi)
  version: number | null; // live version ka number (null = kabhi publish nahi hua)
  draftAt: string | null;
};

export const guardSection = (s: Section) => requireAdmin(s.owner ? "owner" : undefined);

export async function loadSection(section: Section): Promise<Loaded> {
  await guardSection(section);
  const db = await adminClient();
  const [draft, live] = await Promise.all([
    db.from("content_drafts").select("data, revision, updated_at").eq("section", section.id).maybeSingle(),
    db.from("content_published").select("data, version_id").eq("section", section.id).maybeSingle(),
  ]);
  if (draft.error || live.error) throw new Error(`content ${draft.error?.code ?? live.error?.code}`);
  const defaults = sectionDefaults(section);
  const liveData = live.data ? cleanSection(section, live.data.data, defaults).data : defaults;
  return {
    live: liveData,
    data: draft.data ? cleanSection(section, draft.data.data, defaults).data : liveData,
    revision: draft.data?.revision ?? null,
    version: live.data?.version_id ?? null,
    draftAt: draft.data?.updated_at ?? null,
  };
}
