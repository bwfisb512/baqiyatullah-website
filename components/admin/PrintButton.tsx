"use client";

import { useEffect, useRef, useState } from "react";
import { PrintSheet, type PrintData, type PrintSetup } from "@/components/AdmissionPrint";
import { Card, buttonStyles } from "@/components/admin/ui";
import { openDocument } from "@/lib/admin/record-actions";
import { languages, type Lang } from "@/lib/i18n";

// Dafter ke liye dobara print. Tasveer 60 second wale link se aati hai aur sirf is tab ki memory mein rehti hai.
export default function PrintButton({ id, hasPhoto, forms }: { id: number; hasPhoto: boolean; forms: Record<Lang, { data: PrintData; setup: PrintSetup }> }) {
  const [job, setJob] = useState<{ lang: Lang; photo?: string; no: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const photo = useRef<string>(undefined);
  useEffect(() => () => {
    if (photo.current) URL.revokeObjectURL(photo.current);
    photo.current = undefined;
    setJob(null); // safha chhupne ke baad wapas aayein to print khud dobara na khule
  }, []);

  async function loadPhoto() {
    if (!hasPhoto || photo.current) return;
    try {
      const { url } = await openDocument(id, "photo");
      const res = url ? await fetch(url, { cache: "no-store" }) : null;
      if (res?.ok) photo.current = URL.createObjectURL(await res.blob());
    } catch {
      // neeche paigham
    }
    if (!photo.current) setError("The photo could not be loaded, so the form has an empty photo box. Press the button again to retry.");
  }

  async function print(lang: Lang) {
    setBusy(true);
    setError("");
    await loadPhoto();
    setJob((old) => ({ lang, photo: photo.current, no: (old?.no ?? 0) + 1 }));
  }

  return (
    <Card>
      <h2 className="text-lg font-bold">Print the form</h2>
      <p className="mt-1 text-sm text-muted">The applicant&apos;s filled form on A4. It contains private data: give it only to the family or the office.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {languages.map((l) => <button key={l} type="button" disabled={busy} className={buttonStyles.primary} onClick={() => print(l)}>{l === "en" ? "Print in English" : "Print in Urdu"}</button>)}
      </div>
      <p aria-live="polite" className="mt-2 text-sm text-red-800">{busy ? "" : error}</p>
      {job && <PrintSheet key={job.no} {...forms[job.lang]} photo={job.photo} onReady={() => { setBusy(false); window.print(); }} />}
    </Card>
  );
}
