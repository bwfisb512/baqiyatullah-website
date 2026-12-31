import Image from "next/image";
import Link from "next/link";
import { HeartDoodle, HeartIcon, Highlight, Icon, Ltr } from "@/components/ui";
import type { Content } from "@/lib/content";
import { localize, type Lang } from "@/lib/i18n";

export default function Footer({ lang, t, logo }: { lang: Lang; t: Content; logo: string }) {
  const { site, footer, labels, nav, bank, wallets } = t;
  const link = (path: string) => localize(lang, path);

  return (
    <footer className="on-dark mt-20 text-white/85">
      {/* Upar wali CTA patti: aadhi upar (page ke rang par) aur aadhi neeche (gehre footer par) */}
      <div className="relative">
        <div className="absolute inset-x-0 top-1/2 bottom-0 bg-brand-900" aria-hidden />
        <div className="container-x relative">
          <div className="pattern relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-brand-700 px-6 py-9 shadow-xl md:flex-row md:px-12">
            <HeartDoodle className="absolute -end-4 -bottom-8 hidden w-32 text-brand-500 md:block" />
            <h2 className="font-display relative text-center text-2xl text-white md:text-start md:text-3xl">
              <Highlight text={footer.ctaTitle} word={footer.ctaHighlight} className="text-gold-300" />
            </h2>
            <Link
              href={link(footer.ctaHref)}
              className="donate-link relative inline-flex shrink-0 items-center gap-2 rounded-btn bg-crimson-600 px-7 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-crimson-700"
            >
              <HeartIcon /> {footer.ctaButton}
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-brand-900">
        {/* Bari screen par 4 columns: "Pages" wala patla, baqi chaude (IBAN poora ek line mein aaye) */}
        <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_1.2fr_1.3fr]">
          {/* Taaruf */}
          <div>
            <div className="flex items-center gap-3">
              <Image src={logo} alt={labels.logoAlt} width={60} height={60} className="rounded-full bg-white p-0.5" />
              <div>
                <p className="text-lg font-bold text-white">{site.name}</p>
                <p className="font-latin text-xs text-white/70">{site.subtitle}</p>
              </div>
            </div>
            <p className="mt-4 text-sm">{site.aboutShort}</p>
            <p className="mt-2 text-sm">
              {labels.registrationNo}: <Ltr>{site.registration}</Ltr>
            </p>
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-btn border-2 border-white/60 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <Icon name="chat" className="h-4 w-4" /> {labels.whatsappContact}
            </a>
          </div>

          {/* Safhat */}
          <div>
            <h3 className="mb-3 font-bold text-gold-300">{footer.linksTitle}</h3>
            <ul className="grid gap-1.5 text-sm">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={link(n.href)} className="hover:text-gold-300">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={link("/donate")} className="hover:text-gold-300">
                  {labels.donate}
                </Link>
              </li>
            </ul>
          </div>

          {/* Rabta */}
          <div>
            <h3 className="mb-3 font-bold text-gold-300">{footer.contactTitle}</h3>
            <ul className="grid gap-2.5 text-sm">
              <li className="flex gap-2">
                <Icon name="pin" className="mt-1 h-4 w-4 shrink-0 text-brand-500" />
                {site.address}
              </li>
              {site.phones.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Icon name="phone" className="h-4 w-4 shrink-0 text-brand-500" />
                  <a className="hover:text-gold-300" href={`tel:${p.replace(/\s/g, "")}`}>
                    <Ltr>{p}</Ltr>
                  </a>
                </li>
              ))}
              <li className="flex items-center gap-2">
                <Icon name="mail" className="h-4 w-4 shrink-0 text-brand-500" />
                <a className="break-all hover:text-gold-300" href={`mailto:${site.email}`}>
                  <Ltr>{site.email}</Ltr>
                </a>
              </li>
              <li className="flex gap-2">
                <Icon name="facebook" className="mt-1 h-4 w-4 shrink-0 text-brand-500" />
                <a className="hover:text-gold-300" href={site.facebookUrl} target="_blank" rel="noreferrer">
                  {footer.facebookLabel}: {site.facebookName}
                </a>
              </li>
            </ul>
          </div>

          {/* Bank: numbers hamesha baen se daen (LTR) */}
          <div>
            <h3 className="mb-3 font-bold text-gold-300">{footer.bankTitle}</h3>
            <div dir="ltr" className="latin grid gap-1 rounded-xl border border-white/15 bg-white/5 p-4 text-start text-sm">
              <p className="font-semibold text-white">{bank.bankName}</p>
              <p>A/C: {bank.account}</p>
              <p className="break-all">IBAN: {bank.iban}</p>
              {wallets.map((w, i) => (
                <p key={i}>
                  {w.name}: {w.number}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-brand-950">
          <div className="container-x flex flex-wrap justify-between gap-2 py-4 text-xs text-white/70">
            <p>{footer.copyright}</p>
            <p className="font-latin">{site.motto}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
