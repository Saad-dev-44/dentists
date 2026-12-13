import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { getServices } from "@/lib/content";
import { getDictionary, pick, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ServiceIcon } from "./icons";
import { Reveal } from "./reveal";

export async function ServicesGrid({ locale, limit }: { locale: Locale; limit?: number }) {
  const all = await getServices();
  const services = limit ? all.slice(0, limit) : all;
  const t = getDictionary(locale);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((s, i) => {
        const big = s.featured && i < 2;
        return (
          <Reveal key={s.id} delay={(i % 3) * 0.06} className={cn(big && "lg:row-span-1")}>
            <Link
              href={`/${locale}/services/${s.slug}`}
              className={cn(
                "group relative flex h-full flex-col overflow-hidden rounded-4xl border p-7 transition duration-500 hover:-translate-y-1 hover:shadow-lift",
                big ? "border-transparent bg-ink text-white" : "border-ink/5 bg-white shadow-soft",
              )}
            >
              {big && <div className="absolute -top-20 -end-20 size-64 bg-radial-[closest-side] from-brand-500/30 from-25% to-transparent transition group-hover:from-brand-400/40" />}
              <div className="relative flex items-start justify-between">
                <span
                  className={cn(
                    "flex size-14 items-center justify-center rounded-2xl transition duration-500 group-hover:scale-110",
                    big ? "bg-white/10 text-brand-300" : "bg-brand-50 text-brand-600",
                  )}
                >
                  <ServiceIcon name={s.icon} className="size-6" strokeWidth={1.8} />
                </span>
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full border transition duration-500 group-hover:rotate-45",
                    big ? "border-white/15 group-hover:bg-white group-hover:text-ink" : "border-ink/10 group-hover:bg-ink group-hover:text-white",
                  )}
                >
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>
              </div>
              <h3 className="relative mt-10 text-xl font-extrabold tracking-tight">{pick(s, "name", locale)}</h3>
              <p className={cn("relative mt-2 text-sm leading-relaxed", big ? "text-white/65" : "text-ink-soft")}>{pick(s, "summary", locale)}</p>
              <p className={cn("relative mt-auto flex items-center gap-1.5 pt-6 text-xs font-semibold", big ? "text-white/50" : "text-ink/40")}>
                <Clock className="size-3.5" /> ~{s.durationMin} {t.common.minutes}
              </p>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
