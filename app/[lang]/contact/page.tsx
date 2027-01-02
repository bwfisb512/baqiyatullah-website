import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { Icon, Ltr, PageHero, SectionTitle, type IconName } from "@/components/ui";
import { loadContent } from "@/lib/content";
import { pageMeta } from "@/lib/content/seo";
import { localize } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang, t } = await loadContent(params);
  return pageMeta(lang, t, "contact", { title: t.contactPage.metaTitle, description: t.contactPage.hero.text });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang, t } = await loadContent(params);
  const { contactPage, faqs, site } = t;
  const { hero, cards, form } = contactPage;
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`;
  // ltr = phone / email: Urdu safhe par bhi baen se daen
  const contactCards: { title: string; value: string; icon: IconName; href?: string; ltr?: boolean }[] = [
    { title: cards.address, value: site.address, icon: "pin" },
    { title: cards.phone, value: site.phones.join(" / "), icon: "phone", href: `tel:${site.phones[0].replace(/\s/g, "")}`, ltr: true },
    { title: cards.email, value: site.email, icon: "mail", href: `mailto:${site.email}`, ltr: true },
    { title: cards.facebook, value: site.facebookName, icon: "facebook", href: site.facebookUrl },
  ];

  return (
    <>
      <PageHero
        title={hero.title}
        highlight={hero.highlight}
        badge={hero.badge}
        text={hero.text}
        image={hero.image}
        crumb={contactPage.metaTitle}
        homeLabel={t.nav[0].label}
        homeHref={localize(lang, "/")}
      />

      <section className="container-x grid gap-10 py-20 lg:grid-cols-5">
        <div className="grid content-start gap-4 lg:col-span-2">
          {contactCards.map((c) => (
            <div key={c.icon} className="flex items-start gap-4 rounded-2xl border border-brand-200 bg-white p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-brand-700 text-brand-700">
                <Icon name={c.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-brand-800">{c.title}</p>
                {c.href ? (
                  <a
                    href={c.href}
                    {...(c.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="mt-1 block text-lg break-words hover:text-brand-700"
                  >
                    {c.ltr ? <Ltr>{c.value}</Ltr> : c.value}
                  </a>
                ) : (
                  <p className="mt-1 text-lg">{c.value}</p>
                )}
              </div>
            </div>
          ))}
          <a
            href={`https://wa.me/${site.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-btn bg-[#25D366] p-4 font-bold text-ink transition hover:brightness-95"
          >
            <Icon name="chat" className="h-5 w-5" /> {contactPage.whatsappButton}
          </a>
        </div>
        <div className="lg:col-span-3">
          <SectionTitle badge={form.badge} title={form.title} highlight={form.highlight} />
          <ContactForm text={t.forms} />
        </div>
      </section>

      <section className="container-x">
        <div className="overflow-hidden rounded-2xl border border-brand-200 shadow-sm">
          <iframe title={contactPage.mapTitle} src={mapSrc} className="h-96 2xl:h-[30rem] w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
        <div className="mt-5 text-center">
          <a
            href={site.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-btn bg-brand-700 px-6 py-3 font-bold text-white transition hover:bg-brand-800"
          >
            <Icon name="pin" className="h-5 w-5" /> {contactPage.directionsButton}
          </a>
        </div>
      </section>

      <section className="container-x form-width py-20">
        <SectionTitle badge={contactPage.faqs.badge} title={contactPage.faqs.title} highlight={contactPage.faqs.highlight} center />
        <div className="grid gap-3">
          {faqs.map((f, i) => (
            <details key={i} className="group rounded-2xl border border-brand-200 bg-white p-5 open:border-brand-700">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">
                {f.q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition group-open:rotate-45">
                  <Icon name="plus" className="h-4 w-4" />
                </span>
              </summary>
              <p className="line-width mt-3 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
