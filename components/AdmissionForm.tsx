"use client";

import { useState } from "react";
import type { Content } from "@/lib/content";
import { saveForm } from "@/lib/supabase";

// Online dakhla form. Data Supabase ki "admissions" table mein jata hai.
// "text" = form ki likhai (content files ke "forms" se): sirf dikhne wala text badalta hai.
export default function AdmissionForm({ text }: { text: Content["forms"] }) {
  const a = text.admission;
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [tracking, setTracking] = useState("");
  const [error, setError] = useState("");
  const [demo, setDemo] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const f = new FormData(e.currentTarget);
    // Tracking number: BWF-27-48213 jaisa
    const no = `BWF-${new Date().getFullYear().toString().slice(2)}-${Math.floor(10000 + Math.random() * 90000)}`;
    const res = await saveForm("admissions", {
      tracking_no: no,
      student_name: f.get("student_name"),
      father_name: f.get("father_name"),
      date_of_birth: f.get("date_of_birth") || null,
      current_class: f.get("current_class"),
      previous_school: f.get("previous_school"),
      father_status: f.get("father_status"),
      guardian_name: f.get("guardian_name"),
      guardian_relation: f.get("guardian_relation"),
      guardian_phone: f.get("guardian_phone"),
      guardian_cnic: f.get("guardian_cnic"),
      address: f.get("address"),
      notes: f.get("notes"),
    });
    if (res.ok) {
      setTracking(no);
      setDemo(!!res.demo);
      setState("done");
    } else {
      setError(res.message);
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-brand-200">
        <p className="text-5xl">✓</p>
        <h3 className="font-display text-2xl text-brand-800 mt-2">{a.successTitle}</h3>
        <p className="mt-3">{a.successText}</p>
        <p dir="ltr" className="latin mt-2 inline-block rounded-xl bg-white px-6 py-2 text-2xl font-bold text-brand-800 ring-1 ring-brand-100">{tracking}</p>
        <p className="mt-4 text-muted">{a.successNext}</p>
        {demo && <p className="mt-3 text-xs text-muted">{text.demoNote}</p>}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 rounded-2xl bg-white p-6 md:p-8 shadow-sm ring-1 ring-brand-200">
      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="font-bold text-brand-800 text-lg mb-2">{a.studentInfo}</legend>
        <div className="field"><label>{a.studentName}</label><input name="student_name" required /></div>
        <div className="field"><label>{a.fatherName}</label><input name="father_name" required /></div>
        <div className="field"><label>{a.dateOfBirth}</label><input name="date_of_birth" type="date" /></div>
        <div className="field">
          <label>{a.fatherStatus}</label>
          <select name="father_status" required defaultValue="">
            <option value="" disabled>{text.select}</option>
            {/* value Urdu mein hi database mein jati hai, dikhne wali likhai zaban ke hisaab se */}
            {a.fatherStatusOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div className="field"><label>{a.currentClass}</label><input name="current_class" placeholder={a.currentClassPlaceholder} /></div>
        <div className="field"><label>{a.previousSchool}</label><input name="previous_school" /></div>
      </fieldset>

      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="font-bold text-brand-800 text-lg mb-2">{a.guardianInfo}</legend>
        <div className="field"><label>{a.guardianName}</label><input name="guardian_name" required /></div>
        <div className="field"><label>{a.guardianRelation}</label><input name="guardian_relation" placeholder={a.guardianRelationPlaceholder} /></div>
        <div className="field"><label>{a.guardianPhone}</label><input name="guardian_phone" required inputMode="tel" placeholder="03xx xxxxxxx" className="latin" /></div>
        <div className="field"><label>{a.guardianCnic}</label><input name="guardian_cnic" placeholder="xxxxx-xxxxxxx-x" className="latin" /></div>
        <div className="field md:col-span-2"><label>{a.address}</label><input name="address" /></div>
        <div className="field md:col-span-2"><label>{a.notes}</label><textarea name="notes" rows={3} /></div>
      </fieldset>

      <p className="text-sm text-muted">{a.note}</p>

      {state === "error" && <p className="rounded-lg bg-red-50 p-3 text-red-700">{a.error} ({error})</p>}

      <button disabled={state === "sending"} className="justify-self-start rounded-btn bg-crimson-600 px-8 py-3 font-bold text-white shadow-[0_8px_20px_-10px_rgba(194,24,91,0.8)] transition hover:bg-crimson-700 disabled:opacity-60">
        {state === "sending" ? text.sending : a.submit}
      </button>
    </form>
  );
}
