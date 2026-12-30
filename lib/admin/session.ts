// Admin panel ka Supabase client. Login cookie mein rehta hai (httpOnly: browser ki
// JavaScript usay parh nahi sakti). service_role key kahin istemal nahi hoti:
// har kaam login shuda admin ke apne naam se hota hai, aur database ki RLS usay rokti hai.
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { adminCookie, supabaseEnv } from "./config";

export async function adminClient() {
  if (!supabaseEnv) throw new Error("Supabase ki keys (.env.local) nahi hain");
  // Admin ka data kabhi pehle se (prerender) nahi banta: hamesha asal request par
  await connection();
  const store = await cookies();
  return createServerClient(supabaseEnv.url, supabaseEnv.key, {
    cookieOptions: adminCookie,
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Safha bante waqt cookie nahi likhi ja sakti: ye kaam proxy.ts kar chuka hota hai
        }
      },
    },
  });
}
