"use client";

import { useActionState, useState } from "react";
import { Check, Eye, EyeOff, KeyRound, Loader2, Lock, Mail, Phone, Sparkles, User } from "lucide-react";
import { completeSetup } from "@/lib/actions/setup";
import { cn } from "@/lib/utils";
import { keepValues } from "@/lib/submit";

const RULES = [
  { label: "10 caractères minimum", test: (p: string) => p.length >= 10 },
  { label: "Une majuscule", test: (p: string) => /[A-Z]/.test(p) },
  { label: "Une minuscule", test: (p: string) => /[a-z]/.test(p) },
  { label: "Un chiffre", test: (p: string) => /\d/.test(p) },
];

function IconInput({ icon: Icon, className, ...props }: React.ComponentProps<"input"> & { icon: typeof Mail }) {
  return (
    <span className="relative block">
      <Icon className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
      <input {...props} className={cn("field ps-10", className)} />
    </span>
  );
}

export function SetupForm({ keyRequired }: { keyRequired: boolean }) {
  const [state, action, pending] = useActionState(completeSetup, null);
  const [show, setShow] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm.length > 0 && confirm !== password;

  return (
    <form onSubmit={keepValues(action)} className="mt-8 space-y-4">
      {keyRequired && (
        <label className="block">
          <span className="label">Code d&apos;installation</span>
          <IconInput icon={KeyRound} name="setupKey" type="password" required autoComplete="off" placeholder="Défini dans SETUP_KEY" />
        </label>
      )}
      <label className="block">
        <span className="label">Nom complet</span>
        <IconInput icon={User} name="name" required minLength={2} defaultValue="Dr. Akram Lefrarni" autoComplete="name" />
      </label>
      <label className="block">
        <span className="label">E-mail de connexion</span>
        <IconInput icon={Mail} name="email" type="email" required autoComplete="username" placeholder="nom@cabinet.ma" />
      </label>
      <label className="block">
        <span className="label">
          Téléphone <span className="font-normal text-ink/40">(optionnel)</span>
        </span>
        <IconInput icon={Phone} name="phone" type="tel" autoComplete="tel" placeholder="06 …" />
      </label>
      <label className="block">
        <span className="label">Mot de passe</span>
        <span className="relative block">
          <Lock className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
          <input
            name="password"
            type={show ? "text" : "password"}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field ps-10 pe-11"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute end-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink/40 hover:text-ink"
            aria-label="Afficher le mot de passe"
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </span>
      </label>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        {RULES.map((r) => {
          const ok = r.test(password);
          return (
            <li key={r.label} className={cn("flex items-center gap-1.5 text-xs transition", ok ? "text-emerald-600" : "text-ink/40")}>
              <span className={cn("flex size-4 items-center justify-center rounded-full", ok ? "bg-emerald-100" : "bg-ink/5")}>
                <Check className={cn("size-3", !ok && "opacity-0")} />
              </span>
              {r.label}
            </li>
          );
        })}
      </ul>
      <label className="block">
        <span className="label">Confirmer le mot de passe</span>
        <IconInput
          icon={Lock}
          name="confirm"
          type={show ? "text" : "password"}
          required
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={cn(mismatch && "border-accent-400")}
        />
        {mismatch && <span className="mt-1 block text-xs text-accent-600">Les mots de passe ne correspondent pas.</span>}
      </label>

      <div className="flex gap-3 rounded-2xl bg-brand-50 p-4 text-xs leading-relaxed text-brand-900/80">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-brand-600" />
        <p>
          Le contenu du site (soins, galerie, avis, horaires, adresse) sera installé automatiquement. Tout reste modifiable ensuite depuis
          l&apos;espace admin.
        </p>
      </div>

      {state?.error && <p className="rounded-xl bg-accent-50 px-3.5 py-2.5 text-sm font-medium text-accent-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-3 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />} {pending ? "Installation…" : "Créer le compte et démarrer"}
      </button>
    </form>
  );
}
