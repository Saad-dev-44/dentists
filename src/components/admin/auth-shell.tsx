import Image from "next/image";

/** Split-screen layout shared by the login and first-run setup screens. */
export function AuthShell({
  title,
  intro,
  children,
  footer,
  quote = "“Un sourire, c'est une équipe.”",
}: {
  title: string;
  intro: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  quote?: string;
}) {
  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <Image src="/images/logo.png" alt="Dr. Akram Lefrarni" width={180} height={100} sizes="120px" className="h-16 w-auto" priority />
          <h1 className="mt-10 text-3xl font-extrabold tracking-tight">{title}</h1>
          <div className="mt-2 text-sm text-ink/50">{intro}</div>
          {children}
          {footer && <div className="mt-10 text-xs text-ink/40">{footer}</div>}
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-brand-950 lg:block">
        <Image src="/images/team.jpg" alt="" fill className="object-cover opacity-60" sizes="50vw" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-14 text-white">
          <p className="font-serif text-4xl leading-tight italic">{quote}</p>
          <p className="mt-4 text-sm text-white/60">Agenda · Patients · Messages · Site web — au même endroit.</p>
        </div>
      </div>
    </div>
  );
}
