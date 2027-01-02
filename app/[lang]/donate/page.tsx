import type { Metadata } from "next";
import CopyButton from "@/components/CopyButton";
import DonationForm from "@/components/DonationForm";
import { GivingCard, Icon, PageHero, SectionTitle } from "@/components/ui";
import { loadContent } from "@/lib/content";
import { pageMeta } from "@/lib/content/seo";
import { localize } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/donate">): Promise<Metadata> {
  const { lang, t } = await loadContent(params);
  return pageMeta(lang, t, "donate", { title: t.donatePage.metaTitle, description: t.donatePage.hero.text });
}

export default async function DonatePage({ params }: PageProps<"/[lang]/donate">) {
  const { lang, t } = await loadContent(params);
  const { bank, donatePage, donationIntro, donationTypes, labels, site, wallets } = t;
  const { hero, channels, categories, form } = donatePage;
  const bankRows = [
    { label: channels.bankFields.title, value: bank.title, copy: false },
    { label: channels.bankFields.account, value: bank.account, copy: true },
    { label: channels.bankFields.iban, value: bank.iban, copy: true },
    { label: channels.bankFields.branch, value: bank.branch, copy: true },
  ];

  return (
    <>
      <PageHero
        title={hero.title}
        highlight={hero.highlight}
        badge={hero.badge}
        text={hero.text}
        image={hero.image}
        crumb={donatePage.metaTitle}
        homeLabel={t.nav[0].label}
        homeHref={localize(lang, "/")}
      />

      {/* Bank aur mobile wallets */}
      <section className="container-x py-20">
        <SectionTitle badge={channels.badge} title={channels.title} highlight={channels.highlight} text={channels.text} />
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Bank card: gehra teal */}
          <div className="on-dark pattern relative overflow-hidden rounded-2xl bg-brand-900 p-6 text-white shadow-xl sm:p-8 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-lg font-bold text-gold-300">{channels.bankLabel}</p>
              <p className="latin text-2xl font-bold">{bank.bankName}</p>
            </div>
            {/* Account numbers hamesha baen se daen (LTR), Urdu safhe par bhi */}
            <dl className="latin mt-6 grid gap-3">
              {bankRows.map((r, i) => (
                <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3" dir="ltr">
                  <dt className="text-sm text-white/75">{r.label}</dt>
                  {/* Jagah kam ho to copy button agli line mein chala jata hai */}
                  <dd className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 font-semibold">
                    <span className="break-all">{r.value}</span>
                    {r.copy && <CopyButton value={r.value} copyLabel={labels.copy} copiedLabel={labels.copied} dark />}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="grid content-start gap-6">
            {wallets.map((w, i) => (
              <div key={i} className="rounded-2xl border border-brand-200 bg-white p-6" dir="ltr">
                <p className="latin text-xl font-bold text-brand-800">{w.name}</p>
                <p className="latin mt-1 text-muted">{w.holder}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="latin text-2xl font-bold">{w.number}</span>
                  <CopyButton value={w.number} copyLabel={labels.copy} copiedLabel={labels.copied} />
                </div>
              </div>
            ))}
            <a
              href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(channels.whatsappMessage)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-btn bg-[#25D366] p-4 font-bold text-ink transition hover:brightness-95"
            >
              <Icon name="chat" className="h-5 w-5" /> {channels.whatsappButton}
            </a>
          </div>
        </div>
      </section>

      {/* Atiyat ki aqsam: tasveer wale cards (desktop par 5 ek qataar mein) */}
      <section className="bg-white py-20">
        <div className="container-x">
          <SectionTitle badge={categories.badge} title={categories.title} highlight={categories.highlight} text={donationIntro} />
          {/* Mobile par 2, tablet par 3, computer par 5 cards ek qataar mein.
              Aakhri qataar ke bache hue cards beech (center) mein aate hain. */}
          <ul className="flex flex-wrap justify-center gap-4">
            {donationTypes.map((d) => (
              <li key={d.value} className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-0.8rem)]">
                <GivingCard title={d.label} sub={d.sub} image={d.image} href="#form" cta={labels.donate} />
              </li>
            ))}
          </ul>
          <p className="mt-8 flex items-start gap-3 rounded-xl border border-gold-300 bg-gold-100 p-4">
            <Icon name="moon" className="mt-1 h-5 w-5 shrink-0 text-brand-800" />
            <span className="line-width">{categories.note}</span>
          </p>
        </div>
      </section>

      {/* Form */}
      <section id="form" className="container-x form-width scroll-mt-24 py-20">
        <SectionTitle badge={form.badge} title={form.title} highlight={form.highlight} text={form.text} />
        <DonationForm text={t.forms} types={donationTypes} />
      </section>
    </>
  );
}
