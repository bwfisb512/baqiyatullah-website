"use client";

import { useState } from "react";
import { offline } from "@/components/admin/hooks";
import { buttonStyles } from "@/components/admin/ui";
import type { DocumentKind } from "@/lib/admission";
import { openDocument } from "@/lib/admin/record-actions";

// Har click par server naya, 60 second wala link banata hai. Link safhe mein kahin likha nahi rehta.
export default function DocumentButton({ id, kind, title }: { id: number; kind: DocumentKind; title: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function view() {
    setError("");
    // Tab click par foran khulna chahiye, warna browser usay popup samajh kar rok deta hai
    const tab = window.open("about:blank", "_blank");
    if (!tab) return setError("Your browser blocked the new tab. Please allow pop-ups for this site.");
    tab.opener = null;
    setBusy(true);
    try {
      const r = await openDocument(id, kind);
      if (r.url) tab.location.replace(r.url);
      else {
        tab.close();
        setError(r.error ?? offline);
      }
    } catch {
      tab.close();
      setError(offline);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="text-end">
      <button type="button" disabled={busy} aria-label={`View: ${title}`} className={buttonStyles.outline} onClick={view}>{busy ? "Opening…" : "View"}</button>
      <p aria-live="polite" className="text-sm text-red-800">{error}</p>
    </div>
  );
}
