"use server";
// Login, logout aur password ke kaam. Ye login se pehle bhi chalte hain, is liye requireAdmin nahi.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { minPassword, supabaseEnv } from "./config";
import { adminClient } from "./session";

export type FormState = { error?: string; ok?: string };

const text = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};
const notConfigured = "The database is not connected yet, so nobody can log in.";

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!supabaseEnv) return { error: notConfigured };
  const email = text(form, "email").trim();
  const password = text(form, "password");
  if (!email || !password) return { error: "Please enter your email and password." };

  const db = await adminClient();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.name === "AuthRetryableFetchError") return { error: "Could not reach the server. Please try again." };
    if (error.status === 429) return { error: "Too many attempts. Please wait a few minutes and try again." };
    return { error: "Wrong email or password." };
  }

  // Password sahi hai, magar kya ye admin bhi hai?
  const row = await db.from("admins").select("role").eq("user_id", data.user.id).maybeSingle();
  if (row.error || !row.data) {
    await db.auth.signOut({ scope: "local" });
    return row.error
      ? { error: "The admin tables are not ready. Please run supabase/admin.sql." }
      : { error: "This account does not have access to the admin panel." };
  }
  redirect("/admin");
}

export async function logout() {
  if (!supabaseEnv) return;
  const db = await adminClient();
  await db.auth.signOut({ scope: "local" });
}

export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  if (!supabaseEnv) return { error: notConfigured };
  const email = text(form, "email").trim();
  if (!email) return { error: "Please enter your email." };
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const db = await adminClient();
  // Ghalat host ho to Supabase khud rok deta hai (Redirect URLs ki list)
  const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${proto}://${h.get("host")}/admin/new-password` });
  if (error?.status === 429) return { error: "Too many requests. Please wait a while and try again." };
  // Email mojood hai ya nahi, ye kabhi nahi batate
  return { ok: "If this email belongs to an admin, a reset link has been sent. Please check your inbox and spam folder." };
}

export async function setNewPassword(_: FormState, form: FormData): Promise<FormState> {
  if (!supabaseEnv) return { error: notConfigured };
  const password = text(form, "password");
  if (password.length < minPassword) return { error: `The password must have at least ${minPassword} characters.` };
  if (password !== text(form, "confirm")) return { error: "The two passwords do not match." };

  const db = await adminClient();
  const { error: linkError } = await db.auth.verifyOtp({ token_hash: text(form, "token"), type: "recovery" });
  if (linkError) {
    // Link ek dafa hi chalta hai. Agar isi link se abhi login hua tha (magar password qabool
    // nahi hua tha) to dobara koshish ki ijazat hai. Aam login se ye raasta nahi khulta.
    const { data } = await db.auth.getClaims();
    const amr = data?.claims.amr;
    const viaLink = Array.isArray(amr) && amr.some((m) => typeof m === "object" && ["recovery", "otp"].includes(m.method));
    if (!viaLink) return { error: "This link has expired or was already used. Please request a new one." };
  }
  const { error } = await db.auth.updateUser({ password });
  if (error) {
    return {
      error:
        error.code === "same_password"
          ? "Please choose a password you have not used before."
          : "This password was not accepted. Please choose a longer or less common one.",
    };
  }
  // Purane sab login khatam: naye password se dobara login karein
  await db.auth.signOut({ scope: "global" });
  redirect("/admin/login?reset=1");
}
