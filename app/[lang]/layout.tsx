import type { Metadata } from "next";
import { Inter, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import LanguageBanner from "@/components/LanguageBanner";
import { getContent, loadContent } from "@/lib/content";
import { dirOf, isLang, languages } from "@/lib/i18n";
import "../globals.css";

// Fonts:
//  - Inter: angrezi safhe, aur Urdu safhon par numbers / angrezi lafz
//  - Noto Nastaliq Urdu: Urdu safhon ki sari likhai (unwan aur paragraph)
//  - Noto Naskh Arabic: sirf Quran / hadith ki Arabic, aur Urdu forms ke khane (input)
// Nastaliq aur Naskh "preload: false": angrezi safhe in bhari fonts ko download nahi karte.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const nastaliq = Noto_Nastaliq_Urdu({ variable: "--font-nastaliq", subsets: ["arabic"], weight: ["400", "700"], preload: false });
const naskh = Noto_Naskh_Arabic({ variable: "--font-naskh", subsets: ["arabic"], weight: ["400", "700"], preload: false });

// Dono zabanon ke safhe build ke waqt pehle se ban jate hain: /en/... aur /ur/...
export async function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { site } = getContent(lang);
  return {
    title: {
      default: `${site.name} | ${site.tagline}`,
      template: `%s | ${site.name}`,
    },
    description: site.description,
    icons: { icon: "/images/logo.png" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang, t } = await loadContent(params);

  return (
    // lang + dir: angrezi baen se daen (ltr), Urdu daen se baen (rtl)
    <html lang={lang} dir={dirOf(lang)} className={`${inter.variable} ${nastaliq.variable} ${naskh.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        {/* Keyboard walon ke liye: seedha mawad (content) par jane ka link */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-btn focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-brand-900 focus:shadow-lg"
        >
          {t.labels.skipLink}
        </a>
        <Header lang={lang} nav={t.nav} labels={t.labels} name={t.site.name} subtitle={t.site.subtitle} phone={t.site.phones[0]} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer lang={lang} t={t} />
        {/* Pehli dafa aane wale se poochna: "Urdu mein dekhna chahenge?" (sirf angrezi safhon par) */}
        {lang === "en" && <LanguageBanner text={t.banner} />}
      </body>
    </html>
  );
}
