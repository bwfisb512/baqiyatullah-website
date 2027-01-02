// Chhote, baar baar istemal hone wale hisse (components).
// Rang aur fonts "app/globals.css" ke @theme hisse mein hain.
// Yahan "left/right" ki jagah "start/end" (ms-, ps-, start-, text-start) istemal hota hai,
// taa ke angrezi (LTR) aur Urdu (RTL) dono mein layout khud ulat jaye.
import Image from "next/image";
import Link from "next/link";
import type { Content } from "@/lib/content";

// ===================== ICONS =====================
// Har icon 24x24 ke dabbe mein patli lakeeron (paths) se bana hai.
// Naya icon chahiye to yahan naya naam aur uske paths daal dein.
const icons = {
  heart: ["M12 20s-7-4.4-9.2-8.7C1.3 8.2 3.2 4.5 6.9 4.5c2.1 0 3.6 1.1 5.1 3 1.5-1.9 3-3 5.1-3 3.7 0 5.6 3.7 4.1 6.8C19 15.6 12 20 12 20z"],
  book: ["M2 4.5h6a4 4 0 014 4V20a3 3 0 00-3-3H2z", "M22 4.5h-6a4 4 0 00-4 4V20a3 3 0 013-3h7z"],
  cap: ["M2 9.5L12 5l10 4.5L12 14 2 9.5z", "M6 11.5V16c3.3 2.7 8.7 2.7 12 0v-4.5", "M22 9.5V15"],
  hands: [
    "M16 20v-1.5a3.5 3.5 0 00-3.5-3.5h-5A3.5 3.5 0 004 18.5V20",
    "M10 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7z",
    "M20 20v-1.5a3.5 3.5 0 00-2.5-3.4",
    "M15 4.2a3.5 3.5 0 010 6.6",
  ],
  medical: ["M12 8.5v7M8.5 12h7", "M4 7a3 3 0 013-3h10a3 3 0 013 3v10a3 3 0 01-3 3H7a3 3 0 01-3-3z"],
  school: ["M3 21h18", "M5 21V9l7-5 7 5v12", "M10 21v-5h4v5", "M12 11h.01"],
  bag: ["M6 9a6 6 0 0112 0v10a2 2 0 01-2 2H8a2 2 0 01-2-2z", "M9 21v-5h6v5", "M10 4.5V3h4v1.5"],
  box: ["M3 7.5L12 3l9 4.5-9 4.5-9-4.5z", "M3 7.5v9L12 21l9-4.5v-9", "M12 12v9"],
  moon: ["M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"],
  chart: ["M3 3v18h18", "M7 14l4-4 3 3 6-6", "M16 7h4v4"],
  clock: ["M12 21a9 9 0 100-18 9 9 0 000 18z", "M12 7v5l3 2"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  arrow: ["M5 12h14", "M13 6l6 6-6 6"], // daen taraf ka teer: <Arrow /> isay Urdu mein khud ulat deta hai
  chevron: ["M9 6l6 6-6 6"], // breadcrumb ka chhota teer
  globe: ["M12 21a9 9 0 100-18 9 9 0 000 18z", "M3 12h18", "M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9", "M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9"],
  phone: [
    "M21 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 011.1 4.2 2 2 0 013.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L7 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.5c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z",
  ],
  mail: ["M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1z", "M3 6.5l9 6.5 9-6.5"],
  pin: ["M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z", "M12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"],
  facebook: ["M15 3h-2.5A4.5 4.5 0 008 7.5V10H5v4h3v7h4v-7h3l1-4h-4V7.5a.5.5 0 01.5-.5H15z"],
  chat: ["M4 20l1.3-3.9A8 8 0 1112 20a8 8 0 01-4-1.1L4 20z"],
  plus: ["M12 5v14M5 12h14"],
  close: ["M6 6l12 12M18 6L6 18"],
  menu: ["M4 7h16M4 12h16M4 17h16"],
} satisfies Record<string, string[]>;

export type IconName = keyof typeof icons;

export function Icon({ name, className = "h-6 w-6" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {icons[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

// "Aage" (forward) ka teer: angrezi mein daen taraf (→), Urdu mein baen taraf (←).
// back = "peeche" ka teer (gallery ka "pichli tasveer" button).
export function Arrow({ back = false, className = "h-4 w-4" }: { back?: boolean; className?: string }) {
  return <Icon name="arrow" className={`${className} ${back ? "ltr:rotate-180" : "rtl:rotate-180"}`} />;
}

// Bhara hua (filled) chhota dil: "Donate" buttons aur hero ke upar
export function HeartIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d={icons.heart[0]} />
    </svg>
  );
}

// "Donate" button ka dil jo halka sa dharakta hai (CSS: globals.css mein .heart-beat).
// Jis link / button mein ho us par "donate-link" class bhi lagayein: mouse ya focus par dharkan ruk jati hai.
export function BeatingHeart() {
  return (
    <span className="heart-beat">
      <HeartIcon />
    </span>
  );
}

// ===================== LIKHAI KI SAMT (direction) =====================

// Number, phone, email, IBAN: Urdu safhe par bhi hamesha baen se daen (LTR) parhe jayen
export function Ltr({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={`latin ${className}`}>
      {children}
    </span>
  );
}

// Paragraph ke andar Quran / hadith ka Arabic hissa Naskh font mein dikhana.
// Pehchan: lagatar alfaz jin par zer, zabar, pesh waghera (kam az kam 3) lage hon.
// (Urdu ka izafat, jaise "خدمتِ خلق", sirf 1 zer hota hai is liye wo Nastaliq hi mein rehta hai.)
const MARK = "[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]";
const ARABIC_RUN = new RegExp(`\\S*${MARK}\\S*(?:\\s+\\S*${MARK}\\S*)*`, "g");

export function ArabicText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(ARABIC_RUN)) {
    if ((m[0].match(new RegExp(MARK, "g")) ?? []).length < 3) continue;
    const at = m.index ?? 0;
    parts.push(text.slice(last, at));
    parts.push(
      <span key={at} lang="ar" dir="rtl">
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

// ===================== SAJAWAT (decoration) =====================

// Haath se bana patla dil (doodle). Sirf bari screen par dikhta hai.
export function HeartDoodle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 110" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`pointer-events-none ${className}`} aria-hidden>
      <path d="M60 100C30 78 8 58 10 34 12 14 34 4 50 16c5 4 8 9 10 14 2-6 6-11 11-15 16-11 38-1 39 19 1 24-21 45-50 66" />
      <path d="M58 92C34 74 18 58 19 38c1-15 17-22 30-13" opacity=".55" />
    </svg>
  );
}

// Lafz ke neeche haath se khinchi lakeer
export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 20" preserveAspectRatio="none" className={`pointer-events-none ${className}`} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden>
      <path d="M3 14C40 4 70 4 100 10s70 8 97-4" />
    </svg>
  );
}

