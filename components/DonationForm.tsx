"use client";

import { useRef, useState } from "react";
import { useHideDonateBar } from "@/components/DonateBar";
import type { Content } from "@/lib/content";
import { showFirstInvalid } from "@/lib/show-field";
import { saveForm } from "@/lib/supabase";

// Atiya bhejne ke baad donor ye form bharta hai taa ke idara record rakh sake.
// Data Supabase ki "donations" table mein jata hai.
// "text" = form ki likhai, "types" = atiye ki aqsam (content files se). Sirf dikhne wala text badalta hai.
export default function DonationForm({ text, types }: { text: Content["forms"]; types: Content["donationTypes"] }) {
  const d = text.donation;
  const form = useRef<HTMLFormElement>(null);
  useHideDonateBar(form); // Highlights patti form ke upar na aaye
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [demo, setDemo] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const f = new FormData(e.currentTarget);
    const amount = Number(f.get("amount"));
    const res = await saveForm("donations", {
      donor_name: f.get("donor_name"),
      phone: f.get("phone"),
      email: f.get("email") || null,
      city: f.get("city"),
      donation_type: f.get("donation_type"),
      amount: amount > 0 ? amount : null,
      method: f.get("method"),
      reference: f.get("reference"),
      message: f.get("message"),
    });
    setDemo(res.ok && !!res.demo);
    setState(res.ok ? "done" : "error");
  }

  if (state === "done") {
    return (
      <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-brand-200">
        <p className="text-5xl">🤲</p>
        <h3 className="font-display text-2xl text-brand-800 mt-2">{d.successTitle}</h3>
        <p className="mt-3">{d.successText}</p>
        {demo && <p className="mt-3 text-xs text-muted">{text.demoNote}</p>}
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={onSubmit} onInvalidCapture={showFirstInvalid} className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3 rounded-2xl bg-white p-5 md:p-8 shadow-sm ring-1 ring-brand-200">
      <div className="field"><label>{d.name}</label><input name="donor_name" required /></div>
      <div className="field"><label>{d.phone}</label><input name="phone" required inputMode="tel" className="latin" /></div>
      <div className="field"><label>{d.email}</label><input name="email" type="email" className="latin" /></div>
      <div className="field"><label>{d.city}</label><input name="city" /></div>
      <div className="field">
        <label>{d.type}</label>
        <select name="donation_type" required defaultValue="">
          <option value="" disabled>{text.select}</option>
          {/* value angrezi mein hi database mein jati hai */}
          {types.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
        </select>
      </div>
      <div className="field"><label>{d.amount}</label><input name="amount" type="number" inputMode="numeric" min="0" className="latin" /></div>
      <div className="field">
        <label>{d.method}</label>
        <select name="method" defaultValue="Bank">
          {d.methods.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
      </div>
      <div className="field"><label>{d.reference}</label><input name="reference" className="latin" /></div>
      <div className="field md:col-span-full"><label>{d.message}</label><textarea name="message" rows={3} placeholder={d.messagePlaceholder} /></div>
      {state === "error" && <p className="md:col-span-full rounded-lg bg-red-50 p-3 text-red-700">{d.error}</p>}
      <button disabled={state === "sending"} className="md:col-span-full justify-self-start rounded-btn bg-crimson-600 px-8 py-3 font-bold text-white shadow-[0_8px_20px_-10px_rgba(194,24,91,0.8)] transition hover:bg-crimson-700 disabled:opacity-60">
        {state === "sending" ? text.sending : d.submit}
      </button>
    </form>
  );
}
