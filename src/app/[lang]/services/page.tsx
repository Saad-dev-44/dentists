import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { PageHero } from "@/components/site/page-hero";
import { ServicesGrid } from "@/components/site/services-grid";
import { SectionHeading } from "@/components/site/section-heading";
import { ProcessSteps } from "@/components/site/process-steps";
import { CtaBand } from "@/components/site/cta-band";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: t.nav.services, description: t.services.subtitle, alternates: { canonical: `/${lang}/services` } };
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero eyebrow={t.services.eyebrow} title={t.services.title} subtitle={t.services.subtitle} />
      <section className="container-x pb-20">
        <ServicesGrid locale={lang} />
      </section>
      <section className="noise relative overflow-hidden bg-ink py-20 sm:py-28">
        <div className="container-x relative">
          <SectionHeading eyebrow={t.services.eyebrow} title={t.services.whyTitle} invert className="mb-12" />
          <ProcessSteps locale={lang} />
        </div>
      </section>
      <CtaBand locale={lang} />
    </>
  );
}
