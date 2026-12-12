import Image from "next/image";
import { Check, Ear, Crosshair, Armchair } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";
import { Reveal } from "./reveal";

const PILLAR_ICONS = [Ear, Crosshair, Armchair];

export function AboutSection({ locale, full = false }: { locale: Locale; full?: boolean }) {
  const t = getDictionary(locale);
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
      <Reveal className="relative">
        <div className="relative aspect-[4/4.4] overflow-hidden rounded-5xl shadow-lift">
          <Image src="/images/prosthesis.jpg" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="absolute -end-4 -bottom-6 w-1/2 overflow-hidden rounded-4xl border-[6px] border-sand shadow-lift sm:-end-8">
          <div className="relative aspect-[4/3]">
            <Image src="/images/cases/case-06.jpg" alt="" fill sizes="25vw" className="object-cover" />
          </div>
        </div>
      </Reveal>
      <div>
        <Reveal>
          <span className="eyebrow">{t.about.eyebrow}</span>
          <h2 className="h-section mt-4">{t.about.title}</h2>
        </Reveal>
        <Reveal delay={0.05}>
          <p className="lead mt-6">{t.about.p1}</p>
          {full && <p className="lead mt-4">{t.about.p2}</p>}
        </Reveal>
        <Reveal delay={0.1}>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {t.about.points.map((p) => (
              <li key={p} className="flex gap-3 rounded-2xl bg-white p-4 text-sm font-semibold shadow-soft">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      {full && (
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
          {t.about.pillars.map((p, i) => {
            const Icon = PILLAR_ICONS[i]!;
            return (
              <Reveal key={p.title} delay={i * 0.06}>
                <div className="card h-full p-7">
                  <Icon className="size-7 text-brand-500" strokeWidth={1.6} />
                  <h3 className="mt-6 text-lg font-extrabold">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{p.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
