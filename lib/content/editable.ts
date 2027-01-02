// Database mein mawad is shakal mein rehta hai: { "homePage.hero.text": { en, ur }, "faqs": [ ... ] }
// Yahan: asal text se ye shakal banana, aur aane wale data ko saaf + check karna.
// Browser aur server dono mein chalta hai (server par check hamesha dobara hota hai).
import { fieldsOf, iconChoices, type Field, type Format, type ItemField, type ListField, type Section } from "./schema";
import { momentText } from "@/lib/admission-settings";
import { themeIds } from "@/lib/themes";
import { linkOk } from "@/lib/ticker";

export type Both = { en: string; ur: string };
export type ItemValue = string | Both | string[];
export type Item = { _id: string; _hidden?: boolean; values: Record<string, ItemValue> };
export type Value = ItemValue | Item[];
export type SectionData = Record<string, Value>;
export type Errors = Record<string, string>; // "path" ya "path.0.field.en" => paigham

// "a.b.0.c" se value nikalna / rakhna
export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], obj);
}
export function setPath(obj: unknown, path: string, value: unknown) {
  const keys = path.split(".");
  const last = keys.pop()!;
  const parent = keys.length ? getPath(obj, keys.join(".")) : obj;
  (parent as Record<string, unknown>)[last] = value;
}

// Gallery ke purane chhote naam ("tour1") ko poora pata banana
export const imageSrc = (name: string) => (name.includes("/") ? name : `/images/${name}.jpg`);

// ---------- asal text (en.ts + ur.ts) => editor ki shakal ----------
function readField(f: Field | ItemField, en: unknown, ur: unknown): Value {
  const at = (root: unknown) => (f.path === "" ? root : getPath(root, f.path));
  switch (f.kind) {
    case "text":
      return f.auto ? { en: "", ur: "" } : { en: String(at(en) ?? ""), ur: String(at(ur) ?? "") };
    case "images":
      return (at(en) as string[]).map(imageSrc);
    case "list": {
      const urItems = at(ur) as unknown[];
      return (at(en) as unknown[]).map((item, i) => ({
        _id: f.idKey ? String((item as Record<string, string>)[f.idKey]) : `d${i}`,
        values: Object.fromEntries(f.fields.map((x) => [x.path, readField(x, item, urItems[i]) as ItemValue])),
      }));
    }
    default:
      return String(at(en) ?? "");
  }
}
export function defaultsFor(section: Section, en: unknown, ur: unknown): SectionData {
  return Object.fromEntries(fieldsOf(section).map((f) => [f.path, readField(f, en, ur)]));
}

export function emptyItem(f: ListField): Item {
  const blank = (x: ItemField): ItemValue => (x.kind === "text" ? { en: "", ur: "" } : x.kind === "images" ? [] : x.kind === "icon" ? iconChoices[0].name : "");
  return { _id: `n${Math.random().toString(36).slice(2, 10)}`, values: Object.fromEntries(f.fields.map((x) => [x.path, blank(x)])) };
}

