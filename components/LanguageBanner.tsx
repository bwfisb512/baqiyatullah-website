"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Icon } from "@/components/ui";
import type { Content } from "@/lib/content";
import { switchLangPath } from "@/lib/i18n";
import { hasLangChoice, onLangChoice, saveLang } from "@/lib/lang-cookie";

// Pehli dafa aane wale ko angrezi safhe ke neeche chhoti patti:
// "Kya aap ye website Urdu mein dekhna chahte hain?" (khud se Urdu par nahi bhejti)
// Koi bhi button dabane ke baad cookie ban jati hai aur patti dobara nahi dikhti.
export default function LanguageBanner({ text }: { text: Content["banner"] }) {
  const pathname = usePathname();
  // Server par patti chhupi rehti hai; browser mein cookie dekh kar faisla hota hai
  const chosen = useSyncExternalStore(onLangChoice, hasLangChoice, () => true);
  if (chosen) return null;

  return (
    <div role="region" aria-label={text.question} className="lang-banner fixed inset-x-0 bottom-0 z-[70] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 sm:pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <div className="relative mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl bg-white p-4 pe-12 shadow-[0_18px_40px_-12px_rgba(11,79,92,0.45)] ring-1 ring-brand-200 sm:flex-row sm:items-center">
        <div className="flex-1">
          <p className="font-semibold text-ink">{text.question}</p>
          <p className="leading-loose text-muted">
            <span lang="ur" dir="rtl" className="font-urdu">
              {text.questionUrdu}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={switchLangPath(pathname, "ur")}
            hrefLang="ur"
            onClick={() => saveLang("ur")}
            className="inline-flex items-center rounded-btn bg-brand-700 px-4 py-1.5 font-bold text-white transition hover:bg-brand-800"
          >
            <span lang="ur" className="font-urdu">
              {text.urduButton}
            </span>
          </a>
          <button
            type="button"
            onClick={() => saveLang("en")}
            className="rounded-btn border-2 border-brand-700 px-4 py-1.5 text-sm font-bold text-brand-800 transition hover:bg-brand-50"
          >
            {text.englishButton}
          </button>
        </div>
        <button
          type="button"
          aria-label={text.close}
          onClick={() => saveLang("en")}
          className="absolute end-2 top-2 grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-brand-50 hover:text-ink"
        >
          <Icon name="close" className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
