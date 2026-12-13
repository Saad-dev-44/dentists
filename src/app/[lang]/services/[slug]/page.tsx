import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarCheck, Clock, Phone } from "lucide-react";
import { getGallery, getServices, getSettings } from "@/lib/content";
import { DEFAULT_SERVICES } from "@/lib/setup/defaults";
import { getDictionary, hasLocale, locales, pick } from "@/lib/i18n";
import { telHref } from "@/lib/utils";
import { ServiceIcon } from "@/components/site/icons";
import { Reveal } from "@/components/site/reveal";
import { CtaBand } from "@/components/site/cta-band";

export async function generateStaticParams() {
  const services = await getServices();
  // First deploy: the database is still empty until the setup screen runs.
  const slugs = services.length ? services.map((s) => s.slug) : DEFAULT_SERVICES.map((s) => s.slug);
  return locales.flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

async function load(slug: string) {
  const services = await getServices();
  return { service: services.find((s) => s.slug === slug), services };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const { service } = await load(slug);
  if (!service) return {};
  return {
    title: pick(service, "name", lang),
    description: pick(service, "summary", lang),
    alternates: { canonical: `/${lang}/services/${slug}` },
  };
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const { service, services } = await load(slug);
  if (!service) notFound();
  const [settings, gallery] = await Promise.all([getSettings(), getGallery()]);
  const t = getDictionary(lang);
  const cases = gallery.filter((g) => g.serviceId === service.id).slice(0, 3);
  const others = services.filter((s) => s.id !== service.id).slice(0, 4);
  const body = pick(service, "body", lang).split(/\n{2,}/).filter(Boolean);

  return (
    <>
      <section className="relative isolate overflow-hidden pt-32 pb-16 sm:pt-40">
        <div className="grid-lines mask-fade-b absolute inset-0 -z-10 opacity-60" />
        <div className="absolute -top-40 end-0 -z-10 size-[30rem] bg-radial-[closest-side] from-brand-200/50 from-25% to-transparent" />
        <div className="container-x">
          <Link href={`/${lang}/services`} className="inline-flex items-center gap-2 text-sm font-bold text-ink/50 hover:text-ink">
            <ArrowLeft className="size-4 rtl:-scale-x-100" /> {t.nav.services}
          </Link>
          <div className="mt-8 grid gap-12 lg:grid-cols-12">
            <Reveal now className="lg:col-span-7">
              <span className="flex size-16 items-center justify-center rounded-3xl bg-white text-brand-600 shadow-soft">
                <ServiceIcon name={service.icon} className="size-7" strokeWidth={1.7} />
              </span>
              <h1 className="h-display mt-8">{pick(service, "name", lang)}</h1>
              <p className="lead mt-6 max-w-2xl text-xl">{pick(service, "summary", lang)}</p>
              <div className="mt-10 space-y-5 text-[17px] leading-relaxed text-ink/80">
                {body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Reveal>
            <Reveal now delay={0.08} className="lg:col-span-5">
              <div className="card sticky top-28 p-7">
                <p className="flex items-center gap-2 text-sm text-ink/50">
                  <Clock className="size-4" /> {t.services.duration}
                </p>
                <p className="mt-1 text-3xl font-extrabold">~{service.durationMin} {t.common.minutes}</p>
                <div className="mt-6 flex flex-col gap-3">
                  {service.bookable && (
                    <Link href={`/${lang}/booking?service=${service.slug}`} className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-4 font-bold text-white shadow-glow hover:bg-brand-600">
                      <CalendarCheck className="size-5" /> {t.services.bookThis}
                    </Link>
                  )}
                  <a href={telHref(settings.phone)} className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 px-6 py-4 font-bold hover:border-brand-300">
                    <Phone className="size-4" /> <span dir="ltr">{settings.phone}</span>
                  </a>
                </div>
                {cases.length > 0 && (
                  <div className="mt-8 grid grid-cols-3 gap-2">
                    {cases.map((c) => (
                      <Link key={c.id} href={`/${lang}/gallery`} className="relative aspect-square overflow-hidden rounded-2xl">
                        <Image src={c.image} alt={pick(c, "title", lang)} fill sizes="120px" className="object-cover transition hover:scale-105" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <h2 className="text-2xl font-extrabold">{t.services.otherServices}</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((s) => (
            <Link key={s.id} href={`/${lang}/services/${s.slug}`} className="group flex items-center gap-4 rounded-3xl bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <ServiceIcon name={s.icon} className="size-5" />
              </span>
              <span className="flex-1 font-bold">{pick(s, "name", lang)}</span>
              <ArrowUpRight className="size-4 text-ink/30 transition group-hover:text-ink rtl:-scale-x-100" />
            </Link>
          ))}
        </div>
      </section>
      <CtaBand locale={lang} />
    </>
  );
}
