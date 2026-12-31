import type { Metadata } from "next";
import AdmissionForm from "@/components/AdmissionForm";
import CopyButton from "@/components/CopyButton";
import { paperFormUrl } from "@/lib/admission";
import { CheckList, Icon, PageHero, Photo, SectionTitle } from "@/components/ui";
import { loadAlt, loadContent } from "@/lib/content";
import { pageMeta } from "@/lib/content/seo";
import { localize } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/admission">): Promise<Metadata> {
  const { lang, t } = await loadContent(params);
  return pageMeta(lang, t, "admission", { title: t.admissionPage.metaTitle, description: t.admissionPage.hero.text });
}

export default async function AdmissionPage({ params }: PageProps<"/[lang]/admission">) {
  const { lang, t } = await loadContent(params);
  const alt = await loadAlt(lang);
  const { admission, admissionPage } = t;
  const { hero, process, form, info, paper } = admissionPage;

  // Bank aur Easypaisa ke numbers wahi jo donate page par hain (admin > Payment details)
  const { bankFields } = t.donatePage.channels;
  const accounts = [
    {
      name: t.bank.bankName,
      rows: [
        { label: bankFields.title, value: t.bank.title, copy: false },
        { label: bankFields.account, value: t.bank.account, copy: true },
        { label: bankFields.iban, value: t.bank.iban, copy: true },
        { label: bankFields.branch, value: t.bank.branch, copy: false },
      ],
    },
    ...t.wallets
      .filter((w) => /easy\s*paisa|ایزی\s*پیسہ/i.test(w.name))
      .map((w) => ({ name: w.name, rows: [{ label: "", value: w.holder, copy: false }, { label: "", value: w.number, copy: true }] })),
  ];
  const payment = (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      {accounts.map((acc, i) => (
        <div key={i} dir="ltr" className="latin min-w-0 rounded-xl border border-brand-200 bg-brand-50/50 p-4">
          <p className="text-lg font-bold text-brand-800">{acc.name}</p>
          <dl className="mt-2 grid gap-2">
            {acc.rows.map((r, j) => (
              <div key={j}>
                {r.label && <dt className="text-xs text-muted">{r.label}</dt>}
                <dd className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold">
                  <span className="break-all">{r.value}</span>
                  {r.copy && <CopyButton value={r.value} copyLabel={t.labels.copy} copiedLabel={t.labels.copied} />}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
  const paperCard = (
    <div className="rounded-2xl border border-brand-200 bg-white p-6 md:p-7">
      <h2 className="text-xl font-bold text-brand-900 rtl:pb-1">{paper.title}</h2>
      <p className="mt-2">{paper.text}</p>
      <a
        href={paperFormUrl}
        download
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-btn bg-brand-700 px-6 py-3 text-center font-bold text-white transition hover:bg-brand-800"
      >
        <Icon name="book" className="h-5 w-5 shrink-0" /> {paper.button}
      </a>
    </div>
  );
  const documentsCard = (
    <div className="rounded-2xl border border-brand-200 bg-white p-6 md:p-7">
      <h3 className="mb-4 text-xl font-bold text-brand-900 rtl:pb-1">{process.documentsTitle}</h3>
      <CheckList items={admission.requiredDocuments} cols={2} />
    </div>
  );

  return (
    <>
      <PageHero
        title={hero.title}
        highlight={hero.highlight}
        badge={hero.badge}
        text={hero.text}
        image={hero.image}
        crumb={admissionPage.metaTitle}
        homeLabel={t.nav[0].label}
        homeHref={localize(lang, "/")}
      />

      {/* Ahem maloomat aur kaghazi form: safhe ke shuru mein */}
      <section className="container-x grid items-start gap-6 pt-14 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-gold-300 bg-gold-100 p-6 md:p-7">
          <h2 className="text-2xl font-bold text-brand-900 rtl:pb-1">{info.title}</h2>
          <ul className="mt-4 grid gap-3">
            {info.items.map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <Icon name="check" className="mt-1.5 h-4 w-4 shrink-0 text-brand-700 rtl:mt-2.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        {paperCard}
      </section>

      <section className="container-x grid gap-12 py-20 lg:grid-cols-2">
        <div>
          <SectionTitle badge={process.badge} title={process.title} highlight={process.highlight} />
          {/* Dakhle ke teen marahil (steps) */}
          <ol className="grid gap-4 sm:grid-cols-3">
            {admission.steps.map((s, i) => (
              <li key={i} className="rounded-2xl border border-brand-200 bg-white p-5 text-center">
                <span className="latin mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand-700 text-lg font-bold text-white">{i + 1}</span>
                <p className="mt-3 text-lg font-bold">{s}</p>
              </li>
            ))}
          </ol>

          <h3 className="mt-12 text-2xl font-bold text-brand-900">{process.documentsTitle}</h3>
          <ul className="mt-4 grid gap-2">
            {admission.requiredDocuments.map((d, i) => (
              <li key={i} className="flex items-start gap-3 rounded-xl border border-brand-200 bg-white px-4 py-2.5">
                <Icon name="check" className="mt-1.5 h-4 w-4 shrink-0 text-brand-700" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 content-start gap-3">
          <Photo src={process.images[0]} alt={alt(process.images[0])} className="aspect-[3/4]" sizes="(max-width: 1024px) 50vw, 300px" />
          <Photo src={process.images[1]} alt={alt(process.images[1])} className="aspect-[3/4]" sizes="(max-width: 1024px) 50vw, 300px" />
          <Photo src={process.images[2]} alt={alt(process.images[2])} className="col-span-2 aspect-[16/9]" sizes="(max-width: 1024px) 100vw, 600px" />
        </div>
      </section>

      <section id="form" className="scroll-mt-24 bg-brand-50 py-20">
        <div className="container-x max-w-4xl">
          <SectionTitle badge={form.badge} title={form.title} highlight={form.highlight} text={form.text} />
          <AdmissionForm text={t.forms} payment={payment} paper={paperCard} documents={documentsCard} />
        </div>
      </section>
    </>
  );
}
