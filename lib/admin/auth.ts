// Ijazat ki jaanch. HAR admin safha aur HAR server action isi se shuru hota hai:
// proxy.ts ya menu mein button chhupana kaafi nahi.
import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { supabaseEnv } from "./config";
import { adminClient } from "./session";

export type Role = "owner" | "editor";
export type Admin = { id: string; email: string; name: string; role: Role };
type Found = { state: "admin"; admin: Admin } | { state: "signed-out" | "not-admin" };

// cache(): ek hi request mein layout aur safha dono poochein to database se ek hi dafa
export const findAdmin = cache(async (): Promise<Found> => {
  const db = await adminClient();
  // getUser() Supabase se tasdeeq karta hai (sirf cookie par bharosa nahi)
  const { data, error } = await db.auth.getUser();
  if (!data.user) {
    // Supabase tak pohanch hi nahi hui: login par bhejne ke bajaye error dikhayein
    if (error?.name === "AuthRetryableFetchError") throw new Error("Supabase se rabta nahi ho saka");
    return { state: "signed-out" };
  }
  const row = await db.from("admins").select("email, full_name, role").eq("user_id", data.user.id).maybeSingle();
  if (row.error) throw new Error(`admins table parhi nahi ja saki (${row.error.code})`);
  if (!row.data) return { state: "not-admin" };
  return {
    state: "admin",
    admin: { id: data.user.id, email: row.data.email, name: row.data.full_name, role: row.data.role as Role },
  };
});

// requireAdmin() = owner ya editor. requireAdmin("owner") = sirf owner.
export async function requireAdmin(role?: "owner"): Promise<Admin> {
  if (!supabaseEnv) redirect("/admin/login");
  const found = await findAdmin();
  if (found.state !== "admin") redirect(found.state === "signed-out" ? "/admin/login" : "/admin/no-access");
  if (role === "owner" && found.admin.role !== "owner") redirect("/admin/no-access");
  return found.admin;
}
