import { Reveal } from "./reveal";

export function PageHero({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden pt-32 pb-12 sm:pt-40 sm:pb-16">
      <div className="grid-lines mask-fade-b absolute inset-0 -z-10 opacity-60" />
      <div className="absolute -top-40 start-1/3 -z-10 size-[30rem] bg-radial-[closest-side] from-brand-200/50 from-25% to-transparent" />
      <div className="container-x">
        <Reveal now>
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="h-display mt-5 max-w-4xl">{title}</h1>
          {subtitle && <p className="lead mt-5 max-w-2xl">{subtitle}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
