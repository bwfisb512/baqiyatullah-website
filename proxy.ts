// Har safhe ke pate (URL) ke shuru mein zaban honi chahiye: /en/... ya /ur/...
// Agar nahi hai (jaise "/" ya purana link "/donate") to visitor ko sahi pate par bhej dete hain:
//  - pehle se zaban chuni hui ho (cookie) to wahi zaban
//  - warna angrezi (English)
// Browser ki zaban dekh kar khud Urdu par nahi bheja jata.
import { NextResponse, type NextRequest } from "next/server";
import { defaultLang, isLang, langCookie } from "@/lib/i18n";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLang(pathname.split("/")[1])) return; // pehle se /en ya /ur hai

  const saved = request.cookies.get(langCookie)?.value;
  const lang = isLang(saved) ? saved : defaultLang;

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${lang}` : `/${lang}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Next ki apni files (_next), tasveerein (images) aur nuqte wali files (favicon.ico waghera) chhor dein
  matcher: ["/((?!_next|images|.*\\..*).*)"],
};
