import { Mail, MapPin, Navigation, Phone } from "lucide-react";
import { getOpeningHours, getSettings } from "@/lib/content";
import { getDictionary, pick, type Locale } from "@/lib/i18n";
import { telHref, whatsappLink } from "@/lib/utils";
import { HoursList } from "./hours-list";
import { InstagramIcon, WhatsAppIcon } from "./icons";
import { OpenStatus } from "./open-status";
import { Reveal } from "./reveal";

export async function VisitSection({ locale }: { locale: Locale }) {
  const [s, hours] = await Promise.all([getSettings(), getOpeningHours()]);
  const t = getDictionary(locale);
  const mapQuery = encodeURIComponent("Cabinet Dentaire Dr. Akram Lefrarni Oujda");
  const directions = s.mapsUrl || `https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`;

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Reveal className="lg:col-span-3">
        <div className="relative h-full min-h-[22rem] overflow-hidden rounded-4xl border border-ink/5 bg-mist shadow-soft">
          <iframe
            title="Google Maps"
            src={`https://www.google.com/maps?q=${mapQuery}&z=16&output=embed&hl=${locale}`}
            className="absolute inset-0 size-full grayscale-[30%]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a
            href={directions}
            target="_blank"
            rel="noopener"
            className="absolute end-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white shadow-lift transition hover:bg-brand-600"
          >
            <Navigation className="size-4" /> {t.common.directions}
          </a>
        </div>
      </Reveal>
      <Reveal delay={0.08} className="lg:col-span-2">
        <div className="card flex h-full flex-col p-7">
          <OpenStatus hours={hours} labels={{ openNow: t.common.openNow, closedNow: t.common.closedNow, opensAt: t.common.opensAt, closesAt: t.common.closesAt }} />
          <ul className="mt-6 space-y-5 text-sm">
            <li className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><MapPin className="size-5" /></span>
              <span>
                <span className="block text-xs font-semibold text-ink/40">{t.contact.address}</span>
                <span className="font-semibold">{pick(s, "address", locale)}</span>
              </span>
            </li>
            <li className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Phone className="size-5" /></span>
              <span>
                <span className="block text-xs font-semibold text-ink/40">{t.contact.phone}</span>
                <a href={telHref(s.phone)} className="font-semibold hover:text-brand-600" dir="ltr">{s.phone}</a>
              </span>
            </li>
            {s.email && (
              <li className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Mail className="size-5" /></span>
                <span>
                  <span className="block text-xs font-semibold text-ink/40">{t.contact.email}</span>
                  <a href={`mailto:${s.email}`} className="font-semibold hover:text-brand-600">{s.email}</a>
                </span>
              </li>
            )}
          </ul>
          <div className="mt-6 border-t border-ink/5 pt-4">
            <p className="text-xs font-bold tracking-widest text-ink/40 uppercase">{t.hours.title}</p>
            <HoursList hours={hours} dict={t.hours} />
          </div>
          <div className="mt-auto flex gap-2 pt-6">
            {s.whatsapp && (
              <a href={whatsappLink(s.whatsapp)} target="_blank" rel="noopener" className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-bold text-white">
                <WhatsAppIcon className="size-4" /> {t.common.whatsapp}
              </a>
            )}
            {s.instagram && (
              <a href={`https://www.instagram.com/${s.instagram}/`} target="_blank" rel="noopener" className="flex flex-1 items-center justify-center gap-2 rounded-full border border-ink/10 py-3 text-sm font-bold hover:border-brand-300">
                <InstagramIcon className="size-4" /> @{s.instagram}
              </a>
            )}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
