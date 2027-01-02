import type { Metadata } from "next";
import Image from "next/image";
import { ArabicText, CheckList, DonateCta, Ltr, PageHero, Photo, QuoteCards, SectionTitle } from "@/components/ui";
import { loadAlt, loadAppearance, loadContent } from "@/lib/content";
import { pageMeta } from "@/lib/content/seo";
import { localize } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang, t } = await loadContent(params);
  return pageMeta(lang, t, "about", { title: t.aboutPage.metaTitle, description: t.site.aboutShort });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang, t } = await loadContent(params);
  const alt = await loadAlt(lang);
  const { logo } = await loadAppearance(lang);
  const { aboutPage, intro, labels, messages, objectives, site, team } = t;
  const { hero } = aboutPage;
  return (
    <>
      <PageHero
        title={hero.title}
        highlight={hero.highlight}
        badge={hero.badge}
        text={hero.text}
        image={hero.image}
        crumb={aboutPage.metaTitle}
        homeLabel={t.nav[0].label}
        homeHref={localize(lang, "/")}
      />

      {/* Taaruf */}
      <section className="container-x grid gap-12 py-20 lg:grid-cols-5 2xl:grid-cols-2">
        <div className="lg:col-span-3 2xl:col-span-1">
          <SectionTitle badge={aboutPage.intro.badge} title={aboutPage.intro.title} />
          {intro.map((p, i) => (
            <p key={i} className="line-width mb-4 text-lg">
              {p}
            </p>
          ))}
          <div className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-xl border border-brand-200 bg-white px-5 py-3">
            <span className="font-bold text-brand-800">{labels.registered}</span>
            <Ltr className="font-semibold">{site.registration}</Ltr>
          </div>
        </div>
        <div className="grid content-start gap-4 lg:col-span-2 2xl:col-span-1">
          <div className="flex justify-center rounded-2xl border border-brand-200 bg-white p-6">
            <Image src={logo} alt={labels.logoAlt} width={220} height={220} />
          </div>
          <Photo src={aboutPage.intro.image} alt={alt(aboutPage.intro.image)} className="aspect-[16/10]" sizes="(max-width: 1024px) 100vw, 40vw" />
        </div>
      </section>

      {/* Paighamaat: sarparast-e-aala aur mudeer-e-aala */}
      {[messages.patron, messages.director].map((m, i) => (
        <section key={i} className={i === 0 ? "bg-white py-20" : "py-20"}>
          <div className="container-x grid items-start gap-10 lg:grid-cols-4">
            <div className="max-lg:mx-auto max-lg:w-full max-lg:max-w-sm lg:sticky lg:top-28">
              <Photo src={m.image} alt={m.name} className="aspect-[3/4] shadow-lg" sizes="(max-width: 1024px) 384px, 25vw" />
              <div className="mt-4 rounded-xl border-s-4 border-brand-700 bg-white px-4 py-3 shadow-sm">
                <p className="font-bold text-brand-800">{m.role}</p>
                <p className="font-semibold">{m.name}</p>
              </div>
            </div>
            <div className="lg:col-span-3">
              <p lang="ar" dir="rtl" className="mb-6 text-center text-3xl font-bold text-brand-700">
                {aboutPage.bismillah}
              </p>
              <SectionTitle title={m.title} />
              {/* Paragraph ke andar Quran / hadith ki Arabic khud Naskh font mein aa jati hai */}
              {/* Bari screen par do column, warna line bohat lambi ho jati hai */}
              <div className="gap-x-12 2xl:columns-2">
                {m.paragraphs.map((p, j) => (
                  <p key={j} className="line-width mb-5 text-justify text-lg 2xl:max-w-none">
                    <ArabicText text={p} />
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* Nasb-ul-ain o maqasid */}
      <section className="bg-brand-50 py-20">
        <div className="container-x grid gap-12 lg:grid-cols-3">
          <div>
            <SectionTitle badge={aboutPage.objectives.badge} title={aboutPage.objectives.title} highlight={aboutPage.objectives.highlight} />
            <Photo src={aboutPage.objectives.image} alt={alt(aboutPage.objectives.image)} className="aspect-[4/5] max-lg:max-h-[30rem] max-lg:w-full" sizes="(max-width: 1024px) 100vw, 28vw" />
          </div>
          <div className="lg:col-span-2 lg:pt-24">
            <CheckList items={objectives.map((o) => o.text)} />
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="container-x py-20">
        <SectionTitle badge={aboutPage.team.badge} title={aboutPage.team.title} highlight={aboutPage.team.highlight} center />
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {team.map((m, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-brand-200 bg-white text-center transition hover:-translate-y-1 hover:shadow-lg">
              <div className="relative aspect-square bg-brand-100">
                <Image src={m.image} alt={m.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover object-top" />
              </div>
              <div className="p-4">
                <span className="inline-block rounded-full bg-brand-50 px-3 py-0.5 text-sm font-semibold text-brand-800">{m.role}</span>
                <p className="mt-2 text-lg leading-snug font-bold rtl:leading-loose">{m.name}</p>
                {m.degree && <p className="latin mt-1 text-xs text-muted">{m.degree}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <DonateCta text={t.donateCta} button={t.labels.donate} href={localize(lang, "/donate")} />

      {/* Rehbar aur Quaid ke paighamat */}
      <section className="bg-white py-20">
        <div className="container-x">
          <QuoteCards quotes={t.quotes} />
        </div>
      </section>
    </>
  );
}
