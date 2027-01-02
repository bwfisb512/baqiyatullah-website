"use client";

import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui";
import { switchLangPath, type Lang } from "@/lib/i18n";
import { saveLang } from "@/lib/lang-cookie";

// Zaban badalne ka button: angrezi safhe par "اردو", Urdu safhe par "English".
// Visitor usi safhe ki doosri zaban par jata hai (/en/donate <-> /ur/donate)
// aur uski pasand cookie mein yaad reh jati hai.
// className: shakal aur "inline-flex" (ya "hidden sm:inline-flex") bahar se di jati hai.
export default function LanguageSwitcher({
  lang,
  label,
  hint,
  className = "",
  onSwitch,
}: {
  lang: Lang;
  label: string;
  hint: string;
  className?: string;
  onSwitch?: () => void;
}) {
  const pathname = usePathname();
  const other: Lang = lang === "en" ? "ur" : "en";

  return (
    // Saada <a> (Link nahi): poora safha nayi zaban aur nayi samt (RTL / LTR) ke saath khulta hai
    <a
      href={switchLangPath(pathname, other)}
      hrefLang={other}
      title={hint}
      onClick={() => {
        saveLang(other);
        onSwitch?.();
      }}
      className={`items-center justify-center gap-1.5 font-bold ${className}`}
    >
      <Icon name="globe" className="h-4 w-4 shrink-0" />
      <span lang={other} className={other === "ur" ? "font-urdu text-[0.9375rem]" : "font-latin"}>
        {label}
      </span>
    </a>
  );
}
