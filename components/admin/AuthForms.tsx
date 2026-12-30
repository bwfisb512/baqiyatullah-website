"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Notice, buttonStyles } from "@/components/admin/ui";
import { login, requestReset, setNewPassword } from "@/lib/admin/auth-actions";
import { minPassword } from "@/lib/admin/config";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="grid gap-4">
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
      <Notice state={state} />
      <button disabled={pending} className={buttonStyles.primary}>{pending ? "Logging in…" : "Log in"}</button>
      <Link href="/admin/reset-password" className="text-center text-sm font-semibold text-brand-800 underline">Forgot your password?</Link>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(requestReset, {});
  return (
    <form action={action} className="grid gap-4">
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
      <Notice state={state} />
      <button disabled={pending} className={buttonStyles.primary}>{pending ? "Sending…" : "Send reset link"}</button>
      <Link href="/admin/login" className="text-center text-sm font-semibold text-brand-800 underline">Back to login</Link>
    </form>
  );
}

export function NewPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(setNewPassword, {});
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="token" value={token} />
      <div className="field"><label htmlFor="password">New password (at least {minPassword} characters)</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={minPassword} required /></div>
      <div className="field"><label htmlFor="confirm">Type it again</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={minPassword} required /></div>
      <Notice state={state} />
      <button disabled={pending} className={buttonStyles.primary}>{pending ? "Saving…" : "Save new password"}</button>
      <Link href="/admin/reset-password" className="text-center text-sm font-semibold text-brand-800 underline">Request a new link</Link>
    </form>
  );
}
