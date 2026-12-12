"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { login } from "@/lib/actions/admin/auth";
import { keepValues } from "@/lib/submit";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  const [show, setShow] = useState(false);

  return (
    <form
      onSubmit={keepValues((fd) => {
        fd.set("next", new URLSearchParams(window.location.search).get("next") ?? "");
        action(fd);
      })}
      className="mt-8 space-y-4"
    >
      <label className="block">
        <span className="label">E-mail</span>
        <span className="relative block">
          <Mail className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
          <input name="email" type="email" required autoComplete="username" className="field ps-10" placeholder="nom@cabinet.ma" />
        </span>
      </label>
      <label className="block">
        <span className="label">Mot de passe</span>
        <span className="relative block">
          <Lock className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
          <input name="password" type={show ? "text" : "password"} required autoComplete="current-password" className="field ps-10 pe-11" />
          <button type="button" onClick={() => setShow((v) => !v)} className="absolute end-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink/40 hover:text-ink" aria-label="Afficher le mot de passe">
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </span>
      </label>
      {state?.error && <p className="rounded-xl bg-accent-50 px-3.5 py-2.5 text-sm font-medium text-accent-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-3 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />} Se connecter
      </button>
    </form>
  );
}
