// Google wala unwan aur tafseel. Admin panel > SEO mein kuch likha ho to wo, warna safhe ka apna text.
import type { Metadata } from "next";
import { alternatesFor, type Lang } from "@/lib/i18n";
import type { Content } from "./ur";

export function pageMeta(lang: Lang, t: Content, page: keyof Content["seo"], fallback: { title?: string; description: string }): Metadata {
  const custom = t.seo[page];
  return {
    // absolute: admin ne jo likha bilkul wahi dikhe (aage idare ka naam khud na lage)
    ...(custom.title ? { title: { absolute: custom.title } } : fallback.title ? { title: fallback.title } : {}),
    description: custom.description || fallback.description,
    alternates: alternatesFor(lang, page === "home" ? "/" : `/${page}`),
  };
}
