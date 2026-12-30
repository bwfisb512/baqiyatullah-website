"use server";
// Website ka mawad: draft save, publish, draft khatam, purana version wapas.
// Har kaam mein: ijazat ki jaanch, phir data ki jaanch. Browser se aaye data par bharosa nahi.
import { updateTag } from "next/cache";
import { cleanSection, type Errors } from "@/lib/content/editable";
import { sectionDefaults } from "@/lib/content/merge";
import { contentTag } from "@/lib/content/published";
import { sectionById } from "@/lib/content/schema";
import { guardSection, loadSection, type Loaded } from "./content-data";
import { adminClient } from "./session";

export type SaveResult = { ok?: string; error?: string; errors?: Errors; revision?: number };

const failed = "Something went wrong and nothing was saved. Please try again.";
const conflict = "Someone else changed this page while you were working. Copy any text you need, then reload this page.";

function find(id: unknown) {
  const section = typeof id === "string" ? sectionById(id) : undefined;
  if (!section) throw new Error("section nahi mila");
  return section;
}

export async function saveDraft(id: string, raw: unknown, revision: number | null, version: number | null): Promise<SaveResult> {
  const section = find(id);
  await guardSection(section);
  const { data, errors } = cleanSection(section, raw, sectionDefaults(section));
  const db = await adminClient();

  if (revision === null) {
    // Is dauran kisi aur ne publish kar diya ho to uska kaam mitne na dein
    const live = await db.from("content_published").select("version_id").eq("section", section.id).maybeSingle();
    if (live.error) return { error: failed };
    if ((live.data?.version_id ?? null) !== version) return { error: conflict };
    const saved = await db.from("content_drafts").insert({ section: section.id, data }).select("revision").single();
    if (saved.error) return { error: saved.error.code === "23505" ? conflict : failed };
    return { ok: "Draft saved.", errors, revision: saved.data.revision };
  }
  const saved = await db.from("content_drafts").update({ data }).eq("section", section.id).eq("revision", revision).select("revision");
  if (saved.error) return { error: failed };
  if (!saved.data.length) return { error: conflict };
  return { ok: "Draft saved.", errors, revision: saved.data[0].revision };
}

export async function publishDraft(id: string, revision: number, password?: string): Promise<SaveResult> {
  const section = find(id);
  const admin = await guardSection(section);
  const db = await adminClient();
  const draft = await db.from("content_drafts").select("data, revision").eq("section", section.id).maybeSingle();
  if (draft.error) return { error: failed };
  if (!draft.data || draft.data.revision !== revision) return { error: conflict };
  const { errors } = cleanSection(section, draft.data.data, sectionDefaults(section));
  if (Object.keys(errors).length) return { error: "Please correct the marked fields before publishing.", errors };

  // Bank / wallet: password dobara. Database khud bhi check karta hai ke password abhi abhi dala gaya hai.
  if (section.owner) {
    if (typeof password !== "string" || !password) return { error: "Please enter your password." };
    const { data: me } = await db.auth.getUser();
    const { data, error } = await db.auth.signInWithPassword({ email: me.user?.email ?? "", password });
    if (error?.status === 429) return { error: "Too many attempts. Please wait a few minutes and try again." };
    if (error || data.user.id !== admin.id) return { error: "Wrong password. Nothing was published." };
  }

  const { error } = await db.rpc("publish_section", { p_section: section.id, p_revision: revision });
  if (error) return { error: error.message === "draft_changed" || error.message === "no_draft" ? conflict : failed };
  updateTag(contentTag); // dono zabanon ke safhe naye mawad se dobara bante hain
  return { ok: "Published. The website now shows your changes." };
}

export async function discardDraft(id: string): Promise<{ error?: string; loaded?: Loaded }> {
  const section = find(id);
  await guardSection(section);
  const db = await adminClient();
  const { error } = await db.from("content_drafts").delete().eq("section", section.id);
  return error ? { error: failed } : { loaded: await loadSection(section) };
}

// Purana version draft ban jata hai. Website tab badalti hai jab admin dekh kar publish kare.
// versionId null = website ka asal (code wala) text
export async function restoreVersion(id: string, versionId: number | null): Promise<{ error?: string; ok?: boolean }> {
  const section = find(id);
  await guardSection(section);
  const db = await adminClient();
  let raw: unknown = sectionDefaults(section);
  if (versionId !== null) {
    const found = await db.from("content_versions").select("data").eq("section", section.id).eq("id", versionId).maybeSingle();
    if (found.error || !found.data) return { error: failed };
    raw = found.data.data;
  }
  const { data } = cleanSection(section, raw, sectionDefaults(section));
  const { error } = await db.from("content_drafts").upsert({ section: section.id, data }, { onConflict: "section" });
  return error ? { error: failed } : { ok: true };
}
