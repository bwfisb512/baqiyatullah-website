// Publish kiya hua mawad Supabase se lana. Ye sab ke liye ek jaisa hai, is liye cache hota hai.
// Publish dabane par updateTag(contentTag) cache khatam karta hai aur safhe dobara bante hain.
import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export const contentTag = "content";

export type Alts = Record<string, { en: string; ur: string }>;
export type Published = { rows: Record<string, unknown>; alts: Alts };

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const mediaUrl = (path: string) => `${url}/storage/v1/object/public/site-media/${path}`;

async function read<T>(query: string): Promise<T[]> {
  const res = await fetch(`${url}/rest/v1/${query}`, { headers: { apikey: key! }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function getPublished(): Promise<Published> {
  "use cache";
  cacheTag(contentTag);
  if (!url || !key) {
    cacheLife("max");
    return { rows: {}, alts: {} };
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const [content, media] = await Promise.all([
        read<{ section: string; data: unknown }>("content_published?select=section,data"),
        read<{ path: string; alt_en: string; alt_ur: string }>("media?select=path,alt_en,alt_ur"),
      ]);
      cacheLife("max");
      const rows = Object.fromEntries(content.map((r) => [r.section, r.data]));
      return { rows, alts: { ...readAlts(rows[altsSection]), ...Object.fromEntries(media.map((m) => [mediaUrl(m.path), { en: m.alt_en, ur: m.alt_ur }])) } };
    } catch (e) {
      if (attempt < 2) continue;
      // Supabase band ho tab bhi website chale: code wala text dikhayein, aur 1 minute baad dobara koshish.
      // (expire 5 minute se kam na karein, warna safha build mein pehle se nahi ban sakta)
      console.error("Website content Supabase se nahi aaya, code wala text dikha rahe hain:", e instanceof Error ? e.message : e);
      cacheLife({ stale: 300, revalidate: 60, expire: 3600 });
      return { rows: {}, alts: {} };
    }
  }
}

// public/images wali tasveeron ka alt text "content" ki tarah ek alag section mein hai
export const altsSection = "image_alts";
export function readAlts(data: unknown): Alts {
  const out: Alts = {};
  if (typeof data !== "object" || data === null) return out;
  for (const [src, v] of Object.entries(data)) {
    const { en, ur } = (v ?? {}) as Partial<Alts[string]>;
    if (src.startsWith("/images/")) out[src] = { en: typeof en === "string" ? en : "", ur: typeof ur === "string" ? ur : "" };
  }
  return out;
}