// ===================== UNWAN (headings) =====================

// Unwan ka ek hissa rangeen karna. Misal: text="کفالت کے مشن کا حصہ بنیں" word="کفالت"
// "underline" ho to rangeen lafz ke neeche haath wali lakeer bhi aati hai.
export function Highlight({ text, word, className = "", underline = false }: { text: string; word?: string; className?: string; underline?: boolean }) {
  const i = word ? text.indexOf(word) : -1;
  if (!word || i === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className={`relative inline-block ${className}`}>
        {word}
        {/* Lakeer sirf bari screen par: chhoti screen par Nastaliq huroof se takrati hai */}
        {underline && <Squiggle className="absolute -bottom-1 start-0 hidden h-3 w-full text-brand-500 md:block ltr:-bottom-2" />}
      </span>
      {text.slice(i + word.length)}
    </>
  );
}

// Unwan ke upar chhota gol (pill) label. Angrezi likhai ho to Inter font khud lag jata hai.
export function Badge({ text, dark = false }: { text: string; dark?: boolean }) {
  const isUrdu = /[\u0600-\u06FF]/.test(text);
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-4 py-1 text-sm font-semibold ${isUrdu ? "" : "leading-5"} ${
        dark ? "border border-white/50 text-white" : "bg-brand-50 text-brand-800 ring-1 ring-brand-200"
      }`}
    >
      <HeartIcon className={`h-3 w-3 ${dark ? "text-gold-300" : "text-brand-700"}`} />
      <span className={isUrdu ? "" : "latin tracking-wide"}>{text}</span>
    </span>
  );
}

// Har section ka unwan: pill label + bara unwan (ek lafz rangeen) + chhota jumla.
// Unwan ka font aur line-height zaban ke hisaab se "app/globals.css" (.font-display) mein hai.
export function SectionTitle({
  badge,
  title,
  highlight,
  text,
  center = false,
  dark = false,
}: {
  badge?: string;
  title: string;
  highlight?: string;
  text?: string;
  center?: boolean;
  dark?: boolean;
}) {
  return (
    <div className={`mb-10 ${center ? "mx-auto max-w-2xl text-center" : "max-w-3xl"}`}>
      {badge && <Badge text={badge} dark={dark} />}
      {/* rtl:pb-2: Nastaliq ke lambe neeche wale hisse (jaise ے، ں) neeche ki likhai se na takrayen */}
      <h2 className={`font-display mt-4 text-3xl md:text-[2.5rem] rtl:pb-2 ${dark ? "text-white" : "text-ink"}`}>
        <Highlight text={title} word={highlight} className={dark ? "text-gold-300" : "text-brand-700"} />
      </h2>
      {text && <p className={`line-width mt-4 text-lg ${center ? "mx-auto" : ""} ${dark ? "text-white/85" : "text-muted"}`}>{text}</p>}
    </div>
  );
}

// Andar wale safhon ke upar ka banner: poori tasveer + gehra teal parda + breadcrumb
export function PageHero({
  title,
  highlight,
  badge,
  text,
  image,
  crumb,
  homeLabel,
  homeHref,
}: {
  title: string;
  highlight?: string;
  badge?: string;
  text?: string;
  image: string;
  crumb: string;
  homeLabel: string;
  homeHref: string;
}) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-brand-900 text-white">
      <Image src={image} alt="" fill preload sizes="100vw" className="-z-10 object-cover" />
      {/* Tasveer par gehra teal parda taa ke likhai saaf parhi jaye (likhai wali taraf zyada gehra) */}
      <div className="absolute inset-0 -z-10 bg-brand-900/85 md:bg-transparent md:bg-linear-to-r md:from-brand-900 md:via-brand-900/85 md:to-brand-900/35 md:rtl:bg-linear-to-l" />
      <div className="container-x py-14 md:py-24">
        <nav aria-label="breadcrumb">
          <ol className="flex items-center gap-2 text-sm text-white/85">
            <li>
              <Link href={homeHref} className="hover:text-gold-300 hover:underline underline-offset-4">
                {homeLabel}
              </Link>
            </li>
            <li aria-hidden>
              <Icon name="chevron" className="h-3.5 w-3.5 rtl:rotate-180" />
            </li>
            <li aria-current="page" className="font-semibold text-gold-300">
              {crumb}
            </li>
          </ol>
        </nav>
        <div className="mt-6 max-w-2xl">
          {badge && <Badge text={badge} dark />}
          <h1 className="font-display mt-4 text-4xl md:text-5xl rtl:pb-2 rtl:leading-[2.2]">
            <Highlight text={title} word={highlight} className="text-gold-300" />
          </h1>
          {text && <p className="line-width mt-4 text-lg text-white/90 md:text-xl">{text}</p>}
        </div>
      </div>
    </section>
  );
}

// ===================== BUTTONS =====================

const buttonStyles = {
  donate: "donate-link bg-crimson-600 text-white hover:bg-crimson-700", // crimson SIRF atiye (donate) ke liye
  teal: "bg-brand-700 text-white hover:bg-brand-800", // baqi sab bare buttons
  outline: "border-2 border-brand-700 bg-white text-brand-800 hover:bg-brand-50",
  light: "border-2 border-white/70 text-white hover:bg-white/10", // gehre background par
};

export function Button({
  href,
  children,
  variant = "teal",
  icon = "arrow",
}: {
  href: string;
  children: React.ReactNode;
  variant?: keyof typeof buttonStyles;
  icon?: "arrow" | "heart" | "beat" | "none"; // beat = dharakta hua dil
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-btn px-6 py-3 font-bold shadow-[0_8px_20px_-10px_rgba(11,79,92,0.55)] transition hover:-translate-y-0.5 ${buttonStyles[variant]}`}
    >
      {icon === "heart" && <HeartIcon />}
      {icon === "beat" && <BeatingHeart />}
      {children}
      {icon === "arrow" && <Arrow />}
    </Link>
  );
}

