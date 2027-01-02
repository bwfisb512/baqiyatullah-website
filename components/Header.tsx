"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { BeatingHeart, HeartIcon, Icon } from "@/components/ui";
import type { Content } from "@/lib/content";
import { localize, type Lang } from "@/lib/i18n";

// Sab se upar wali safed patti: shuru mein logo, beech mein menu, aakhir mein "Donate" button.
// Mobile par menu button (☰) se khulta hai. Zaban ka button bhi yahin hai.
export default function Header({
  lang,
  nav,
  labels,
  name,
  subtitle,
  phone,
  logo,
}: {
  lang: Lang;
  nav: Content["nav"];
  labels: Content["labels"];
  name: string;
  subtitle: string;
  phone: string;
  logo: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isUrdu = lang === "ur";
  const link = (path: string) => localize(lang, path);
  const isActive = (href: string) => (href === "/" ? pathname === link("/") : pathname.startsWith(link(href)));
  const phoneHref = `tel:${phone.replace(/\s/g, "")}`;

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_2px_18px_-6px_rgba(11,79,92,0.25)]">
      <div className="container-x flex h-16 items-center justify-between gap-3 lg:h-20">
        <Link href={link("/")} className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <Image src={logo} alt={labels.logoAlt} width={52} height={52} loading="eager" className="h-10 w-10 shrink-0 rounded-full lg:h-12 lg:w-12" />
          {isUrdu ? (
            <span className="min-w-0 leading-tight">
              {/* Naam kabhi kat-ta nahi: jagah kam ho (chhota phone, 1024px) to do lines mein. Nastaliq ke liye khuli lines. */}
              <span className="block text-[0.8125rem] leading-[1.9] font-bold text-brand-900 min-[400px]:text-[0.9375rem] sm:text-lg sm:leading-[2.3] lg:text-sm lg:leading-[1.9] xl:text-lg xl:leading-[2.3]">{name}</span>
              <span className="font-latin hidden truncate text-xs text-muted sm:block lg:hidden xl:block">{subtitle}</span>
            </span>
          ) : (
            // Angrezi naam lamba hai: zaroorat ho to do lines mein. Bari screen (lg) par menu ke liye
            // jagah chahiye, is liye sirf logo; xl par naam wapas aata hai.
            <span className="min-w-0 leading-tight lg:hidden xl:block">
              <span className="block text-[0.8125rem] font-bold text-brand-900 sm:text-lg xl:text-base">{name}</span>
              <span className="font-latin hidden text-xs text-muted md:block lg:hidden">{subtitle}</span>
            </span>
          )}
        </Link>

        <nav aria-label="main" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={link(item.href)}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`relative rounded-md px-2.5 py-1.5 text-[0.9375rem] font-semibold whitespace-nowrap transition hover:text-brand-700 ${
                isActive(item.href)
                  ? "text-brand-700 after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-brand-700"
                  : "text-brand-900"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a href={phoneHref} aria-label={labels.phone} className="hidden h-10 w-10 place-items-center rounded-full text-brand-700 hover:bg-brand-50 xl:grid">
            <Icon name="phone" className="h-5 w-5" />
          </a>
          {/* Zaban ka button: mobile par menu ke andar hai (jagah kam hai) */}
          <LanguageSwitcher
            lang={lang}
            label={labels.switchTo}
            hint={labels.switchToHint}
            className="hidden h-10 rounded-full border border-brand-200 px-3 text-sm text-brand-800 transition hover:border-brand-700 hover:bg-brand-50 sm:inline-flex"
          />
          <Link
            href={link("/donate")}
            aria-label={labels.donate}
            className="donate-link inline-flex h-10 items-center gap-1.5 rounded-btn bg-crimson-600 px-3 text-sm font-bold text-white sm:gap-2 sm:text-base shadow-[0_6px_16px_-8px_rgba(194,24,91,0.8)] transition hover:bg-crimson-700 sm:px-5"
          >
            <BeatingHeart />
            {/* Bohat chhote phone (360px se kam) par sirf dil */}
            <span className="hidden whitespace-nowrap min-[360px]:inline">{labels.donate}</span>
          </Link>
          <button
            type="button"
            aria-label={labels.menu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
            className="grid h-10 w-10 place-items-center rounded-btn border border-brand-200 text-brand-900 lg:hidden"
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="mobile" className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-brand-100 bg-white lg:hidden">
          <div className="container-x grid py-2">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={link(item.href)}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`border-b border-brand-100 py-3 text-lg last:border-0 ${isActive(item.href) ? "font-bold text-brand-700" : "text-brand-900"}`}
              >
                {item.label}
              </Link>
            ))}
            <div className="my-3 grid grid-cols-2 gap-3">
              <LanguageSwitcher
                lang={lang}
                label={labels.switchTo}
                hint={labels.switchToHint}
                onSwitch={() => setOpen(false)}
                className="col-span-2 inline-flex rounded-btn border-2 border-brand-200 py-2.5 text-brand-800"
              />
              <Link href={link("/donate")} onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-2 rounded-btn bg-crimson-600 py-3 font-bold text-white">
                <HeartIcon /> {labels.donate}
              </Link>
              <a href={phoneHref} className="inline-flex items-center justify-center gap-2 rounded-btn border-2 border-brand-700 py-3 font-bold text-brand-800">
                <Icon name="phone" className="h-5 w-5" /> {labels.phone}
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
