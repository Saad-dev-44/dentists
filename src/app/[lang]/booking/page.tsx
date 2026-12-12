import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, pick } from "@/lib/i18n";
import { getServices, getSettings } from "@/lib/content";
import { PageHero } from "@/components/site/page-hero";
import { BookingWizard } from "@/components/site/booking-wizard";

export async function generateMetadata({ params }: PageProps<"/[lang]/booking">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: t.nav.book, description: t.booking.subtitle, alternates: { canonical: `/${lang}/booking` } };
}

export default async function BookingPage({ params }: PageProps<"/[lang]/booking">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  const list = services
    .filter((s) => s.bookable)
    .map((s) => ({ id: s.id, slug: s.slug, name: pick(s, "name", lang), duration: s.durationMin, icon: s.icon }));

  return (
    <>
      <PageHero eyebrow={t.booking.eyebrow} title={t.booking.title} subtitle={t.booking.subtitle} />
      <section className="container-x pb-24">
        <BookingWizard locale={lang} services={list} t={t.booking} phone={settings.phone} />
      </section>
    </>
  );
}
