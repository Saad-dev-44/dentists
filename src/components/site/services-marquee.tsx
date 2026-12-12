import { getServices } from "@/lib/content";
import { pick, type Locale } from "@/lib/i18n";
import { ServiceIcon } from "./icons";

export async function ServicesMarquee({ locale }: { locale: Locale }) {
  const services = await getServices();
  const items = [...services, ...services];
  return (
    <div className="mask-fade-x overflow-hidden border-y border-ink/5 bg-white py-5" dir="ltr">
      <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
        {items.map((s, i) => (
          <span key={i} className="flex items-center gap-3 text-lg font-bold whitespace-nowrap text-ink/70">
            <ServiceIcon name={s.icon} className="size-5 text-brand-500" />
            {pick(s, "name", locale)}
            <span className="ms-7 size-1.5 rounded-full bg-accent-500/60" />
          </span>
        ))}
      </div>
    </div>
  );
}
