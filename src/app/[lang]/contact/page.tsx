import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { PageHero } from "@/components/site/page-hero";
import { VisitSection } from "@/components/site/visit-section";
import { ContactForm } from "@/components/site/contact-form";
import { Reveal } from "@/components/site/reveal";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: t.nav.contact, description: t.contact.subtitle, alternates: { canonical: `/${lang}/contact` } };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero eyebrow={t.contact.eyebrow} title={t.contact.title} subtitle={t.contact.subtitle} />
      <section className="container-x pb-6">
        <VisitSection locale={lang} />
      </section>
      <section className="container-x py-12 sm:py-20">
        <Reveal>
          <div className="card grid gap-10 p-6 sm:p-10 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <h2 className="h-section text-3xl sm:text-4xl">{t.contact.formTitle}</h2>
              <p className="lead mt-4">{t.contact.subtitle}</p>
            </div>
            <div className="lg:col-span-3">
              <ContactForm t={t.contact} locale={lang} />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
