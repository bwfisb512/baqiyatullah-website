import type { Metadata } from "next";
import { Button, CheckList, DonateCta, Icon, PageHero, Photo, SectionTitle } from "@/components/ui";
import { loadAlt, loadContent } from "@/lib/content";
import { pageMeta } from "@/lib/content/seo";
import { localize } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/hostel">): Promise<Metadata> {
  const { lang, t } = await loadContent(params);
  return pageMeta(lang, t, "hostel", { title: t.hostelPage.metaTitle, description: t.hostelPage.hero.text });
}

export default async function HostelPage({ params }: PageProps<"/[lang]/hostel">) {
  const { lang, t } = await loadContent(params);
  const alt = await loadAlt(lang);
  const { facilities, features, hostelActivities, hostelPage } = t;
  const { hero, system, medical } = hostelPage;
  const fac = hostelPage.facilities;
  return (
    <>
      <PageHero
        title={hero.title}
        highlight={hero.highlight}
        badge={hero.badge}
        text={hero.text}
        image={hero.image}
        crumb={hostelPage.metaTitle}
        homeLabel={t.nav[0].label}
        homeHref={localize(lang, "/")}
      />

      {/* Hostel system */}
      <section className="container-x grid items-start gap-12 py-20 lg:grid-cols-2">
        <div>
          <SectionTitle badge={system.badge} title={system.title} highlight={system.highlight} text={system.text} />
          <CheckList items={hostelActivities} cols={2} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Photo src={system.images[0]} alt={alt(system.images[0])} className="aspect-[3/4]" sizes="(max-width: 1024px) 50vw, 300px" />
          <Photo src={system.images[1]} alt={alt(system.images[1])} className="aspect-[3/4]" sizes="(max-width: 1024px) 50vw, 300px" />
          <Photo src={system.images[2]} alt={alt(system.images[2])} className="col-span-2 aspect-[16/9]" sizes="(max-width: 1024px) 100vw, 600px" />
        </div>
      </section>

      {/* Sahuliyat aur khasusiyat */}
      <section className="bg-white py-20">
        <div className="container-x">
          <SectionTitle badge={fac.badge} title={fac.title} highlight={fac.highlight} center />
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { title: fac.facilitiesTitle, items: facilities, icon: "school" as const },
              { title: fac.featuresTitle, items: features, icon: "heart" as const },
            ].map((box) => (
              <div key={box.icon} className="rounded-2xl border border-brand-200 bg-mint p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-brand-700 bg-white text-brand-700">
                    <Icon name={box.icon} />
                  </span>
                  <h3 className="text-2xl font-bold text-brand-900">{box.title}</h3>
                </div>
                <CheckList items={box.items} />
              </div>
            ))}
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
            {fac.images.map((src) => (
              <Photo key={src} src={src} alt={alt(src)} className="aspect-[4/3]" sizes="(max-width: 768px) 50vw, 25vw" />
            ))}
          </div>
        </div>
      </section>

      <DonateCta text={t.donateCta} button={t.labels.donate} href={localize(lang, "/donate")} />

      {/* Medical */}
      <section className="container-x grid items-center gap-12 py-20 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-3">
          <Photo src={medical.images[0]} alt={alt(medical.images[0])} className="col-span-2 aspect-[16/9]" sizes="(max-width: 1024px) 100vw, 600px" />
          <Photo src={medical.images[1]} alt={alt(medical.images[1])} className="aspect-[4/3]" sizes="(max-width: 1024px) 50vw, 300px" />
          <Photo src={medical.images[2]} alt={alt(medical.images[2])} className="aspect-[4/3]" sizes="(max-width: 1024px) 50vw, 300px" />
        </div>
        <div>
          <SectionTitle badge={medical.badge} title={medical.title} highlight={medical.highlight} text={medical.text} />
          <Button href={localize(lang, "/admission")} variant="teal">
            {medical.button}
          </Button>
        </div>
      </section>
    </>
  );
}
