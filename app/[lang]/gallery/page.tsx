import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
import { PageHero } from "@/components/ui";
import { loadAlt, loadContent } from "@/lib/content";
import { imageSrc } from "@/lib/content/editable";
import { pageMeta } from "@/lib/content/seo";
import { localize } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  const { lang, t } = await loadContent(params);
  return pageMeta(lang, t, "gallery", { title: t.galleryPage.metaTitle, description: t.galleryPage.hero.text });
}

export default async function GalleryPage({ params }: PageProps<"/[lang]/gallery">) {
  const { lang, t } = await loadContent(params);
  const alt = await loadAlt(lang);
  const { galleryAlbums, galleryPage } = t;
  const { hero } = galleryPage;
  // en.ts / ur.ts mein chhota naam ("tour1") bhi chalta hai: yahan poora pata ban jata hai
  const albums = galleryAlbums.map((a) => ({ ...a, images: a.images.map(imageSrc) }));
  const alts = Object.fromEntries(albums.flatMap((a) => a.images.map((src) => [src, alt(src, a.title)])).reverse());
  return (
    <>
      <PageHero
        title={hero.title}
        highlight={hero.highlight}
        badge={hero.badge}
        text={hero.text}
        image={hero.image}
        crumb={galleryPage.metaTitle}
        homeLabel={t.nav[0].label}
        homeHref={localize(lang, "/")}
      />
      <section className="container-x py-16">
        <Gallery
          albums={albums}
          alts={alts}
          text={{ allPhotos: galleryPage.allPhotos, close: galleryPage.close, previous: galleryPage.previous, next: galleryPage.next }}
          rtl={lang === "ur"}
        />
      </section>
    </>
  );
}
