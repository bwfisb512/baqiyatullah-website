// Har safhe ke pate (URL) ke shuru mein zaban honi chahiye: /en/... ya /ur/...
// Agar nahi hai (jaise "/" ya purana link "/donate") to visitor ko sahi pate par bhej dete hain:
//  - pehle se zaban chuni hui ho (cookie) to wahi zaban
//  - warna angrezi (English)
// Browser ki zaban dekh kar khud Urdu par nahi bheja jata.
// /admin is se bahar hai: uski koi zaban nahi, wahan sirf login taza (refresh) hota hai.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { adminCookie, publicAdminPaths, supabaseEnv } from "@/lib/admin/config";
import { defaultLang, isLang, langCookie } from "@/lib/i18n";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];
  if (first === "admin") return adminProxy(request);
  if (isLang(first)) return; // pehle se /en ya /ur hai

  const saved = request.cookies.get(langCookie)?.value;
  const lang = isLang(saved) ? saved : defaultLang;

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${lang}` : `/${lang}${pathname}`;
  return NextResponse.redirect(url);
}

// Login ka token har ghante badalta hai: naya token yahan cookie mein likha jata hai.
// Ye sirf pehli, sarsari rok hai. Asal jaanch requireAdmin() aur database ki RLS mein hai.
async function adminProxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!supabaseEnv) return response;

  const db = createServerClient(supabaseEnv.url, supabaseEnv.key, {
    cookieOptions: adminCookie,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  const { data, error } = await db.auth.getClaims();

  const open = publicAdminPaths.includes(request.nextUrl.pathname);
  // Supabase tak pohanch na ho to login par na phenkein: safha khud error dikhata hai
  if (!data && !open && error?.name !== "AuthRetryableFetchError") {
    const redirect = NextResponse.redirect(new URL("/admin/login", request.url));
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c)); // kharab cookie ho to saaf ho jaye
    return redirect;
  }
  return response;
}

export const config = {
  // Next ki apni files (_next), tasveerein (images) aur nuqte wali files (favicon.ico waghera) chhor dein
  matcher: ["/((?!_next|images|.*\\..*).*)"],
};
