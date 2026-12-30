import type { Metadata } from "next";
import Gallery from "@/components/Gallery";
import { PageHero } from "@/components/ui";
import { loadContent } from "@/lib/content";
import { alternatesFor, localize } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  const { lang, t } = await loadContent(params);
  return { title: t.galleryPage.metaTitle, description: t.galleryPage.hero.text, alternates: alternatesFor(lang, "/gallery") };
}

export default async function GalleryPage({ params }: PageProps<"/[lang]/gallery">) {
  const { lang, t } = await loadContent(params);
  const { galleryAlbums, galleryPage } = t;
  const { hero } = galleryPage;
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
          albums={galleryAlbums}
          text={{ allPhotos: galleryPage.allPhotos, close: galleryPage.close, previous: galleryPage.previous, next: galleryPage.next }}
          rtl={lang === "ur"}
        />
      </section>
    </>
  );
}
