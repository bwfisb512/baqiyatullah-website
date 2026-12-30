"use server";
// Tasveerein: upload, alt text, badalna (replace), mitana. Owner aur editor dono.
// File browser se seedhi Supabase Storage jati hai (Vercel ki 4.5 MB ki had se bachne ke liye):
//  1) startUpload: ek dafa chalne wala upload link  2) browser file bhejta hai
//  3) finishUpload: server file khol kar check karta hai ke waqai tasveer hai
import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { cleanSection, imageOk, type Item, type SectionData, type Value } from "@/lib/content/editable";
import { sectionDefaults } from "@/lib/content/merge";
import { altsSection, contentTag, mediaUrl, readAlts, type Alts } from "@/lib/content/published";
import { sections } from "@/lib/content/schema";
import { requireAdmin } from "./auth";
import { adminClient } from "./session";

export type MediaItem = { src: string; id: string | null; en: string; ur: string; usedIn: string[] };
type Result = { ok?: string; error?: string };

const bucket = "site-media";
const maxBytes = 5 * 1024 * 1024;
const failed = "Something went wrong. Please try again.";
const alt = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, 300) : "");

// Ek section mein istemal hone wali sab tasveerein
function imagesIn(data: SectionData): string[] {
  const walk = (v: Value): string[] => {
    if (typeof v === "string") return imageOk(v) ? [v] : [];
    if (Array.isArray(v)) return v.flatMap((x: string | Item) => (typeof x === "string" ? walk(x) : Object.values(x.values).flatMap(walk)));
    return [];
  };
  return Object.values(data).flatMap(walk);
}

async function allSections() {
  const db = await adminClient();
  const [live, drafts] = await Promise.all([db.from("content_published").select("section, data"), db.from("content_drafts").select("section, data, revision")]);
  if (live.error || drafts.error) throw new Error("content parha nahi gaya");
  return sections
    .filter((s) => !s.owner)
    .map((section) => {
      const defaults = sectionDefaults(section);
      const l = live.data.find((r) => r.section === section.id);
      const d = drafts.data.find((r) => r.section === section.id);
      return {
        section,
        live: l ? cleanSection(section, l.data, defaults).data : defaults,
        draft: d ? cleanSection(section, d.data, defaults).data : null,
        revision: (d?.revision ?? null) as number | null,
      };
    });
}

export async function getMedia(): Promise<MediaItem[]> {
  await requireAdmin();
  const db = await adminClient();
  const [all, uploads, altRow] = await Promise.all([
    allSections(),
    db.from("media").select("id, path, alt_en, alt_ur").order("created_at", { ascending: false }),
    db.from("content_published").select("data").eq("section", altsSection).maybeSingle(),
  ]);
  if (uploads.error || altRow.error) throw new Error("media parha nahi gaya");
  const used = new Map<string, Set<string>>();
  for (const { section, live, draft } of all) {
    for (const src of [...imagesIn(live), ...(draft ? imagesIn(draft) : [])]) used.set(src, (used.get(src) ?? new Set()).add(section.title));
  }
  const usedIn = (src: string) => [...(used.get(src) ?? [])];
  const alts = readAlts(altRow.data?.data);
  const builtIn = [...new Set(sections.flatMap((s) => imagesIn(sectionDefaults(s))))];
  return [
    ...uploads.data.map((m) => ({ src: mediaUrl(m.path), id: m.id as string, en: m.alt_en, ur: m.alt_ur, usedIn: usedIn(mediaUrl(m.path)) })),
    ...builtIn.map((src) => ({ src, id: null, en: alts[src]?.en ?? "", ur: alts[src]?.ur ?? "", usedIn: usedIn(src) })),
  ];
}

export async function startUpload(type: string): Promise<{ path?: string; token?: string; error?: string }> {
  await requireAdmin();
  const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[type];
  if (!ext) return { error: "Only JPG, PNG and WebP photos can be uploaded." };
  const db = await adminClient();
  const { data, error } = await db.storage.from(bucket).createSignedUploadUrl(`${randomUUID()}.${ext}`);
  return error ? { error: failed } : { path: data.path, token: data.token };
}

// File ke pehle chand bytes batate hain ke asal mein kya hai (naam aur type jhoot ho sakte hain)
function realType(b: Uint8Array) {
  const at = (i: number, s: string) => [...s].every((c, j) => b[i + j] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && at(1, "PNG\r\n")) return "png";
  if (at(0, "RIFF") && at(8, "WEBP")) return "webp";
  return null;
}

