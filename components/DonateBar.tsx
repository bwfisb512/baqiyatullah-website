"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore, type RefObject } from "react";
import { BeatingHeart } from "@/components/ui";
import { localize, type Lang } from "@/lib/i18n";
import { hasLangChoice, onLangChoice } from "@/lib/lang-cookie";

// Mobile par neeche chipki hui patli "Donate" patti. Chhupne ke usool globals.css (.donate-bar) mein hain.
// Donate aur admission ke safhe par nahi aati. /admin ka layout alag hai, wahan bhi nahi.
export default function DonateBar({ lang, text, button }: { lang: Lang; text: string; button: string }) {
  const pathname = usePathname();
  // Angrezi safhon par zaban ka sawal (LanguageBanner) isi jagah aata hai: jawab milne tak patti chhupi rahe
  const chosen = useSyncExternalStore(onLangChoice, hasLangChoice, () => false);
  if (["/donate", "/admission"].some((p) => pathname.startsWith(localize(lang, p)))) return null;

  return (
    <div data-hidden={lang === "en" && !chosen} className="donate-bar border-t border-brand-200 bg-white shadow-[0_-6px_18px_-8px_rgba(11,79,92,0.3)] md:hidden">
      <div className="container-x flex h-15 items-center justify-between gap-3">
        <p className="line-clamp-2 min-w-0 text-sm leading-tight font-semibold text-brand-900 rtl:py-1 rtl:text-[0.8125rem] rtl:leading-[1.9]">{text}</p>
        <Link href={localize(lang, "/donate")} className="donate-link inline-flex h-11 shrink-0 items-center gap-2 rounded-btn bg-crimson-600 px-5 font-bold text-white transition hover:bg-crimson-700">
          <BeatingHeart /> {button}
        </Link>
      </div>
    </div>
  );
}

// Form ke khane ya "Send" button patti ke neeche na aayen: form screen ke qareeb ho to patti chhup jati hai
export function useHideDonateBar(form: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!form.current) return;
    const root = document.documentElement;
    const watch = new IntersectionObserver(([e]) => root.toggleAttribute("data-form-in-view", e.isIntersecting), { rootMargin: "300px 0px" });
    watch.observe(form.current);
    return () => {
      watch.disconnect();
      root.removeAttribute("data-form-in-view");
    };
  }, [form]);
}