// ===================== TASVEEREIN AUR CARDS =====================

// Gol konon wali tasveer
export function Photo({ src, alt = "", className = "", sizes = "(max-width: 768px) 100vw, 50vw" }: { src: string; alt?: string; className?: string; sizes?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-brand-100 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

// Tick (✓) wali fehrist
export function CheckList({ items, cols = 1 }: { items: readonly string[]; cols?: 1 | 2 }) {
  return (
    <ul className={`grid gap-3 ${cols === 2 ? "sm:grid-cols-2" : ""}`}>
      {items.map((t, i) => (
        <li key={i} className="flex items-start gap-3 rounded-xl border border-brand-200 bg-white px-4 py-3">
          <span className="mt-1.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
            <Icon name="check" className="h-3.5 w-3.5" />
          </span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

// Atiya ki qism ka card: upar tasveer, neeche unwan (donate page)
export function GivingCard({ title, sub, image, href, cta }: { title: string; sub: string; image: string; href: string; cta: string }) {
  return (
    <Link href={href} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-200 bg-white transition hover:-translate-y-1 hover:border-brand-700 hover:shadow-[0_16px_30px_-16px_rgba(11,79,92,0.45)]">
      <div className="relative aspect-[4/3] bg-brand-100">
        <Image src={image} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 18vw" className="object-cover transition duration-500 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="leading-snug font-bold text-ink rtl:leading-loose">{title}</h3>
        {sub && <p className="font-latin text-xs text-muted">{sub}</p>}
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-bold text-crimson-600">
          {cta}
          <Arrow className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

// Safhe ke aakhir ke qareeb atiye ki chhoti dawat (home, about, hostel, activities).
// Likhai: content files mein "donateCta" (admin > Name, menu and footer)
export function DonateCta({ text, button, href }: { text: Content["donateCta"]; button: string; href: string }) {
  return (
    <section className="container-x py-12">
      <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-brand-200 bg-brand-50 px-6 py-8 text-center md:flex-row md:px-10 md:text-start">
        <div>
          <h2 className="font-display text-2xl text-brand-900 md:text-3xl rtl:pb-2">{text.title}</h2>
          {text.text && <p className="line-width mt-2 text-muted">{text.text}</p>}
        </div>
        <div className="shrink-0">
          <Button href={href} variant="donate" icon="beat">
            {button}
          </Button>
        </div>
      </div>
    </section>
  );
}

// Hadith ka bara block: beech mein teal likhai, neeche hawala aur "Donate"
export function HadithBlock({ hadith, donateLabel, donateHref }: { hadith: Content["hadith"]; donateLabel: string; donateHref: string }) {
  return (
    <section className="relative overflow-hidden bg-white py-20">
      <HeartDoodle className="absolute -start-4 bottom-8 hidden w-28 text-brand-500/50 lg:block" />
      <div className="container-x relative max-w-3xl text-center">
        <span className="font-latin block text-7xl leading-none text-brand-200" aria-hidden>
          ”
        </span>
        <blockquote>
          <p lang="ar" dir="rtl" className="text-3xl font-bold leading-[1.9] text-brand-700 md:text-5xl md:leading-[1.8]">
            {hadith.arabic}
          </p>
          <p className="mt-4 text-lg text-ink md:text-xl">{hadith.translation}</p>
        </blockquote>
        <p className="mt-5">
          <cite className="inline-block rounded-full border border-brand-700 px-4 py-1 text-sm font-semibold not-italic text-brand-800">{hadith.source}</cite>
        </p>
        <div className="mt-8">
          <Button href={donateHref} variant="donate" icon="heart">
            {donateLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}

// Rehbar aur Quaid ke paighamat (home aur about page)
export function QuoteCards({ quotes }: { quotes: Content["quotes"] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {quotes.map((q, i) => (
        <figure key={i} className="relative rounded-2xl border border-brand-200 bg-white p-7">
          <span className="font-latin absolute end-6 top-3 text-7xl leading-none text-brand-100" aria-hidden>
            ”
          </span>
          <div className="relative flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-brand-100 ring-2 ring-brand-200">
              <Image src={q.image} alt={q.by} fill sizes="80px" className="object-cover object-top" />
            </div>
            <p className="font-display text-2xl text-brand-800">{q.title}</p>
          </div>
          <blockquote className="relative mt-4 text-[1.0625rem]">{q.text}</blockquote>
          <figcaption className="mt-3 text-sm font-bold text-muted">{q.by}</figcaption>
        </figure>
      ))}
    </div>
  );
}
