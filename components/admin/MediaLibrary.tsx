"use client";

import Image from "next/image";
import { useState } from "react";
import { UploadButton } from "@/components/admin/ImagePicker";
import { offline, useConfirm } from "@/components/admin/hooks";
import { Card, Notice, UrduHelp, buttonStyles } from "@/components/admin/ui";
import { deleteMedia, getMedia, replaceImage, saveAlt, type MediaItem } from "@/lib/admin/media-actions";

export default function MediaLibrary({ initial }: { initial: MediaItem[] }) {
  const [items, setItems] = useState(initial);
  const [notice, setNotice] = useState<{ ok?: string; error?: string }>({});
  const [busy, setBusy] = useState(false);
  const [ask, dialog] = useConfirm();

  const run = async (job: () => Promise<{ ok?: string; error?: string }>) => {
    setBusy(true);
    try {
      setNotice(await job());
      setItems(await getMedia());
    } catch {
      setNotice({ error: offline });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4">
      <Card>
        <UploadButton onDone={() => run(async () => ({ ok: "The photo was uploaded. You can now choose it on any page in “Website content”." }))} />
        <p className="mt-3 text-sm text-muted">JPG, PNG or WebP. Large photos are made smaller automatically.</p>
        <UrduHelp>تصویر کی تفصیل اُن لوگوں کے لیے ہے جو دیکھ نہیں سکتے، اور گوگل بھی اسے پڑھتا ہے۔ مثال: “بچے کلاس میں پڑھ رہے ہیں”۔ بچوں کے نام نہ لکھیں۔</UrduHelp>
      </Card>
      <Notice state={notice} />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((m) => (
          <Photo
            key={m.src}
            item={m}
            busy={busy}
            onAlt={(en, ur) => run(() => saveAlt(m.src, en, ur))}
            onReplace={(src) => run(() => replaceImage(m.src, src))}
            onDelete={async () => {
              if (await ask({ title: "Delete this photo?", text: "It is removed for good. If you later restore an older version that used it, the photo will be missing there.", yes: "Delete", danger: true })) run(() => deleteMedia(m.id!));
            }}
          />
        ))}
      </ul>
      {dialog}
    </div>
  );
}

function Photo({ item: m, busy, onAlt, onReplace, onDelete }: { item: MediaItem; busy: boolean; onAlt: (en: string, ur: string) => void; onReplace: (src: string) => void; onDelete: () => void }) {
  const [en, setEn] = useState(m.en);
  const [ur, setUr] = useState(m.ur);
  const id = m.src.replace(/\W/g, "");
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-brand-200 bg-white">
      <span className="relative block aspect-[4/3] bg-brand-100"><Image src={m.src} alt={m.en} fill sizes="(max-width: 768px) 90vw, 320px" className="object-contain" /></span>
      <div className="grid flex-1 content-start gap-3 p-4">
        <p className="text-sm text-muted">{m.usedIn.length ? `Used in: ${m.usedIn.join(", ")}` : "Not used"}</p>
        <div className="field"><label htmlFor={`${id}en`}>Description in English</label><input id={`${id}en`} maxLength={300} value={en} onChange={(e) => setEn(e.target.value)} /></div>
        <div className="field"><label htmlFor={`${id}ur`}>Description in Urdu</label><input id={`${id}ur`} lang="ur" dir="rtl" maxLength={300} value={ur} onChange={(e) => setUr(e.target.value)} /></div>
        <div className="flex flex-wrap items-start gap-2">
          <button type="button" disabled={busy || (en === m.en && ur === m.ur)} className={buttonStyles.primary} onClick={() => onAlt(en, ur)}>Save description</button>
          {m.usedIn.length > 0 && <UploadButton label="Replace" onDone={onReplace} />}
          {m.id && <button type="button" disabled={busy} className={`${buttonStyles.outline} text-red-700`} onClick={onDelete}>Delete</button>}
        </div>
      </div>
    </li>
  );
}
