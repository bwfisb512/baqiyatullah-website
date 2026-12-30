"use client";

import { Card, UrduHelp, buttonStyles } from "@/components/admin/ui";

// Koi safha load na ho sake (jaise internet ya Supabase band) to ye dikhta hai
export default function PanelError() {
  return (
    <Card>
      <h1 className="text-xl font-bold">This page could not be loaded</h1>
      <p className="mt-2 text-muted">Please check your internet connection and try again.</p>
      <UrduHelp className="mt-1">صفحہ نہیں کھل سکا۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔</UrduHelp>
      <button type="button" className={`${buttonStyles.primary} mt-4`} onClick={() => window.location.reload()}>Try again</button>
    </Card>
  );
}
