import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HomeAdmission } from "@/components/AdmissionLive";
import { Arrow, Badge, Button, DonateCta, HadithBlock, HeartDoodle, HeartIcon, Highlight, Icon, Ltr, Photo, QuoteCards, SectionTitle } from "@/components/ui";
import { getAdmissionState } from "@/lib/admission-state";
import { loadAlt, loadAppearance, loadContent } from "@/lib/content";
import { pageMeta } from "@/lib/content/seo";
import { localize } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang, t } = await loadContent(params);
  return pageMeta(lang, t, "home", { description: t.site.description });
}

// Tasveeron ke upar tairte (floating) chhote safed cards ka style
const floatCard = "absolute z-10 rounded-xl bg-white px-4 py-3 shadow-[0_14px_34px_-12px_rgba(11,79,92,0.4)]";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang, t } = await loadContent(params);
  const alt = await loadAlt(lang);
  const { logo } = await loadAppearance(lang);
  const { site, labels, team, pillars, intro, highlights, objectives, programs, facilities, bank, wallets } = t;
  const settings = await getAdmissionState();
  const { phones, whatsapp, email, address } = site;
  const { hero, welcome, mission, activities, hostel, sponsorship } = t.homePage;
  const link = (path: string) => localize(lang, path);
  const featured = programs[0];
  const tour = hero.tourCard;

  return (
    <>
      {/* Dakhle ka notice: sirf jab admin panel > Admission settings mein on ho */}
      <HomeAdmission initial={settings} lang={lang} text={t.admissionPage.status} contact={{ phones, whatsapp, email, address }} />

      {/* ===== HERO: beech mein unwan, neeche teen tasveerein ===== */}
      <section className="relative overflow-hidden">
        <HeartDoodle className="absolute -end-6 top-40 hidden w-32 text-brand-500/50 xl:block" />
        <HeartDoodle className="absolute start-4 top-[60%] hidden w-24 text-brand-500/70 xl:block" />

        <div className="container-x relative pt-12 text-center md:pt-20">
          <HeartIcon className="mx-auto h-7 w-7 text-brand-700" />
          <div className="mt-4">
            <Badge text={site.taglineBadge} />
          </div>
          <h1 className="font-display mt-6 text-4xl text-ink sm:text-5xl md:text-6xl rtl:leading-[2.2] md:rtl:leading-[2]">
            <Highlight text={site.tagline} word={hero.highlight} className="text-brand-700" underline />
          </h1>
          <p className="line-width mx-auto mt-6 text-lg text-muted md:text-xl">
            {site.name} {site.city}: {hero.text}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href={link("/donate")} variant="donate" icon="heart">
              {labels.donate}
            </Button>
            <Button href={link("/admission")} variant="outline">
              {hero.applyButton}
            </Button>
          </div>

          {/* Teen tasveerein, beech wali neeche (staggered) */}
          <div className="relative mx-auto mt-14 grid max-w-5xl grid-cols-3 2xl:max-w-none items-start gap-3 pb-10 md:mt-16 md:gap-6 md:pb-24">
            <div className="relative">
              <Photo src={hero.photos[0].src} alt={hero.photos[0].alt} className="aspect-[4/5] shadow-lg 2xl:aspect-square" sizes="(max-width: 1535px) 33vw, 28vw" />
              {/* Hamari team: staff ki chhoti tasveerein */}
              <div className={`${floatCard} start-2 -bottom-14 hidden items-center gap-3 whitespace-nowrap md:flex lg:start-6`}>
                <div className="flex -space-x-3">
                  {team.slice(2, 6).map((m, i) => (
                    <Image key={i} src={m.image} alt={m.name} width={36} height={36} className="h-9 w-9 rounded-full border-2 border-white object-cover object-top" />
                  ))}
                  {team.length > 6 && (
                    <span className="latin grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-brand-700 text-xs font-bold text-white">
                      +{team.length - 4}
                    </span>
                  )}
                </div>
                <p className="text-sm leading-tight font-bold text-brand-900 rtl:leading-loose">{hero.teamCard}</p>
              </div>
            </div>

            <div className="relative mt-8 md:mt-24">
              <div className={`${floatCard} inset-x-2 -top-14 hidden items-center gap-3 whitespace-nowrap md:flex lg:inset-x-8`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-brand-700 text-brand-700">
                  <Icon name="clock" className="h-5 w-5" />
                </span>
                <div className="text-start">
                  <p className="font-latin text-lg leading-none font-extrabold text-brand-700">{hero.careCard.value}</p>
                  <p className="text-xs text-ink sm:text-sm">{hero.careCard.label}</p>
                </div>
              </div>
              <Photo src={hero.photos[1].src} alt={hero.photos[1].alt} className="aspect-[4/5] shadow-lg 2xl:aspect-square" sizes="(max-width: 1535px) 33vw, 28vw" />
            </div>

            <div className="relative">
              <Photo src={hero.photos[2].src} alt={hero.photos[2].alt} className="aspect-[4/5] shadow-lg 2xl:aspect-square" sizes="(max-width: 1535px) 33vw, 28vw" />
              <div className={`${floatCard} inset-x-2 -bottom-20 hidden text-start md:block lg:inset-x-4`}>
                <span className="absolute end-4 -top-4 grid h-9 w-9 place-items-center rounded-full bg-brand-700 text-white">
                  <HeartIcon />
                </span>
                <p className="font-latin text-xs font-bold tracking-wider text-brand-700 uppercase">{tour.label}</p>
                <p className="mt-1 leading-snug font-bold rtl:leading-loose">{tour.title}</p>
                <p className="mt-1 text-xs text-muted">{tour.place}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CHAAR BUNYADI USOOL (pillars) ===== */}
      <section className="border-y border-brand-100 bg-white">
        <ul className="container-x grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {pillars.map((p, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-brand-700 text-brand-700">
                <Icon name={p.icon} />
              </span>
              <span>
                <span className="block leading-snug font-bold text-ink rtl:leading-loose">{p.title}</span>
                {p.sub && <span className="font-latin block text-xs text-muted">{p.sub}</span>}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ===== KHUSH AMDEED / TAARUF ===== */}
      <section className="container-x grid items-center gap-14 overflow-x-clip py-20 lg:grid-cols-2">
        <div>
          <SectionTitle badge={welcome.badge} title={welcome.title} highlight={welcome.highlight} />
          <p className="line-width text-lg">{intro[0]}</p>
          {intro[2] && <p className="line-width mt-4 text-lg font-semibold text-brand-800">{intro[2]}</p>}
          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
            {highlights.map((h, i) => (
              <div key={i} className="border-s-4 border-brand-500 ps-4">
                <p className="text-2xl font-bold text-brand-800">{h.value}</p>
                <p className="text-sm text-muted">{h.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Button href={link("/about")} variant="teal">
              {labels.readMore}
            </Button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md 2xl:max-w-xl">
          <div className="absolute -end-8 -bottom-8 h-64 w-64 rounded-full bg-brand-700" />
          <div className="absolute -start-4 -top-6 h-24 w-24 rounded-full bg-gold-300" />
          <div className="relative aspect-square overflow-hidden rounded-full border-8 border-white shadow-xl">
            <Image src={welcome.image} alt={welcome.imageAlt} fill sizes="(max-width: 1024px) 90vw, (max-width: 1535px) 450px, 32vw" className="object-cover" />
          </div>
          <div className={`${floatCard} -start-2 bottom-6 flex items-center gap-2`}>
            <Image src={logo} alt="" width={40} height={40} className="rounded-full" />
            <div className="text-start">
              <p className="text-xs text-muted">{labels.registered}</p>
              <p className="text-sm font-bold">
                <Ltr>{site.registration}</Ltr>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== HUM KYA KARTE HAIN (maqasid cards) ===== */}
      <section className="relative overflow-hidden bg-white py-20">
        <HeartDoodle className="absolute end-10 top-10 hidden w-20 text-brand-500/60 lg:block" />
        <div className="container-x relative">
          <SectionTitle badge={mission.badge} title={mission.title} highlight={mission.highlight} center />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {objectives.map((o, i) => (
              <li key={i} className="rounded-2xl border border-brand-200 bg-white p-6 transition hover:-translate-y-1 hover:border-brand-700 hover:shadow-[0_16px_30px_-18px_rgba(11,79,92,0.5)]">
                <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-brand-700 text-brand-700">
                  <Icon name={o.icon} className="h-7 w-7" />
                </span>
                <p className="mt-4 text-lg leading-relaxed font-bold text-ink rtl:leading-loose">{o.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== SARGARMIYAN (blog jaisa layout) ===== */}
      <section className="container-x py-20">
        <SectionTitle badge={activities.badge} title={activities.title} highlight={activities.highlight} center />
        <div className="grid gap-6 lg:grid-cols-2">
          <Link href={link(`/activities#${featured.id}`)} className="group relative min-h-[23.75rem] overflow-hidden rounded-2xl bg-brand-100 shadow-sm">
            <Image src={featured.images[0]} alt={featured.title} fill sizes="(max-width: 1024px) 100vw, 42vw" className="object-cover transition duration-500 group-hover:scale-105" />
            <div className="absolute inset-x-4 bottom-4 rounded-xl bg-white/95 p-5 backdrop-blur">
              {featured.badge && <p className="font-latin text-xs font-bold tracking-wider text-brand-700 uppercase">{featured.badge}</p>}
              <h3 className="mt-1 text-xl font-bold">{featured.title}</h3>
              <p className="line-width mt-1 text-sm text-muted">{featured.text}</p>
            </div>
          </Link>
          <div className="grid gap-4">
            {programs.slice(1, 5).map((p) => (
              <Link
                key={p.id}
                href={link(`/activities#${p.id}`)}
                className="group flex gap-4 rounded-2xl border border-brand-200 bg-white p-3 transition hover:border-brand-700 hover:shadow-md"
              >
                <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-brand-100 sm:w-32">
                  <Image src={p.images[0]} alt={p.title} fill sizes="160px" className="object-cover transition group-hover:scale-105" />
                </div>
                <div className="min-w-0 py-1">
                  {p.badge && <p className="font-latin text-xs font-bold tracking-wider text-brand-700 uppercase">{p.badge}</p>}
                  <h3 className="mt-1 text-lg leading-snug font-bold rtl:leading-loose">{p.title}</h3>
                  {/* line-clamp kinare kaat deta hai: Urdu mein line-height zyada rakhi hai */}
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted rtl:leading-[2.4]">{p.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-10 text-center">
          <Button href={link("/activities")} variant="outline">
            {activities.button}
          </Button>
        </div>
      </section>

      {/* ===== HADITH ===== */}
      <HadithBlock hadith={t.hadith} donateLabel={labels.donate} donateHref={link("/donate")} />

      {/* ===== HOSTEL (gehra teal section) ===== */}
      <section className="on-dark pattern bg-brand-900 py-20 text-white">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionTitle badge={hostel.badge} title={hostel.title} highlight={hostel.highlight} text={hostel.text} dark />
            <ul className="grid gap-3 sm:grid-cols-2">
              {facilities.map((f, i) => (
                <li key={i} className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2">
                  <Icon name="check" className="h-4 w-4 shrink-0 text-gold-300" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button href={link("/hostel")} variant="light">
                {hostel.button}
              </Button>
            </div>
          </div>
          {/* Phone par do column: teen column itne patle the ke tasveeron mein log kat jate the */}
          <div className="grid h-[32rem] grid-cols-2 grid-rows-3 gap-3 sm:h-[26.25rem] sm:grid-cols-3 sm:grid-rows-2 lg:h-[22rem] xl:h-[26.25rem] 2xl:h-[32rem]">
            <Photo src={hostel.images[0]} alt={alt(hostel.images[0])} className="row-span-2" sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 15vw" />
            <Photo src={hostel.images[1]} alt={alt(hostel.images[1])} className="sm:col-span-2" sizes="(max-width: 1024px) 66vw, 28vw" />
            <Photo src={hostel.images[2]} alt={alt(hostel.images[2])} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 15vw" />
            <Photo src={hostel.images[3]} alt={alt(hostel.images[3])} className="max-sm:col-span-2" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 15vw" />
          </div>
        </div>
      </section>

      {/* ===== KAFALAT / SPONSORSHIP ===== */}
      <section className="container-x py-20">
        <SectionTitle badge={sponsorship.badge} title={sponsorship.title} highlight={sponsorship.highlight} text={sponsorship.text} center />
        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2 2xl:max-w-6xl">
          {sponsorship.cards.map((c) => (
            <Link key={c.href} href={link(c.href)} className="group overflow-hidden rounded-2xl border border-brand-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
              <div className="relative aspect-[16/10] bg-brand-100">
                <Image src={c.image} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1535px) 450px, 36vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </div>
              {/* Crimson patti sirf donate wale card par, baqi teal */}
              <div className={`flex items-center justify-between px-5 py-4 text-white ${c.href.startsWith("/donate") ? "bg-crimson-600" : "bg-brand-700"}`}>
                <span className="font-bold">{c.title}</span>
                <Arrow className="h-5 w-5 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </div>
              <p className="px-5 py-3 text-sm text-muted">{c.text}</p>
            </Link>
          ))}
        </div>
        {/* Adaigi ke zaraye (design mein "partner logos" wali qataar) */}
        <ul className="mt-12 flex flex-wrap items-center justify-center gap-3">
          {[bank.bankName, ...wallets.map((w) => w.name)].map((name, i) => (
            <li key={i} className="latin rounded-xl border border-brand-200 bg-white px-6 py-3 text-lg font-bold text-brand-900/80">
              {name}
            </li>
          ))}
        </ul>
      </section>

      {/* ===== ATIYE KI DAWAT ===== */}
      <DonateCta text={t.donateCta} button={labels.donate} href={link("/donate")} />

      {/* ===== PAIGHAMAT ===== */}
      <section className="bg-white py-20">
        <div className="container-x">
          <QuoteCards quotes={t.quotes} />
        </div>
      </section>
    </>
  );
}
