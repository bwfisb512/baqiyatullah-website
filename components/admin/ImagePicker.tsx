"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { offline } from "@/components/admin/hooks";
import { Notice, buttonStyles } from "@/components/admin/ui";
import { finishUpload, getMedia, startUpload, type MediaItem } from "@/lib/admin/media-actions";
import { supabase } from "@/lib/supabase";

const accepted = ["image/jpeg", "image/png", "image/webp"];

// Upload se pehle tasveer browser mein hi chhoti aur dobara save hoti hai:
//  - mobile ki 8-10 MB tasveer 1 MB se kam ho jati hai
//  - tasveer ke andar chhupi maloomat (jaise jagah / GPS) nikal jati hai
async function prepare(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const make = (type: string) => new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("canvas"))), type, 0.86));
  // PNG / WebP ka background shaffaf (transparent) ho sakta hai, is liye unhein PNG rakhte hain
  if (file.type === "image/jpeg") return make("image/jpeg");
  const png = await make("image/png");
  return png.size <= 5 * 1024 * 1024 ? png : make("image/webp");
}

export async function uploadPhoto(file: File, en = "", ur = ""): Promise<{ src?: string; error?: string }> {
  if (!accepted.includes(file.type)) return { error: "Only JPG, PNG and WebP photos can be uploaded." };
  if (file.size > 25 * 1024 * 1024) return { error: "This photo is larger than 25 MB. Please choose a smaller one." };
  if (!supabase) return { error: "The database is not connected yet." };
  let blob: Blob;
  try {
    blob = await prepare(file);
  } catch {
    return { error: "This file could not be opened as a photo." };
  }
  if (blob.size > 5 * 1024 * 1024) return { error: "This photo is still larger than 5 MB. Please choose a smaller one." };
  const link = await startUpload(blob.type);
  if (!link.path || !link.token) return { error: link.error };
  const sent = await supabase.storage.from("site-media").uploadToSignedUrl(link.path, link.token, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (sent.error) return { error: "The upload did not finish. Please try again." };
  return finishUpload(link.path, en, ur);
}

export function UploadButton({ onDone, label = "Upload a photo" }: { onDone: (src: string) => void; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      <button type="button" disabled={busy} className={buttonStyles.outline} onClick={() => input.current?.click()}>{busy ? "Uploading…" : label}</button>
      <input
        ref={input}
        type="file"
        accept={accepted.join(",")}
        aria-label={label}
        className="sr-only"
        tabIndex={-1}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          setError("");
          try {
            const r = await uploadPhoto(file);
            if (r.src) onDone(r.src);
            else setError(r.error ?? offline);
          } catch {
            setError(offline);
          } finally {
            setBusy(false);
          }
        }}
      />
      {error && <div className="mt-2"><Notice state={{ error }} /></div>}
    </div>
  );
}

// Tasveer chunne ka dabba: pehle se mojood tasveerein + nayi upload
export default function ImagePicker({ label, onPick }: { label: string; onPick: (src: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState(false);
  const pick = (src: string) => {
    onPick(src);
    dialog.current?.close();
  };
  async function open() {
    dialog.current?.showModal();
    setError(false);
    try {
      setItems(await getMedia());
    } catch {
      setError(true);
    }
  }
  return (
    <>
      <button type="button" className={buttonStyles.outline} onClick={open}>{label}</button>
      <dialog ref={dialog} aria-label="Choose a photo" className="m-auto h-[85vh] w-[min(94vw,60rem)] rounded-2xl p-5 backdrop:bg-black/50">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Choose a photo</h2>
          <div className="flex flex-wrap gap-2">
            <UploadButton label="Upload a new photo" onDone={pick} />
            <button type="button" className={buttonStyles.outline} onClick={() => dialog.current?.close()}>Cancel</button>
          </div>
        </div>
        {error && <Notice state={{ error: offline }} />}
        {!items && !error && <p role="status">Loading…</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items?.map((m, i) => (
            <button key={m.src} type="button" aria-label={m.en || `Photo ${i + 1}`} onClick={() => pick(m.src)} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-brand-100 ring-brand-700 hover:ring-4">
              <Image src={m.src} alt="" fill sizes="220px" className="object-cover" />
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
