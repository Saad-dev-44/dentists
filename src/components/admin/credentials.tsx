"use client";

import { useActionState, useState } from "react";
import { Check, Copy, KeyRound, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { FormMessage, SubmitButton } from "./action-form";
import { buttonClass } from "./ui";

type Result = { ok: boolean; message?: string; error?: string; data?: Record<string, unknown> } | null;

function CredentialBox({ email, password }: { email: string; password: string }) {
  const [copied, setCopied] = useState(false);
  const text = `Espace cabinet : ${typeof window !== "undefined" ? window.location.origin : ""}/admin/login\nE-mail : ${email}\nMot de passe temporaire : ${password}`;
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
  const [state, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className="space-y-4 p-5" key={state?.ok ? String(state.data?.email) : "form"}>
      {children}
      <SubmitButton variant="brand" className="w-full">Créer le compte</SubmitButton>
      <FormMessage state={state} />
      {state?.ok && state.data && <CredentialBox email={String(state.data.email)} password={String(state.data.password)} />}
    </form>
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
