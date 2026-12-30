import type { Metadata } from "next";
import AdmissionForm from "@/components/AdmissionForm";
import { Icon, PageHero, Photo, SectionTitle } from "@/components/ui";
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
  const { hero, process, form } = admissionPage;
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
            {admission.documents.map((d, i) => (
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
          <AdmissionForm text={t.forms} />
        </div>
      </section>
    </>
  );
}