// ---------- check ----------
const formats: Record<Format, [{ test: (v: string) => boolean }, string]> = {
  plain: [/^.{1,200}$/u, "Please keep this under 200 letters."],
  phone: [/^\+?[0-9][0-9 -]{6,18}$/, "Use digits and spaces only, for example 0300 1234567."],
  whatsapp: [/^[1-9]\d{9,14}$/, "Use digits only, starting with the country code, for example 923001234567."],
  email: [/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/, "This email does not look right."],
  url: [/^https:\/\/[^\s<>"'\\@]+$/, "The link must start with https://"],
  // Sirf Google Maps: maps.app.goo.gl, goo.gl/maps, google.com(.pk)/maps, maps.google.com. ".." mana hai (google ke doosre safhon par na jaye)
  mapUrl: [
    /^(?!.*(?:\.|%2e){2})https:\/\/(?:maps\.app\.goo\.gl\/|goo\.gl\/maps\/|(?:www\.)?google\.(?:com|[a-z]{2}|com?\.[a-z]{2})\/maps[/?]|maps\.google\.(?:com|[a-z]{2}|com?\.[a-z]{2})\/)[^\s<>"'\\]+$/i,
    "Use a Google Maps link, for example https://maps.app.goo.gl/...",
  ],
  digits: [/^\d[\d-]{2,23}$/, "Use digits only."],
  iban: [/^PK\d{2}[A-Z]{4}\d{16}$/, "A Pakistani IBAN has 24 characters, for example PK00ABCD0000000000000000."],
  link: [{ test: linkOk }, "Use a page of this website, for example /donate, or a link that starts with https://"],
  arabic: [/^.{1,1000}$/u, "Please keep this under 1000 letters."],
};

// IBAN mein do hindse sirf jaanch ke liye hote hain: ek hindsa ghalat ho to pakra jata hai
function ibanOk(iban: string) {
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const d of digits) rest = (rest * 10 + Number(d)) % 97;
  return rest === 1;
}

const mediaBase = process.env.NEXT_PUBLIC_SUPABASE_URL ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/site-media/` : null;
// Tasveer sirf hamari apni ho sakti hai: public/images ya Supabase ka "site-media"
export function imageOk(src: string) {
  if (/^\/images\/[A-Za-z0-9_-]+\.(jpe?g|png|webp)$/.test(src)) return true;
  return !!mediaBase && src.startsWith(mediaBase) && /^[a-z0-9-]{1,80}\.(jpg|png|webp)$/.test(src.slice(mediaBase.length));
}

// Na dikhne wale control huroof hatana (naya paragraph sirf lambe khano mein)
function tidy(v: unknown, long: boolean) {
  const s = (typeof v === "string" ? v : "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, "");
  return (long ? s : s.replace(/\n+/g, " ")).trim();
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function cleanField(f: Field | ItemField, raw: unknown, key: string, errors: Errors, defaults: Value | undefined): Value {
  switch (f.kind) {
    case "text": {
      const src = isObject(raw) ? raw : {};
      const out: Both = { en: tidy(src.en, !!f.long), ur: tidy(src.ur, !!f.long) };
      const max = f.max ?? (f.long ? 5000 : 300);
      for (const l of ["en", "ur"] as const) {
        if (!out[l] && !f.optional && !f.auto) errors[`${key}.${l}`] = "Please fill this in.";
        if (out[l].length > max) errors[`${key}.${l}`] = `Too long: the limit is ${max} letters.`;
      }
      return out;
    }
    case "shared": {
      let v = tidy(raw, false);
      if (f.format === "iban") v = v.replace(/\s/g, "").toUpperCase();
      if (f.format === "link") v = v.replace(/^\/(en|ur)(?=\/|#|$)/, "").replace(/^(?=#|$)/, v.startsWith("/") ? "/" : ""); // "/en/donate" ko "/donate"
      if (!v) {
        if (!f.optional) errors[key] = "Please fill this in.";
      } else if (!formats[f.format][0].test(v)) errors[key] = formats[f.format][1];
      else if (f.format === "iban" && !ibanOk(v)) errors[key] = "This IBAN has a typing mistake. Please check every digit.";
      return v;
    }
    case "image": {
      const v = typeof raw === "string" ? raw : "";
      if (!imageOk(v)) errors[key] = "Please choose a photo.";
      return imageOk(v) ? v : "";
    }
    case "images": {
      const v = [...new Set((Array.isArray(raw) ? raw : []).filter((x): x is string => typeof x === "string" && imageOk(x)))];
      if (v.length < f.min || v.length > f.max) {
        errors[key] = f.min === f.max ? `This place needs exactly ${f.min} different photos.` : `Please choose ${f.min} to ${f.max} photos.`;
      }
      return v.slice(0, 200);
    }
    case "icon":
      return iconChoices.some((i) => i.name === raw) ? (raw as string) : iconChoices[0].name;
    case "choice":
      return f.options.some((o) => o.value === raw) ? (raw as string) : typeof defaults === "string" ? defaults : f.options[0].value;
    case "moment": {
      const v = typeof raw === "string" ? raw : "";
      const ok = !v || (/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d{1,3})?)?Z$/.test(v) && !Number.isNaN(Date.parse(v)));
      if (!ok) errors[key] = "This date does not look right.";
      return ok ? v : "";
    }
    case "theme":
      return themeIds.some((t) => t === raw) ? (raw as string) : themeIds[0];
    case "list": {
      const known = f.locked ? new Set((defaults as Item[] | undefined)?.map((d) => d._id)) : null;
      const seen = new Set<string>();
      const items: Item[] = [];
      for (const r of (Array.isArray(raw) ? raw : []).slice(0, 200)) {
        if (!isObject(r) || !isObject(r.values)) continue;
        const id = typeof r._id === "string" ? r._id : "";
        // locked: sirf wahi cheezein jo code mein hain. Baqi mein id saada huroof.
        if (seen.has(id) || !(known ? known.has(id) : /^[a-z0-9-]{1,60}$/.test(id))) continue;
        seen.add(id);
        const n = items.length;
        const values: Item["values"] = {};
        for (const x of f.fields) values[x.path] = cleanField(x, r.values[x.path], `${key}.${n}.${x.path}`, errors, undefined) as ItemValue;
        for (const x of f.fields) {
          if (x.kind !== "moment" || !x.after) continue;
          const [from, to] = [values[x.after] as string, values[x.path] as string];
          if (from && to && Date.parse(to) <= Date.parse(from)) errors[`${key}.${n}.${x.path}`] = "This must be later than the start date.";
        }
        items.push({ _id: id, ...(r._hidden === true ? { _hidden: true } : {}), values });
      }
      // Code mein nayi qisam aayi ho to aakhir mein khud shamil ho jaye
      if (known) for (const d of defaults as Item[]) if (!seen.has(d._id)) items.push(d);
      const shown = items.filter((i) => !i._hidden).length;
      if (shown < f.min) errors[key] = `Please keep at least ${f.min} visible ${f.item}.`;
      if (items.length > f.max) errors[key] = `The limit is ${f.max}.`;
      return items;
    }
  }
}

// Aaya hua data saaf karna. Sirf wahi khane rakhe jate hain jo schema mein hain.
// Ghayab khana = asal (default) text. errors khali = publish ho sakta hai.
export function cleanSection(section: Section, raw: unknown, defaults: SectionData): { data: SectionData; errors: Errors } {
  const src = isObject(raw) ? raw : {};
  const errors: Errors = {};
  const data: SectionData = {};
  const fields = fieldsOf(section);
  for (const f of fields) data[f.path] = f.path in src ? cleanField(f, src[f.path], f.path, errors, defaults[f.path]) : defaults[f.path];
  // Rangeen lafz unwan ke andar hone chahiye, warna rang nahi dikhta
  for (const f of fields) {
    if (f.kind !== "text" || !f.within) continue;
    const word = data[f.path] as Both;
    const title = data[f.within] as Both | undefined;
    for (const l of ["en", "ur"] as const) {
      if (title && word[l] && !title[l].includes(word[l])) errors[`${f.path}.${l}`] = "These words are not in the heading. Copy them exactly, or leave this empty.";
    }
  }
  return { data, errors };
}

// ---------- kya badla (publish se pehle dikhane ke liye) ----------
export type Change = { label: string; before: string; after: string };
const show = (v: Value | undefined): string => {
  if (v === undefined || v === "") return "(empty)";
  if (typeof v === "string") return v.startsWith("https://") && v.includes("/site-media/") ? "uploaded photo" : v;
  if (!Array.isArray(v)) return v.en || v.ur || "(empty)";
  return `${v.length}`;
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function changesBetween(section: Section, before: SectionData, after: SectionData): Change[] {
  const out: Change[] = [];
  const add = (label: string, f: Field | ItemField, a: Value | undefined, b: Value | undefined) => {
    if (same(a, b)) return;
    const plain = (v: Value | undefined) =>
      f.kind === "choice" ? (f.options.find((o) => o.value === v)?.label ?? show(v)) : f.kind === "moment" && v ? `${momentText(v as string, "en")} (Pakistan time)` : show(v);
    if (f.kind === "text") {
      const [x, y] = [a as Both | undefined, b as Both | undefined];
      if (x?.en !== y?.en) out.push({ label: `${label} (English)`, before: x?.en || "(empty)", after: y?.en || "(empty)" });
      if (x?.ur !== y?.ur) out.push({ label: `${label} (Urdu)`, before: x?.ur || "(empty)", after: y?.ur || "(empty)" });
    } else if (f.kind === "images") out.push({ label, before: `${show(a)} photos`, after: `${show(b)} photos${(a as string[] | undefined)?.length === (b as string[] | undefined)?.length ? " (changed)" : ""}` });
    else out.push({ label, before: plain(a), after: plain(b) });
  };
  for (const g of section.groups) {
    for (const f of g.fields) {
      const name = `${g.title}: ${f.label}`;
      if (f.kind !== "list") {
        add(name, f, before[f.path], after[f.path]);
        continue;
      }
      const [a, b] = [before[f.path] as Item[], after[f.path] as Item[]];
      const title = (i: Item) => show(i.values[f.fields[0].path]).slice(0, 80);
      for (const i of b) {
        const old = a.find((x) => x._id === i._id);
        if (!old) {
          out.push({ label: `${name}: added`, before: "(new)", after: title(i) });
          continue;
        }
        if (!!old._hidden !== !!i._hidden) out.push({ label: `${name}: ${title(i)}`, before: old._hidden ? "hidden" : "visible", after: i._hidden ? "hidden" : "visible" });
        for (const x of f.fields) add(`${name}: ${title(old)}${x.path ? `, ${x.label}` : ""}`, x, old.values[x.path], i.values[x.path]);
      }
      for (const i of a) if (!b.some((x) => x._id === i._id)) out.push({ label: `${name}: deleted`, before: title(i), after: "(deleted)" });
      const order = (l: Item[], o: Item[]) => l.filter((i) => o.some((x) => x._id === i._id)).map((i) => i._id);
      if (!same(order(a, b), order(b, a))) out.push({ label: name, before: "old order", after: "new order" });
    }
  }
  return out;
}
