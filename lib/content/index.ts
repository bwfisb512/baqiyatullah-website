// Har safha yahan se apni zaban ka text leta hai.
// Text badalna ho to en.ts (English) ya ur.ts (Urdu) kholein: is file ko chhedne ki zaroorat nahi.
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { en } from "./en";
import { ur, type Content } from "./ur";

export type { Content };

const content: Record<Lang, Content> = { en, ur };

// getContent("ur") = Urdu ka sara text
export function getContent(lang: Lang): Content {
  return content[lang];
}

// Safhe ke pate (URL) se zaban parhna: /ur/donate se "ur".
// Ghalat zaban (jaise /fr) ho to "safha nahi mila" (404) dikhata hai.
export async function loadContent(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return { lang, t: content[lang] };
}
