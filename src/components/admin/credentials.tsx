"use client";

import { useActionState, useState } from "react";
import { Check, Copy, Eye, EyeOff, KeyRound, Loader2, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { keepValues } from "@/lib/submit";
import { FormMessage, FormPending, SubmitButton } from "./action-form";
import { buttonClass } from "./ui";

type Result = { ok: boolean; message?: string; error?: string; data?: Record<string, unknown> } | null;

function CredentialBox({ email, password, temporary = true }: { email: string; password: string; temporary?: boolean }) {
  const [copied, setCopied] = useState(false);
  const label = temporary ? "Mot de passe temporaire" : "Mot de passe";
  const text = `Espace cabinet : ${typeof window !== "undefined" ? window.location.origin : ""}/admin/login\nE-mail : ${email}\n${label} : ${password}`;
  return (
    <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
      <p className="font-mono">{email}</p>
      <p className="mt-1 font-mono text-lg font-bold tracking-wider">{password}</p>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(text);
          setCopied(true);
        }}
        className={cn(buttonClass("secondary", "sm"), "mt-3")}
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copié" : "Copier les identifiants"}
      </button>
    </div>
  );
}

/** Create-user form that reveals the generated temporary password once. */
export function CreateUserForm({ action, children }: { action: (p: Result, f: FormData) => Promise<Result>; children: React.ReactNode }) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <FormPending value={pending}>
      <form onSubmit={keepValues(formAction)} className="space-y-4 p-5" key={state?.ok ? String(state.data?.email) : "form"}>
        {children}
        <SubmitButton variant="brand" className="w-full">Créer le compte</SubmitButton>
        <FormMessage state={state} />
        {state?.ok && state.data && (
          <CredentialBox email={String(state.data.email)} password={String(state.data.password)} temporary={Boolean(state.data.temporary)} />
        )}
      </form>
    </FormPending>
  );
}

function randomPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(9));
  let out = "";
  for (const b of bytes) out += chars[b % chars.length];
  return `${out}-Aa${(bytes[0]! % 90) + 10}`;
}

/** Password chosen by the owner, or left empty to let the server generate one. */
export function PasswordField() {
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-2">
      <label className="block">
        <span className="label">Mot de passe</span>
        <span className="relative block">
          <input
            name="password"
            type={show ? "text" : "password"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="new-password"
            placeholder="Vide = généré automatiquement"
            className="field pe-20 font-mono placeholder:font-sans"
          />
          <span className="absolute end-1.5 top-1/2 flex -translate-y-1/2 gap-0.5">
            <button type="button" onClick={() => setShow((v) => !v)} className="flex size-8 items-center justify-center rounded-lg text-ink/40 hover:bg-ink/5 hover:text-ink" aria-label="Afficher">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setValue(randomPassword());
                setShow(true);
              }}
              className="flex size-8 items-center justify-center rounded-lg text-ink/40 hover:bg-ink/5 hover:text-brand-600"
              aria-label="Générer un mot de passe"
              title="Générer"
            >
              <Wand2 className="size-4" />
            </button>
          </span>
        </span>
        <span className="mt-1 block text-xs text-ink/40">10 caractères min., avec majuscule, minuscule et chiffre.</span>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="mustChange" defaultChecked className="mt-0.5 size-4 accent-brand-500" />
        <span>
          <span className="font-semibold">Changer à la première connexion</span>
          <span className="block text-xs text-ink/45">Recommandé : le membre choisit son propre mot de passe.</span>
        </span>
      </label>
    </div>
  );
}

export function ResetPasswordButton({ action }: { action: () => Promise<Result> }) {
  const [state, formAction, pending] = useActionState(async () => action(), null);
  return (
    <form action={formAction}>
      <button
        type="submit"
        disabled={pending}
        onClick={(e) => {
          if (!confirm("Générer un nouveau mot de passe temporaire ? L'utilisateur sera déconnecté.")) e.preventDefault();
        }}
        className={buttonClass("secondary", "sm")}
      >
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <KeyRound className="size-3.5" />} Réinitialiser le mot de passe
      </button>
      {state && !state.ok && <FormMessage state={state} />}
      {state?.ok && state.data && <CredentialBox email={String(state.data.email)} password={String(state.data.password)} />}
    </form>
  );
}
