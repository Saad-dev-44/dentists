import { getDictionary, type Locale } from "@/lib/i18n";
import { Reveal } from "./reveal";

export function ProcessSteps({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {t.services.steps.map((s, i) => (
        <Reveal key={s.title} delay={i * 0.06}>
          <div className="relative h-full overflow-hidden rounded-4xl border border-white/10 bg-white/5 p-7">
            <span className="font-serif text-6xl text-brand-300/80 italic">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-6 text-lg font-extrabold text-white">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/60">{s.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