export async function finishUpload(path: string, en: string, ur: string): Promise<{ src?: string; error?: string }> {
  await requireAdmin();
  if (typeof path !== "string" || !/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(path)) return { error: failed };
  const db = await adminClient();
  const file = await db.storage.from(bucket).download(path);
  if (file.error) return { error: failed };
  const bytes = new Uint8Array(await file.data.arrayBuffer());
  if (realType(bytes) !== path.split(".")[1] || bytes.length > maxBytes) {
    await db.storage.from(bucket).remove([path]);
    return { error: "This file is not a valid photo, or it is larger than 5 MB." };
  }
  const { error } = await db.from("media").insert({ path, alt_en: alt(en), alt_ur: alt(ur), bytes: bytes.length });
  if (error) {
    // Pehle se darj hai to file mat mitayein, warna istemal shuda tasveer chali jaye gi
    if (error.code !== "23505") await db.storage.from(bucket).remove([path]);
    return { error: failed };
  }
  updateTag(contentTag);
  return { src: mediaUrl(path) };
}

export async function saveAlt(src: string, en: string, ur: string): Promise<Result> {
  await requireAdmin();
  if (typeof src !== "string" || !imageOk(src)) return { error: failed };
  const db = await adminClient();
  if (!src.startsWith("/images/")) {
    const path = src.split("/").pop()!;
    const { data, error } = await db.from("media").update({ alt_en: alt(en), alt_ur: alt(ur) }).eq("path", path).select("id");
    if (error || !data.length) return { error: failed };
  } else {
    // Website ke sath aayi hui tasveer: alt text ek chhote section mein, jo foran publish hota hai
    const live = await db.from("content_published").select("data").eq("section", altsSection).maybeSingle();
    if (live.error) return { error: failed };
    const alts: Alts = { ...readAlts(live.data?.data), [src]: { en: alt(en), ur: alt(ur) } };
    const draft = await db.from("content_drafts").upsert({ section: altsSection, data: alts }, { onConflict: "section" }).select("revision").single();
    if (draft.error) return { error: failed };
    const done = await db.rpc("publish_section", { p_section: altsSection, p_revision: draft.data.revision });
    if (done.error) return { error: failed };
  }
  updateTag(contentTag);
  return { ok: "The description was saved and is live." };
}

// Purani tasveer jahan jahan hai wahan nayi rakhna. Website foran nahi badalti: draft bante hain.
export async function replaceImage(oldSrc: string, newSrc: string): Promise<Result> {
  await requireAdmin();
  if (![oldSrc, newSrc].every((s) => typeof s === "string" && imageOk(s)) || oldSrc === newSrc) return { error: failed };
  const db = await adminClient();
  const changed: string[] = [];
  for (const { section, live, draft, revision } of await allSections()) {
    const data = draft ?? live;
    if (!imagesIn(data).includes(oldSrc)) continue;
    const next = JSON.parse(JSON.stringify(data).replaceAll(JSON.stringify(oldSrc), () => JSON.stringify(newSrc)));
    const saved = revision === null
      ? await db.from("content_drafts").insert({ section: section.id, data: next }).select("section")
      : await db.from("content_drafts").update({ data: next }).eq("section", section.id).eq("revision", revision).select("section");
    if (saved.error || !saved.data.length) return { error: `“${section.title}” could not be changed because someone is editing it. Please try again.` };
    changed.push(section.title);
  }
  return changed.length ? { ok: `Replaced in: ${changed.join(", ")}. These are drafts: open each page and press Publish.` } : { error: "This photo is not used anywhere." };
}

export async function deleteMedia(id: string): Promise<Result> {
  await requireAdmin();
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return { error: failed };
  const item = (await getMedia()).find((m) => m.id === id);
  if (!item) return { error: failed };
  if (item.usedIn.length) return { error: `This photo is still used in: ${item.usedIn.join(", ")}. Choose another photo there first.` };
  const db = await adminClient();
  const { error } = await db.from("media").delete().eq("id", id);
  if (error) return { error: failed };
  await db.storage.from(bucket).remove([item.src.split("/").pop()!]);
  updateTag(contentTag);
  return { ok: "The photo was deleted." };
}
