"use server";
// Admin log add karna, role badalna, hatana. Asal hifazat database ke functions mein hai
// (supabase/admin.sql): wahan bhi owner hona aur "apna role khud na badalna" check hota hai.
import { refresh } from "next/cache";
import { requireAdmin } from "./auth";
import type { FormState } from "./auth-actions";
import { adminClient } from "./session";

const messages: Record<string, string> = {
  not_allowed: "Only an owner can do this.",
  not_self: "You cannot change or remove your own account. Ask another owner.",
  no_such_user: "No confirmed login was found for this email. Create it in Supabase first (see the steps below).",
  already_admin: "This person is already in the list.",
  bad_role: "Please choose a role.",
};
const explain = (message: string) => messages[message] ?? "Something went wrong. Please try again.";
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function addAdmin(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin("owner");
  const email = String(form.get("email") ?? "").trim();
  const role = String(form.get("role") ?? "");
  if (!email) return { error: "Please enter an email." };
  const db = await adminClient();
  const { error } = await db.rpc("admin_add", { p_email: email, p_name: String(form.get("name") ?? ""), p_role: role });
  if (error) return { error: explain(error.message) };
  refresh();
  return { ok: `${email} was added.` };
}

export async function changeRole(userId: string, role: string): Promise<FormState> {
  await requireAdmin("owner");
  if (!uuid.test(userId)) return { error: explain("") };
  const db = await adminClient();
  const { error } = await db.rpc("admin_set_role", { p_user: userId, p_role: role });
  if (error) return { error: explain(error.message) };
  refresh();
  return { ok: "The role was changed." };
}

export async function removeAdmin(userId: string): Promise<FormState> {
  await requireAdmin("owner");
  if (!uuid.test(userId)) return { error: explain("") };
  const db = await adminClient();
  const { error } = await db.rpc("admin_remove", { p_user: userId });
  if (error) return { error: explain(error.message) };
  refresh();
  return { ok: "Access was removed." };
}
