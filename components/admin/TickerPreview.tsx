"use client";

import { LiveTicker } from "@/components/Ticker";
import { Card } from "@/components/admin/ui";
import type { Both, Item, SectionData } from "@/lib/content/editable";
import type { Lang } from "@/lib/i18n";
import type { Ticker } from "@/lib/ticker";

// Editor ka (bina save kiya hua) data wahi shakal mein jo website ko milti hai
function toTicker(data: SectionData, lang: Lang): Ticker {
  const shared = (k: string) => data[`ticker.${k}`] as string;
  const text = (k: string) => (data[`ticker.${k}`] as Both)[lang];
  return {
    enabled: shared("enabled"), place: shared("place"), speed: shared("speed"), label: text("label"), pause: text("pause"), play: text("play"),
    captions: (data["ticker.captions"] as Item[])
      .filter((i) => !i._hidden)
      .map(({ values: v }) => ({ text: (v.text as Both)[lang], link: v.link as string, start: v.start as string, end: v.end as string })),
    admission: { enabled: shared("admission.enabled"), both: text("admission.both"), startOnly: text("admission.startOnly"), endOnly: text("admission.endOnly"), noDates: text("admission.noDates") },
  };
}

export default function TickerPreview({ data }: { data: SectionData }) {
  return (
    <Card>
      <h2 className="text-lg font-bold">Live preview</h2>
      <p className="line-width mt-1 text-sm text-muted">This is how the strip looks right now, with changes you have not saved. Captions outside their dates and hidden captions are not shown. If nothing appears, visitors see no strip.</p>
      {(["en", "ur"] as const).map((lang) => (
        <div key={lang} className="mt-4">
          <p className="mb-1 text-sm font-semibold text-muted">{lang === "en" ? "English" : "Urdu"}</p>
          <div className="overflow-hidden rounded-lg"><LiveTicker data={toTicker(data, lang)} lang={lang} preview /></div>
        </div>
      ))}
    </Card>
  );
}
