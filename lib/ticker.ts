// Highlights patti ke usool: website, admin ka preview aur data ki jaanch teeno yahan se.
import { dayText, toInput, type AdmissionState } from "@/lib/admission-settings";
import { localize, type Lang } from "@/lib/i18n";

export const tickerLimits = { text: 200, captions: 30 };
// pixel fi second: likhai lambi ho ya chhoti, raftaar wahi
export const tickerSpeeds: Record<string, number> = { slow: 40, normal: 70, fast: 110 };

export type Caption = { text: string; link: string; start: string; end: string };
export type Ticker = {
  enabled: string;
  place: string;
  speed: string;
  label: string;
  pause: string;
  play: string;
  captions: Caption[];
  admission: { enabled: string; both: string; startOnly: string; endOnly: string; noDates: string };
};
export type Shown = { text: string; href?: string; external?: boolean };

export const sitePages = ["/", "/about", "/hostel", "/activities", "/gallery", "/admission", "/donate", "/contact"];
// Sirf isi website ke safhe ya https. javascript:, http: aur //doosri-site mana hain.
export function linkOk(v: string) {
  return sitePages.includes(v.replace(/#[a-z0-9-]{1,40}$/i, "")) || /^https:\/\/[^\s<>"'\\@/?#]+\.[^\s<>"'\\@]+$/.test(v);
}

// Is waqt kaun si captions dikhni chahiye. now = visitor ki ghari. admission null = abhi pata nahi.
export function activeCaptions(t: Ticker, lang: Lang, now: number, admission: AdmissionState | null): Shown[] {
  const out: Shown[] = [];
  const a = t.admission;
  if (a.enabled === "on" && admission?.open && !(admission.closesAt && Date.parse(admission.closesAt) <= now)) {
    const day = (iso: string | null) => (iso ? dayText(toInput(iso).slice(0, 10), lang) : "");
    const [start, end] = [day(admission.startedAt), day(admission.closesAt)];
    const text = start && end ? a.both : start ? a.startOnly : end ? a.endOnly : a.noDates;
    out.push({ text: text.replaceAll("[start]", start).replaceAll("[end]", end), href: localize(lang, "/admission") });
  }
  for (const c of t.captions) {
    const text = c.text.trim();
    if (!text || (c.start && Date.parse(c.start) > now) || (c.end && Date.parse(c.end) <= now)) continue;
    const external = c.link.startsWith("https://");
    out.push({ text, ...(c.link && linkOk(c.link) ? { href: external ? c.link : localize(lang, c.link), external } : {}) });
  }
  return out;
}
