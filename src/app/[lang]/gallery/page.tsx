import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { PageHero } from "@/components/site/page-hero";
import { GallerySection } from "@/components/site/gallery-section";
import { CtaBand } from "@/components/site/cta-band";

export async function generateMetadata({ params }: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: t.nav.gallery, description: t.gallery.subtitle, alternates: { canonical: `/${lang}/gallery` } };
}

export default async function GalleryPage({ params }: PageProps<"/[lang]/gallery">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero eyebrow={t.gallery.eyebrow} title={t.gallery.title} subtitle={t.gallery.subtitle} />
      <section className="container-x pb-12">
        <GallerySection locale={lang} />
      </section>
      <CtaBand locale={lang} />
    </>
  );
}
