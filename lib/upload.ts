// Dakhla form ki files: browser mein jaanch, bari tasveer chhoti karna, aur seedha
// Supabase Storage (private bucket) mein bhejna. Vercel beech mein nahi aata.
import { documentsBucket, maxFileBytes, type DocumentKind } from "@/lib/admission";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export type FileType = "jpg" | "png" | "pdf";
const mime: Record<FileType, string> = { jpg: "image/jpeg", png: "image/png", pdf: "application/pdf" };
const maxSide = 2000; // pixels: CNIC / raseed parhne ke liye kaafi
const compressAbove = 1024 * 1024;
const maxPhotoBefore = 40 * 1024 * 1024; // is se bari tasveer phone ka browser band kar sakti hai

// Naam ya "type" jhoot ho sakta hai: asal qisam file ke pehle bytes batate hain
async function realType(file: Blob): Promise<FileType | null> {
  const b = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  return new TextDecoder("latin1").decode(b).includes("%PDF-") ? "pdf" : null;
}

async function shrink(file: Blob): Promise<Blob | null> {
  let image: ImageBitmap | undefined;
  try {
    image = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#fff"; // PNG ka shaffaf hissa kala na ho jaye
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  } catch {
    return null;
  } finally {
    image?.close();
  }
}

export type Prepared = { blob: Blob; type: FileType };
export async function prepareFile(file: File, photoOnly: boolean): Promise<Prepared | "type" | "size"> {
  const type = await realType(file);
  if (!type || (photoOnly && type === "pdf")) return "type";
  if (type !== "pdf" && file.size > compressAbove && file.size <= maxPhotoBefore) {
    const small = await shrink(file);
    if (small && small.size < file.size) return small.size <= maxFileBytes ? { blob: small, type: "jpg" } : "size";
  }
  return file.size <= maxFileBytes ? { blob: file, type } : "size";
}

// Kamyab ho to storage ka path, warna null. Har koshish naye random folder mein: purani file
// kabhi overwrite nahi hoti (anon ko ijazat bhi nahi). Path mein koi naam ya number nahi hota.
// XMLHttpRequest is liye ke fetch / supabase-js upload ki progress nahi batate.
export function uploadDocument(kind: DocumentKind, file: Prepared, onProgress: (percent: number) => void): Promise<string | null> {
  const path = `${crypto.randomUUID()}/${kind}.${file.type}`;
  if (!url || !key) return Promise.resolve(path); // demo mode
  return new Promise((done) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${url}/storage/v1/object/${documentsBucket}/${path}`);
    xhr.setRequestHeader("apikey", key);
    xhr.setRequestHeader("Authorization", `Bearer ${key}`);
    xhr.setRequestHeader("Content-Type", mime[file.type]);
    xhr.setRequestHeader("Cache-Control", "max-age=0");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.timeout = 5 * 60 * 1000;
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => done(xhr.status >= 200 && xhr.status < 300 ? path : null);
    xhr.onerror = xhr.ontimeout = xhr.onabort = () => done(null);
    xhr.send(file.blob);
  });
}
