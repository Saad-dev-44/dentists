import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Syringe } from "lucide-react";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n";
import { Hero } from "@/components/site/hero";
import { ServicesMarquee } from "@/components/site/services-marquee";
import { ServicesGrid } from "@/components/site/services-grid";
import { SectionHeading } from "@/components/site/section-heading";
import { GallerySection } from "@/components/site/gallery-section";
import { AboutSection } from "@/components/site/about-section";
import { ProcessSteps } from "@/components/site/process-steps";
import { ReviewsMarquee } from "@/components/site/reviews";
import { VisitSection } from "@/components/site/visit-section";
import { CtaBand } from "@/components/site/cta-band";
import { Reveal } from "@/components/site/reveal";

const HIGHLIGHT_ICONS = [Syringe, Sparkles, ShieldCheck];

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <>
      <Hero locale={lang} />
      <ServicesMarquee locale={lang} />

      {/* Highlights */}
      <section className="container-x py-20 sm:py-24">
        <div className="grid gap-4 md:grid-cols-3">
          {t.highlights.map((h, i) => {
            const Icon = HIGHLIGHT_ICONS[i]!;
            return (
              <Reveal key={h.title} delay={i * 0.06}>
                <div className="group flex h-full gap-5 rounded-4xl p-6 transition hover:bg-white hover:shadow-soft">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-50 text-accent-500 transition group-hover:bg-accent-500 group-hover:text-white">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-extrabold">{h.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{h.text}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Services */}
      <section className="container-x pb-20 sm:pb-28">
        <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading eyebrow={t.services.eyebrow} title={t.services.title} subtitle={t.services.subtitle} />
          <Reveal>
            <Link href={`/${lang}/services`} className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-3 text-sm font-bold shadow-soft hover:border-brand-300">
              {t.common.seeAll} <ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100" />
            </Link>
          </Reveal>
        </div>
        <ServicesGrid locale={lang} limit={6} />
      </section>

      {/* Results */}
      <section className="overflow-hidden bg-white py-20 sm:py-28">
        <div className="container-x">
          <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading eyebrow={t.gallery.eyebrow} title={t.gallery.title} subtitle={t.gallery.subtitle} />
            <Reveal>
              <Link href={`/${lang}/gallery`} className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-brand-600">
                {t.common.seeAll} <ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100" />
              </Link>
            </Reveal>
          </div>
          <GallerySection locale={lang} variant="rail" />
        </div>
      </section>

      {/* About */}
      <section className="container-x py-20 sm:py-28">
        <AboutSection locale={lang} />
      </section>

      {/* Process */}
      <section className="noise relative overflow-hidden bg-ink py-20 sm:py-28">
        <div className="absolute -top-32 end-0 size-[30rem] bg-radial-[closest-side] from-brand-500/20 from-25% to-transparent" />
        <div className="container-x relative">
          <SectionHeading eyebrow={t.services.eyebrow} title={t.services.whyTitle} invert className="mb-12" />
          <ProcessSteps locale={lang} />
        </div>
      </section>

      {/* Reviews */}
      <section className="py-20 sm:py-28">
        <div className="container-x mb-12">
          <SectionHeading eyebrow={t.reviews.eyebrow} title={t.reviews.title} subtitle={t.reviews.subtitle} align="center" />
        </div>
        <ReviewsMarquee locale={lang} />
      </section>

      {/* Visit */}
      <section className="container-x pb-8">
        <SectionHeading eyebrow={t.contact.eyebrow} title={t.contact.title} subtitle={t.contact.subtitle} className="mb-12" />
        <VisitSection locale={lang} />
      </section>

      <CtaBand locale={lang} />
    </>
  );
}
