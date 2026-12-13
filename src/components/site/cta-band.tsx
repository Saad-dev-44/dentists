import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Phone } from "lucide-react";
import { getSettings } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/i18n";
import { telHref } from "@/lib/utils";
import { Reveal } from "./reveal";

export async function CtaBand({ locale }: { locale: Locale }) {
  const settings = await getSettings();
  const t = getDictionary(locale);
  return (
    <section className="container-x py-20 sm:py-28">
      <Reveal>
        <div className="noise relative isolate overflow-hidden rounded-5xl bg-brand-950 px-6 py-16 text-center sm:px-16 sm:py-24">
          <Image src="/images/cases/case-05.jpg" alt="" fill className="-z-20 object-cover opacity-25" sizes="100vw" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-950 via-brand-950/90 to-brand-700/70" />
          <div className="absolute -top-24 -end-24 -z-10 size-96 bg-radial-[closest-side] from-brand-400/30 from-25% to-transparent" />
          <h2 className="h-section mx-auto max-w-3xl text-white">{t.cta.title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">{t.cta.text}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href={`/${locale}/booking`} className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-base font-bold text-ink shadow-lift transition hover:bg-brand-50">
              {t.common.bookNow}
              <ArrowUpRight className="size-5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
            </Link>
            <a href={telHref(settings.phone)} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 text-base font-bold text-white transition hover:bg-white/10">
              <Phone className="size-4" /> <span dir="ltr">{settings.phone}</span>
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
