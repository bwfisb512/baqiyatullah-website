// proxy.ts aur admin session dono ki mushtarka settings
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseEnv = url && key ? { url, key } : null;

// path "/" is liye ke draft ka preview /en aur /ur par bhi login pehchan sake
export const adminCookie = {
  name: "bwf-admin",
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} as const;

// Ye safhe login ke baghair khulte hain
export const publicAdminPaths = ["/admin/login", "/admin/reset-password", "/admin/new-password"];

export const minPassword = 10;
