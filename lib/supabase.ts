// Supabase se connection. Keys ".env.local" (aur Vercel settings) mein hoti hain.
// Agar keys nahi hain to website "demo mode" mein chalti hai: form submit
// hota dikhai deta hai magar data save nahi hota. Preview ke liye ye theek hai.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

type Result = { ok: true; demo?: boolean } | { ok: false; message: string };

export async function saveForm(
  table: "admissions" | "donations" | "messages",
  data: Record<string, unknown>,
): Promise<Result> {
  if (!supabase) {
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, demo: true };
  }
  const { error } = await supabase.from(table).insert(data);
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}
