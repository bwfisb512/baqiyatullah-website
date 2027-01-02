"use client";

import { useRef, useState } from "react";
import { useHideDonateBar } from "@/components/DonateBar";
import type { Content } from "@/lib/content";
import { showFirstInvalid } from "@/lib/show-field";
import { saveForm } from "@/lib/supabase";

// Rabta / shikayat / tajweez form. Data Supabase ki "messages" table mein jata hai.
// "text" = form ki likhai (content files se): sirf dikhne wala text badalta hai.
export default function ContactForm({ text }: { text: Content["forms"] }) {
  const c = text.contact;
  const form = useRef<HTMLFormElement>(null);
  useHideDonateBar(form);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [demo, setDemo] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const f = new FormData(e.currentTarget);
    const res = await saveForm("messages", {
      name: f.get("name"),
      phone: f.get("phone"),
      email: f.get("email") || null,
      kind: f.get("kind"),
      message: f.get("message"),
    });
    setDemo(res.ok && !!res.demo);
    setState(res.ok ? "done" : "error");
  }

  if (state === "done") {
    return (
      <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-brand-200">
        <p className="text-5xl">✓</p>
        <h3 className="font-display text-2xl text-brand-800 mt-2">{c.successTitle}</h3>
        <p className="mt-3">{c.successText}</p>
        {demo && <p className="mt-3 text-xs text-muted">{text.demoNote}</p>}
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={onSubmit} onInvalidCapture={showFirstInvalid} className="grid gap-5 md:grid-cols-2 rounded-2xl bg-white p-5 md:p-8 shadow-sm ring-1 ring-brand-200">
      <div className="field"><label>{c.name}</label><input name="name" required /></div>
      <div className="field"><label>{c.phone}</label><input name="phone" inputMode="tel" className="latin" /></div>
      <div className="field"><label>{c.email}</label><input name="email" type="email" className="latin" /></div>
      <div className="field">
        <label>{c.kind}</label>
        <select name="kind" defaultValue="سوال">
          {/* value Urdu mein hi database mein jati hai, dikhne wali likhai zaban ke hisaab se */}
          {c.kinds.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
        </select>
      </div>
      <div className="field md:col-span-full"><label>{c.message}</label><textarea name="message" rows={5} required /></div>
      {state === "error" && <p className="md:col-span-full rounded-lg bg-red-50 p-3 text-red-700">{c.error}</p>}
      <button disabled={state === "sending"} className="md:col-span-full justify-self-start rounded-btn bg-brand-700 px-8 py-3 font-bold text-white shadow-[0_8px_20px_-10px_rgba(11,79,92,0.55)] transition hover:bg-brand-800 disabled:opacity-60">
        {state === "sending" ? text.sending : c.submit}
      </button>
    </form>
  );
}
