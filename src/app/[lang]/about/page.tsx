import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { PageHero } from "@/components/site/page-hero";
import { AboutSection } from "@/components/site/about-section";
import { VisitSection } from "@/components/site/visit-section";
import { CtaBand } from "@/components/site/cta-band";
import { Reveal } from "@/components/site/reveal";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: t.nav.about, description: t.about.p1, alternates: { canonical: `/${lang}/about` } };
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero eyebrow={t.about.eyebrow} title={t.about.title} subtitle={t.about.p1}>
        <Reveal delay={0.1}>
          <div className="relative mt-12 aspect-[16/8] overflow-hidden rounded-5xl shadow-lift">
            <Image src="/images/team.jpg" alt={t.about.teamCaption} fill priority sizes="100vw" className="object-cover object-[50%_35%]" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/60 to-transparent" />
            <p className="absolute start-8 bottom-6 text-lg font-bold text-white">{t.about.teamCaption}</p>
          </div>
        </Reveal>
      </PageHero>
      <section className="container-x py-16 sm:py-24">
        <AboutSection locale={lang} full />
      </section>
      <section className="container-x pb-8">
        <VisitSection locale={lang} />
      </section>
      <CtaBand locale={lang} />
    </>
  );
}
