// Har safha yahan se apni zaban ka text leta hai.
// Text 2 jagah se aata hai: admin panel se publish kiya hua (Supabase), aur jo wahan
// na ho wo en.ts / ur.ts / shared.ts se. Supabase band ho to sirf files wala text chalta hai.
import "server-only";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getDrafts } from "@/lib/admin/drafts";
import { isLang, type Lang } from "@/lib/i18n";
import { buildContent, type Appearance } from "./merge";
import { getPublished } from "./published";
import type { Content } from "./ur";

export type { Appearance, Content };

// cache(): ek safhe mein kai dafa poochein to kaam ek hi dafa hota hai
const load = cache(async (lang: Lang) => {
  const { rows, alts } = await getPublished();
  // Preview: login shuda admin ko apne draft bhi dikhte hain. Baqi sab ko kabhi nahi:
  // getDrafts() har dafa login dobara check karta hai, sirf preview ki cookie kaafi nahi.
  const { isEnabled } = await draftMode();
  const drafts = isEnabled ? await getDrafts() : {};
  return { t: buildContent(lang, { ...rows, ...drafts }), alts };
});

// Safhe ke pate (URL) se zaban parhna: /ur/donate se "ur".
// Ghalat zaban (jaise /fr) ho to "safha nahi mila" (404) dikhata hai.
export async function loadContent(params: Promise<{ lang: string }>): Promise<{ lang: Lang; t: Content }> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return { lang, t: (await load(lang)).t };
}

// Logo aur rangon ka set (admin panel > Appearance)
export async function loadAppearance(lang: Lang): Promise<Appearance> {
  return (await load(lang)).t.appearance;
}

// Tasveer ka alt text (admin panel > Images). Likha na ho to "fallback".
export async function loadAlt(lang: Lang) {
  const { alts } = await load(lang);
  return (src: string, fallback = "") => alts[src]?.[lang] || fallback;
}
