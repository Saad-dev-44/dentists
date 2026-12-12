import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "./login-form";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <div className="grid min-h-full lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <Image src="/images/logo.png" alt="Dr. Akram Lefrarni" width={1000} height={555} className="h-16 w-auto" priority />
          <h1 className="mt-10 text-3xl font-extrabold tracking-tight">Espace cabinet</h1>
          <p className="mt-2 text-sm text-ink/50">Connectez-vous avec votre compte personnel pour accéder à l&apos;agenda, aux patients et à la gestion du site.</p>
          <LoginForm />
          <p className="mt-10 text-xs text-ink/40">
            Accès réservé au personnel du cabinet. Toutes les connexions sont enregistrées.
          </p>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-brand-950 lg:block">
        <Image src="/images/team.jpg" alt="" fill className="object-cover opacity-60" sizes="50vw" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-14 text-white">
          <p className="font-serif text-4xl leading-tight italic">“Un sourire, c&apos;est une équipe.”</p>
          <p className="mt-4 text-sm text-white/60">Agenda · Patients · Messages · Site web — au même endroit.</p>
        </div>
      </div>
    </div>
  );
}
