// Visitor ki zaban ki pasand browser ki cookie mein yaad rakhna.
// Sirf browser (client components) mein chalta hai.
import { langCookie, type Lang } from "@/lib/i18n";

const listeners = new Set<() => void>();

// Kya visitor pehle zaban chun chuka hai?
export function hasLangChoice() {
  return document.cookie.split("; ").some((c) => c.startsWith(`${langCookie}=`));
}

// Pasand 1 saal ke liye save karna
export function saveLang(lang: Lang) {
  document.cookie = `${langCookie}=${lang}; path=/; max-age=31536000; samesite=lax`;
  listeners.forEach((notify) => notify());
}

// React ko batana ke pasand badal gayi (LanguageBanner ke liye)
export function onLangChoice(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
