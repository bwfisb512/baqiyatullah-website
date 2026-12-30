// Preview ke liye draft lana. Admin login na ho to khali.
import "server-only";
import { supabaseEnv } from "./config";
import { findAdmin } from "./auth";
import { adminClient } from "./session";

export async function getDrafts(): Promise<Record<string, unknown>> {
  if (!supabaseEnv) return {};
  try {
    if ((await findAdmin()).state !== "admin") return {};
    const db = await adminClient();
    const { data } = await db.from("content_drafts").select("section, data");
    return Object.fromEntries((data ?? []).map((r) => [r.section, r.data]));
  } catch (e) {
    if (e instanceof Error && !("digest" in e)) return {}; // Supabase band: sirf published dikhayein
    throw e; // Next.js ke apne ishare (digest) aage jane dein
  }
}
