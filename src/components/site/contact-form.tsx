"use client";

import { useActionState } from "react";
import { Check, Loader2, Send } from "lucide-react";
import { keepValues } from "@/lib/submit";
import { submitContact, type ContactState } from "@/lib/actions/public";
import type { Dictionary, Locale } from "@/lib/i18n";

export function ContactForm({ t, locale }: { t: Dictionary["contact"]; locale: Locale }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, null);

  if (state?.ok) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-4xl bg-brand-50 p-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-brand-500 text-white">
          <Check className="size-7" strokeWidth={3} />
        </span>
        <p className="mt-5 max-w-sm font-semibold text-ink">{t.success}</p>
      </div>
    );
  }

  return (
    <form onSubmit={keepValues(action)} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="sm:col-span-2">
        <span className="label">{t.name}</span>
        <input name="name" required minLength={2} maxLength={100} className="field" autoComplete="name" />
      </label>
      <label>
        <span className="label">{t.phoneField}</span>
        <input name="phone" type="tel" className="field" autoComplete="tel" dir="ltr" />
      </label>
      <label>
        <span className="label">{t.emailField}</span>
        <input name="email" type="email" className="field" autoComplete="email" dir="ltr" />
      </label>
      <label className="sm:col-span-2">
        <span className="label">{t.subject}</span>
        <input name="subject" maxLength={150} className="field" />
      </label>
      <label className="sm:col-span-2">
        <span className="label">{t.message}</span>
        <textarea name="body" required minLength={5} maxLength={3000} className="field min-h-36 resize-y" />
      </label>
      <p className="text-xs text-ink/50 sm:col-span-2">{t.consent}</p>
      {state?.error && <p className="rounded-xl bg-accent-50 px-4 py-3 text-sm font-semibold text-accent-600 sm:col-span-2">{t.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4 rtl:-scale-x-100" />}
        {t.send}
      </button>
    </form>
  );
}
