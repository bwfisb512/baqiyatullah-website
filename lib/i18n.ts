// Zabanon (languages) ki chhoti madadgar cheezein.
// Ye file browser (client) aur server dono mein chalti hai, is liye
// yahan koi lambi likhai (content) import nahi ki gayi.

export const languages = ["en", "ur"] as const;
export type Lang = (typeof languages)[number];

// Pehli dafa aane wale ko angrezi (English) dikhegi
export const defaultLang: Lang = "en";

// Visitor ki pasand is cookie mein 1 saal tak yaad rehti hai
export const langCookie = "lang";

export function isLang(value: string | undefined): value is Lang {
  return languages.some((l) => l === value);
}

// Urdu daen se baen (RTL), angrezi baen se daen (LTR)
export function dirOf(lang: Lang) {
  return lang === "ur" ? "rtl" : "ltr";
}

// Andar ke link ke aage zaban lagana: localize("ur", "/donate#form") = "/ur/donate#form"
export function localize(lang: Lang, path: string) {
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

// Usi safhe ka doosri zaban wala pata: "/en/donate" ko "/ur/donate"
export function switchLangPath(pathname: string, to: Lang) {
  const parts = pathname.split("/"); // ["", "en", "donate"]
  if (isLang(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join("/") || `/${to}`;
}

// Har safhe ke <head> mein doosri zaban ke safhe ka pata (Google ke liye)
export function alternatesFor(lang: Lang, path: string) {
  return {
    canonical: localize(lang, path),
    languages: { en: localize("en", path), ur: localize("ur", path), "x-default": localize(defaultLang, path) },
  };
}
