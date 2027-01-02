import type { Metadata } from "next";
import Image from "next/image";
import { Button, DonateCta, PageHero, Photo, SectionTitle } from "@/components/ui";
import { loadAlt, loadContent } from "@/lib/content";
import { pageMeta } from "@/lib/content/seo";
import { localize } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/activities">): Promise<Metadata> {
  const { lang, t } = await loadContent(params);
  return pageMeta(lang, t, "activities", { title: t.activitiesPage.metaTitle, description: t.activitiesPage.hero.text });
}

export default async function ActivitiesPage({ params }: PageProps<"/[lang]/activities">) {
  const { lang, t } = await loadContent(params);
  const alt = await loadAlt(lang);
  const { achievement, activitiesPage, futurePlans, programs, studyVisitsText } = t;
  const { hero, achievements, future, visitors } = activitiesPage;
  const quickLinks = [
    ...programs.map((p) => ({ href: `#${p.id}`, label: p.title })),
    { href: "#achievements", label: activitiesPage.achievementsLink },
    { href: "#future", label: activitiesPage.futureLink },
  ];

  return (
    <>
      <PageHero
        title={hero.title}
        highlight={hero.highlight}
        badge={hero.badge}
        text={hero.text}
        image={hero.image}
        crumb={activitiesPage.metaTitle}
        homeLabel={t.nav[0].label}
        homeHref={localize(lang, "/")}
      />

      {/* Fori links (sirf tablet / computer par, header ke neeche chipke rehte hain) */}
      <nav aria-label="activities" className="sticky top-16 z-30 hidden border-b border-brand-100 bg-white/95 shadow-sm backdrop-blur md:block lg:top-20">
        <div className="container-x flex gap-1 overflow-x-auto py-2 text-sm">
          {quickLinks.map((l) => (
            <a key={l.href} href={l.href} className="rounded-full px-3 py-1 font-semibold whitespace-nowrap text-brand-900 hover:bg-brand-50 hover:text-brand-700">
              {l.label}
            </a>
          ))}
        </div>
      </nav>

      {programs.map((p, i) => (
        <section key={p.id} id={p.id} className={`scroll-mt-36 py-16 ${i % 2 === 0 ? "" : "bg-white"}`}>
          <div className="container-x grid items-center gap-10 lg:grid-cols-5">
            <div className={`lg:col-span-2 ${i % 2 ? "lg:order-last" : ""}`}>
              <SectionTitle badge={p.badge} title={p.title} />
              <p className="line-width text-lg">{p.id === "study-visits" ? studyVisitsText : p.text}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:col-span-3">
              {p.images.slice(0, 4).map((src, j) => (
                <Photo
                  key={src}
                  src={src}
                  alt={alt(src, p.title)}
                  className={p.images.length === 3 && j === 0 ? "col-span-2 aspect-[16/8]" : "aspect-[4/3]"}
                  sizes={p.images.length === 3 && j === 0 ? "(max-width: 1024px) 100vw, 52vw" : "(max-width: 1024px) 50vw, 26vw"}
                />
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* Kamyabiyan: nayi imarat (gehra teal section) */}
      <section id="achievements" className="on-dark pattern scroll-mt-36 bg-brand-900 py-20 text-white">
        <div className="container-x">
          <SectionTitle badge={achievements.badge} title={achievement.title} highlight={achievements.highlight} text={achievement.text} dark center />
          <div className="grid gap-3 md:h-[30rem] 2xl:h-[38rem] md:grid-cols-4 md:grid-rows-2">
            <Photo src={achievement.images[0]} alt={alt(achievement.images[0], achievement.title)} className="aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto" sizes="(max-width: 768px) 100vw, 42vw" />
            {achievement.images.slice(1).map((src) => (
              <Photo key={src} src={src} alt={alt(src)} className="aspect-[4/3] md:aspect-auto" sizes="(max-width: 768px) 100vw, 22vw" />
            ))}
            <Photo src={achievement.construction[3]} alt={alt(achievement.construction[3])} className="aspect-[4/3] md:aspect-auto" sizes="(max-width: 768px) 100vw, 22vw" />
          </div>
          <h3 className="mt-14 mb-4 text-xl font-bold text-gold-300">{achievements.constructionTitle}</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {achievement.construction.map((src) => (
              <Photo key={src} src={src} alt={alt(src)} className="aspect-[4/3]" sizes="(max-width: 768px) 50vw, 22vw" />
            ))}
          </div>
        </div>
      </section>

      {/* Mustaqbil ke mansube */}
      <section id="future" className="container-x scroll-mt-36 py-20">
        <SectionTitle badge={future.badge} title={future.title} highlight={future.highlight} text={future.text} center />
        <div className="grid gap-6 md:grid-cols-3">
          {futurePlans.map((f, i) => (
            <div key={i} className="group overflow-hidden rounded-2xl border border-brand-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
              <div className="relative aspect-[4/3] bg-brand-100">
                <Image src={f.image} alt={f.title} fill sizes="(max-width: 768px) 100vw, 28vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-5">
                {f.badge && <p className="font-latin text-xs font-bold tracking-wider text-brand-700 uppercase">{f.badge}</p>}
                <h3 className="text-xl font-bold text-brand-900">{f.title}</h3>
                <p className="mt-2 text-muted">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button href={localize(lang, "/donate")} variant="donate" icon="heart">
            {future.button}
          </Button>
        </div>
      </section>

      {/* Moazziz mehmaan */}
      <section className="bg-white py-20">
        <div className="container-x">
          <SectionTitle badge={visitors.badge} title={visitors.title} highlight={visitors.highlight} text={visitors.text} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {visitors.images.map((src) => (
              <Photo key={src} src={src} alt={alt(src)} className="aspect-[4/3]" sizes="(max-width: 768px) 50vw, 28vw" />
            ))}
          </div>
        </div>
      </section>

      <DonateCta text={t.donateCta} button={t.labels.donate} href={localize(lang, "/donate")} />
    </>
  );
}
