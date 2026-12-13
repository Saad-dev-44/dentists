import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";
import { getOpeningHours, getSettings } from "@/lib/content";
import { getDictionary, pick, type Locale } from "@/lib/i18n";
import { telHref, whatsappLink } from "@/lib/utils";
import { HoursList } from "./hours-list";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "./icons";
import { CopyrightYear } from "./copyright-year";

export async function Footer({ locale }: { locale: Locale }) {
  const [settings, hours] = await Promise.all([getSettings(), getOpeningHours()]);
  const t = getDictionary(locale);
  const links = [
    { href: `/${locale}`, label: t.nav.home },
    { href: `/${locale}/services`, label: t.nav.services },
    { href: `/${locale}/about`, label: t.nav.about },
    { href: `/${locale}/gallery`, label: t.nav.gallery },
    { href: `/${locale}/reviews`, label: t.nav.reviews },
    { href: `/${locale}/contact`, label: t.nav.contact },
    { href: `/${locale}/booking`, label: t.nav.book },
  ];
  return (
    <footer className="relative overflow-hidden bg-ink pb-28 text-white lg:pb-10">
      <div className="pointer-events-none absolute -top-40 start-1/2 h-80 w-[60rem] -translate-x-1/2 bg-radial-[closest-side] from-brand-500/20 from-25% to-transparent rtl:translate-x-1/2" />
      <div className="container-x relative grid gap-12 pt-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="inline-flex rounded-3xl bg-white p-4">
            <Image src="/images/logo.png" alt={settings.clinicName} width={180} height={100} sizes="110px" className="h-14 w-auto" />
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">{t.footer.tagline}</p>
          <div className="mt-6 flex gap-2">
            {settings.instagram && (
              <a href={`https://www.instagram.com/${settings.instagram}/`} target="_blank" rel="noopener" className="flex size-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="Instagram">
                <InstagramIcon className="size-4" />
              </a>
            )}
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noopener" className="flex size-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="Facebook">
                <FacebookIcon className="size-4" />
              </a>
            )}
            {settings.whatsapp && (
              <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener" className="flex size-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="WhatsApp">
                <WhatsAppIcon className="size-4" />
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-bold tracking-widest text-white/40 uppercase">{t.footer.explore}</h3>
          <ul className="mt-5 space-y-2.5 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/70 transition hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold tracking-widest text-white/40 uppercase">{t.footer.visit}</h3>
          <ul className="mt-5 space-y-4 text-sm text-white/70">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-400" />
              <span>{pick(settings, "address", locale)}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-brand-400" />
              <a href={telHref(settings.phone)} className="hover:text-white" dir="ltr">{settings.phone}</a>
            </li>
            {settings.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <a href={`mailto:${settings.email}`} className="hover:text-white">{settings.email}</a>
              </li>
            )}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-xs font-bold tracking-widest text-white/40 uppercase">{t.hours.title}</h3>
          <div className="mt-3">
            <HoursList hours={hours} dict={t.hours} invert />
          </div>
        </div>
      </div>

      <div className="container-x relative mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
        <p>
          © <CopyrightYear /> {settings.clinicName}. {t.footer.rights}
        </p>
        <div className="flex gap-5">
          <Link href={`/${locale}/privacy`} className="hover:text-white">{t.footer.privacy}</Link>
          <Link href="/admin" className="hover:text-white" prefetch={false}>{t.footer.staff}</Link>
        </div>
      </div>
    </footer>
  );
}
