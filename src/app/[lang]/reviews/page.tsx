import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { getReviews, getSettings } from "@/lib/content";
import { PageHero } from "@/components/site/page-hero";
import { ReviewsGrid } from "@/components/site/reviews";
import { GoogleIcon, Stars } from "@/components/site/icons";
import { CtaBand } from "@/components/site/cta-band";
import { Reveal } from "@/components/site/reveal";

export async function generateMetadata({ params }: PageProps<"/[lang]/reviews">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return { title: t.nav.reviews, description: t.reviews.subtitle, alternates: { canonical: `/${lang}/reviews` } };
}

export default async function ReviewsPage({ params }: PageProps<"/[lang]/reviews">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [reviews, settings] = await Promise.all([getReviews(), getSettings()]);
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 5;
  return (
    <>
      <PageHero eyebrow={t.reviews.eyebrow} title={t.reviews.title} subtitle={t.reviews.subtitle}>
        <Reveal delay={0.1}>
          <div className="mt-10 inline-flex flex-wrap items-center gap-5 rounded-4xl bg-white p-5 pe-7 shadow-soft">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-mist">
              <GoogleIcon className="size-7" />
            </span>
            <div>
              <p className="flex items-center gap-3 text-3xl font-extrabold">
                {avg.toFixed(1)} <Stars rating={Math.round(avg)} />
              </p>
              <p className="text-sm text-ink/50">{reviews.length} · {t.reviews.source.GOOGLE}</p>
            </div>
            {settings.mapsUrl && (
              <a href={settings.mapsUrl} target="_blank" rel="noopener" className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-brand-600">
                {t.reviews.leaveReview}
              </a>
            )}
          </div>
        </Reveal>
      </PageHero>
      <section className="container-x pb-12">
        <ReviewsGrid locale={lang} />
      </section>
      <CtaBand locale={lang} />
    </>
  );
}
