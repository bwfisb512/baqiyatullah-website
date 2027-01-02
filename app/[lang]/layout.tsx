import type { Metadata, Viewport } from "next";
import DonateBar from "@/components/DonateBar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import LanguageBanner from "@/components/LanguageBanner";
import PreviewBanner from "@/components/PreviewBanner";
import Ticker from "@/components/Ticker";
import { loadAppearance, loadContent } from "@/lib/content";
import { fontClasses } from "@/lib/fonts";
import { dirOf, isLang, languages } from "@/lib/i18n";
import "../globals.css";

// Dono zabanon ke safhe build ke waqt pehle se ban jate hain: /en/... aur /ur/...
export async function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

// cover: iPhone ke neeche wali khali jagah (safe area) CSS ko pata chale. Daen baen ki jagah globals.css (body) mein.
export const viewport: Viewport = { viewportFit: "cover" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { site } = (await loadContent(params)).t;
  const { logo } = await loadAppearance(lang);
  return {
    title: {
      default: `${site.name} | ${site.tagline}`,
      template: `%s | ${site.name}`,
    },
    description: site.description,
    icons: { icon: logo },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang, t } = await loadContent(params);
  const { logo, theme } = await loadAppearance(lang);

  return (
    // lang + dir: angrezi baen se daen (ltr), Urdu daen se baen (rtl)
    <html lang={lang} dir={dirOf(lang)} data-theme={theme} className={fontClasses}>
      <body className="flex min-h-screen flex-col">
        {/* Keyboard walon ke liye: seedha mawad (content) par jane ka link */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-btn focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-brand-900 focus:shadow-lg"
        >
          {t.labels.skipLink}
        </a>
        <PreviewBanner />
        <Header lang={lang} nav={t.nav} labels={t.labels} name={t.site.name} subtitle={t.site.subtitle} phone={t.site.phones[0]} logo={logo} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Ticker data={t.ticker} lang={lang} />
        <DonateBar lang={lang} text={t.donateCta.title} button={t.labels.donate} />
        <Footer lang={lang} t={t} logo={logo} />
        {/* Pehli dafa aane wale se poochna: "Urdu mein dekhna chahenge?" (sirf angrezi safhon par) */}
        {lang === "en" && <LanguageBanner text={t.banner} />}
      </body>
    </html>
  );
}
