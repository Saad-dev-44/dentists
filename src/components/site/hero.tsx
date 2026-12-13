import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarCheck, Phone, ScanLine, Siren } from "lucide-react";
import { getOpeningHours, getReviews, getSettings } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/i18n";
import { telHref } from "@/lib/utils";
import { GoogleIcon, Stars } from "./icons";
import { OpenStatus } from "./open-status";
import { Reveal } from "./reveal";

export async function Hero({ locale }: { locale: Locale }) {
  const [settings, hours, reviews] = await Promise.all([getSettings(), getOpeningHours(), getReviews()]);
  const t = getDictionary(locale);
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 5;

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-36 lg:pb-24">
      {/* ambient background */}
      <div className="grid-lines mask-fade-b absolute inset-0 -z-10 opacity-70" />
      <div className="absolute -top-32 -start-40 -z-10 size-[36rem] bg-radial-[closest-side] from-brand-200/50 from-25% to-transparent" />
      <div className="absolute top-40 -end-40 -z-10 size-[28rem] bg-radial-[closest-side] from-accent-100/70 from-25% to-transparent" />

      <div className="container-x grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <Reveal now>
            <span className="eyebrow">
              <span className="size-1.5 rounded-full bg-accent-500" />
              {t.hero.eyebrow}
            </span>
          </Reveal>
          <Reveal now delay={0.05}>
            <h1 className="h-display mt-6">
              {t.hero.titleA}{" "}
              <span className="serif-accent bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">{t.hero.titleB}</span>
            </h1>
          </Reveal>
          <Reveal now delay={0.1}>
            <p className="lead mt-6 max-w-xl">{t.hero.subtitle}</p>
          </Reveal>
          <Reveal now delay={0.15}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/${locale}/booking`}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-7 py-4 text-base font-bold text-white shadow-glow transition hover:bg-brand-600"
              >
                <CalendarCheck className="size-5" />
                {t.hero.ctaBook}
                <ArrowUpRight className="size-4 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
              </Link>
              <a
                href={telHref(settings.phone)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-white px-7 py-4 text-base font-bold text-ink shadow-soft transition hover:border-brand-300"
              >
                <Phone className="size-4 text-brand-500" />
                <span dir="ltr">{settings.phone}</span>
              </a>
            </div>
          </Reveal>
          <Reveal now delay={0.2}>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-white shadow-soft">
                  <GoogleIcon className="size-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-extrabold">{avg.toFixed(1)}</span>
                    <Stars rating={Math.round(avg)} />
                  </div>
                  <p className="text-xs text-ink-soft">{t.hero.ratingNote}</p>
                </div>
              </div>
              <div className="h-10 w-px bg-ink/10 max-sm:hidden" />
              <OpenStatus
                hours={hours}
                labels={{ openNow: t.common.openNow, closedNow: t.common.closedNow, opensAt: t.common.opensAt, closesAt: t.common.closesAt }}
              />
            </div>
          </Reveal>
        </div>

        <div className="relative lg:col-span-6">
          <div>
            <div className="relative">
              <div className="relative aspect-[4/3.4] overflow-hidden rounded-5xl bg-brand-100 shadow-lift sm:aspect-[4/3.2]">
                <Image
                  src="/images/team.jpg"
                  alt={t.about.teamCaption}
                  fill
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover object-[50%_30%]"
                />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/50 to-transparent" />
                              </div>

              {/* floating cards */}
              <div className="glass absolute -start-5 bottom-16 hidden animate-float items-center gap-3 rounded-2xl p-3 pe-5 shadow-lift sm:flex">
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent-50 text-accent-500">
                  <Siren className="size-5" />
                </span>
                <span className="text-sm font-bold">{t.hero.chipB}</span>
              </div>
              <div className="glass absolute -end-4 -top-5 hidden items-center gap-3 rounded-2xl p-3 pe-5 shadow-lift [animation-delay:1.5s] sm:flex sm:animate-float">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <ScanLine className="size-5" />
                </span>
                <span className="text-sm font-bold">{t.hero.chipC}</span>
              </div>
              <Link
                href={`/${locale}/booking`}
                className="absolute -bottom-6 end-6 flex items-center gap-3 rounded-2xl bg-ink p-3 pe-5 text-white shadow-lift transition hover:bg-brand-600"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/10">
                  <CalendarCheck className="size-5" />
                </span>
                <span className="text-sm font-bold">{t.hero.chipA}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
