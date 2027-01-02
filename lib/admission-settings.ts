// Dakhla khula / band, tareekhein, fee, classes aur centres: admin panel > Admission settings.
// Asal faisla database ka hai (supabase/admission-settings.sql). Ye file browser aur server dono mein chalti hai.
import type { Lang } from "@/lib/i18n";

export type Both = { en: string; ur: string };
// value = database mein jati hai aur kabhi nahi badalti. on = abhi form mein dikhti hai ya nahi.
export type Choice = Both & { value: string; on: boolean };
export type AdmissionState = {
  open: boolean;
  opensAt: string | null;
  closesAt: string | null;
  startedAt: string | null; // khula hai aur tareekh par khud khula tha: wo tareekh
  openNotice: Both;
  closedNotice: Both;
  testDate: string | null; // YYYY-MM-DD
  fee: number;
  classes: Choice[];
  centres: Choice[];
  showOnHome: boolean;
  revision: number;
};

// Supabase se jawab na aaye (ya SQL abhi na chali ho) to ye chalta hai. Band ho to database phir bhi rokta hai.
export const defaultState: AdmissionState = {
  open: true,
  opensAt: null,
  closesAt: null,
  startedAt: null,
  openNotice: { en: "", ur: "" },
  closedNotice: { en: "", ur: "" },
  testDate: null,
  fee: 500,
  classes: [
    { value: "5th", en: "Class 5th", ur: "پنجم (5th)", on: true },
    { value: "6th", en: "Class 6th", ur: "ششم (6th)", on: true },
  ],
  centres: [
    { value: "Skardu", en: "Skardu", ur: "سکردو", on: true },
    { value: "Gilgit", en: "Gilgit", ur: "گلگت", on: true },
    { value: "Parachinar", en: "Parachinar", ur: "پاراچنار", on: true },
    { value: "Kohat", en: "Kohat", ur: "کوہاٹ", on: true },
    { value: "BWF Islamabad", en: "BWF Islamabad", ur: "بی ڈبلیو ایف اسلام آباد", on: true },
  ],
  showOnHome: false,
  revision: 0,
};

const text = (v: unknown) => (typeof v === "string" ? v : "");
const choices = (v: unknown): Choice[] =>
  Array.isArray(v) ? v.filter((c) => c && typeof c.value === "string").map((c) => ({ value: c.value, en: text(c.en), ur: text(c.ur), on: c.on === true })) : [];

// Database ke function admission_state() ka jawab. Shakal ghalat ho to null.
export function readState(raw: unknown): AdmissionState | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const classes = choices(r.classes);
  const centres = choices(r.centres);
  if (typeof r.open !== "boolean" || !classes.length || !centres.length) return null;
  return {
    open: r.open,
    opensAt: text(r.opens_at) || null,
    closesAt: text(r.closes_at) || null,
    startedAt: text(r.started_at) || null,
    openNotice: { en: text(r.notice_open_en), ur: text(r.notice_open_ur) },
    closedNotice: { en: text(r.notice_closed_en), ur: text(r.notice_closed_ur) },
    testDate: text(r.test_date) || null,
    fee: Number(r.fee) || defaultState.fee,
    classes,
    centres,
    showOnHome: r.show_on_home === true,
    revision: Number(r.revision) || 0,
  };
}

// Database se abhi ki haalat. Is mein koi private cheez nahi aur na kuch bheja jata hai.
export async function fetchState(): Promise<AdmissionState | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return defaultState; // demo mode
  const res = await fetch(`${url}/rest/v1/rpc/admission_state`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: "{}",
    signal: AbortSignal.timeout(6000),
  }).catch(() => null);
  return res?.ok ? readState(await res.json().catch(() => null)) : null;
}

export const choiceLabel = (list: Choice[], value: string | null | undefined, lang: Lang) => list.find((c) => c.value === value)?.[lang] || value || "";

export const feeText = (fee: number, lang: Lang) => {
  const n = String(fee).replace(/\B(?=(\d{3})+$)/g, ",");
  return lang === "ur" ? `${n} روپے` : `Rs. ${n}`;
};

// ---------- Tareekhein: hamesha Pakistan ka waqt (UTC+5, saal bhar ek jaisa) ----------
// Intl istemal nahi kiya: server aur browser ka Urdu format alag ho sakta hai.
const months: Record<Lang, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ur: ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"],
};
const ltr = (s: string) => `\u2066${s}\u2069`; // Urdu jumle mein waqt ulta na ho

// "2027-02-14" → "14 February 2027"
export function dayText(day: string, lang: Lang) {
  const [y, m, d] = day.split("-").map(Number);
  return y && m && d ? `${d} ${months[lang][m - 1]} ${y}` : day;
}
const karachi = (iso: string) => new Date(Date.parse(iso) + 5 * 3600000).toISOString();
export function momentText(iso: string, lang: Lang) {
  const k = karachi(iso);
  const h = Number(k.slice(11, 13));
  const time = `${h % 12 || 12}:${k.slice(14, 16)} ${h < 12 ? "AM" : "PM"}`;
  return lang === "ur" ? `${dayText(k.slice(0, 10), lang)}، ${ltr(time)}` : `${dayText(k.slice(0, 10), lang)}, ${time}`;
}
// Admin ke <input type="datetime-local"> ke liye
export const toInput = (iso: string | null) => (iso ? karachi(iso).slice(0, 16) : "");
export const fromInput = (v: string) => (v ? new Date(`${v}:00+05:00`).toISOString() : null);
