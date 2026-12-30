// Preview shuru karna: login check, Draft Mode ki cookie, phir website ka safha.
// Draft phir bhi sirf login shuda admin ko dikhta hai (lib/admin/drafts.ts).
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { sectionById } from "@/lib/content/schema";
import { defaultLang, isLang, localize } from "@/lib/i18n";

export async function GET(request: NextRequest) {
  await requireAdmin();
  const lang = request.nextUrl.searchParams.get("lang") ?? undefined;
  const section = sectionById(request.nextUrl.searchParams.get("section") ?? "");
  (await draftMode()).enable();
  redirect(localize(isLang(lang) ? lang : defaultLang, section?.preview ?? "/"));
}
