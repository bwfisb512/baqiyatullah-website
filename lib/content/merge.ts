// Database ka (publish kiya hua) mawad en.ts / ur.ts ke asal text ke upar rakhna.
// Data har dafa dobara check hota hai (cleanSection): database mein kuch ghalat ho
// to us khane ka asal text chalta hai, website kabhi tootti nahi.
import type { Lang } from "@/lib/i18n";
import type { ThemeId } from "@/lib/themes";
import { cleanSection, defaultsFor, setPath, type Both, type Item, type ItemValue, type SectionData, type Value } from "./editable";
import { en } from "./en";
import { fieldsOf, sections, type Field, type ItemField, type Section } from "./schema";
import { ur, type Content } from "./ur";

export type Appearance = { logo: string; theme: ThemeId };
type Full = Content & { appearance: Appearance };

const appearance: Appearance = { logo: "/images/logo.png", theme: "teal" };
const base: Record<Lang, Full> = { en: { ...en, appearance }, ur: { ...ur, appearance } };

const defaults = new Map(sections.map((s) => [s.id, defaultsFor(s, base.en, base.ur)]));
export const sectionDefaults = (s: Section): SectionData => defaults.get(s.id)!;

const pick = (f: Field | ItemField, v: ItemValue, lang: Lang) => (f.kind === "text" ? (v as Both)[lang] : v);

function apply(target: Full, f: Field, value: Value, errors: Record<string, string>, lang: Lang) {
  if (f.kind === "list") {
    const items = (value as Item[]).filter((i) => !i._hidden);
    if (items.length < f.min) return; // khali fehrist: asal wali rehne dein
    setPath(
      target,
      f.path,
      items.map((i) => {
        if (f.fields[0].path === "") return pick(f.fields[0], i.values[""], lang);
        const out: Record<string, unknown> = f.idKey ? { [f.idKey]: i._id } : {};
        for (const x of f.fields) out[x.path] = pick(x, i.values[x.path], lang);
        return out;
      }),
    );
    return;
  }
  // Is khane mein ghalti hai (jaise zaroori text khali): asal text rehne dein
  if (errors[f.path] || errors[`${f.path}.${lang}`]) {
    if (f.kind !== "text" || !f.within) return;
  }
  const v = pick(f, value as ItemValue, lang);
  if (f.kind === "text" && f.auto && !v) return; // "khud ba khud" wale neeche bharte hain
  setPath(target, f.path, v);
}

export function buildContent(lang: Lang, rows: Record<string, unknown>): Full {
  const out = structuredClone(base[lang]);
  const custom = new Set<string>();
  for (const s of sections) {
    if (!(s.id in rows)) continue;
    const { data, errors } = cleanSection(s, rows[s.id], sectionDefaults(s));
    for (const f of fieldsOf(s)) {
      apply(out, f, data[f.path], errors, lang);
      if (f.kind === "text" && f.auto && (data[f.path] as Both)[lang]) custom.add(f.path);
    }
  }
  // Jo jumle doosri cheezon se bante hain (jaise copyright = naam + shehar)
  const comma = lang === "ur" ? "، " : ", ";
  const auto: Record<string, string> = {
    "footer.copyright": `© ${out.site.name}${comma}${out.site.city}`,
    "aboutPage.hero.text": out.site.tagline,
    "homePage.sponsorship.cards.0.text": out.futurePlans.map((p) => p.title).join(comma),
  };
  for (const [path, value] of Object.entries(auto)) if (!custom.has(path)) setPath(out, path, value);
  return out;
}
