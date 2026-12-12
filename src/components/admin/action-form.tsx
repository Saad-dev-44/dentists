"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass, type ButtonVariant } from "./ui";

type Result = { ok: boolean; message?: string; error?: string; data?: Record<string, unknown> } | null;

/** Form bound to a server action, with pending state + inline feedback. */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  onSuccess,
  showMessage = true,
}: {
  action: (prev: Result, form: FormData) => Promise<Result>;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: (r: NonNullable<Result>) => void;
  showMessage?: boolean;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      if (resetOnSuccess) ref.current?.reset();
      onSuccess?.(state);
    }
  }, [state, resetOnSuccess, onSuccess]);

  return (
    <form ref={ref} action={formAction} className={className}>
      {children}
      {showMessage && <FormMessage state={state} />}
    </form>
  );
}

export function FormMessage({ state }: { state: Result }) {
  if (!state || (!state.message && !state.error)) return null;
  return (
    <p
      role="status"
      className={cn(
        "mt-4 flex animate-fade-in items-start gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium",
        state.ok ? "bg-emerald-50 text-emerald-700" : "bg-accent-50 text-accent-600",
      )}
    >
      {state.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <TriangleAlert className="mt-0.5 size-4 shrink-0" />}
      {state.ok ? state.message : state.error}
    </p>
  );
}

export function SubmitButton({
  children,
  variant = "primary",
  size = "md",
  className,
  confirm,
  name,
  value,
}: {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: "sm" | "md";
  className?: string;
  confirm?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className={cn(buttonClass(variant, size), className)}
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/** One-click button bound to a server action (no visible form). */
export function ActionButton({
  action,
  children,
  variant = "secondary",
  size = "sm",
  confirm,
  className,
  title,
}: {
  action: () => Promise<Result>;
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: "sm" | "md";
  confirm?: string;
  className?: string;
  title?: string;
}) {
  const [state, formAction] = useActionState(async () => action(), null);
  return (
    <form action={formAction} className="inline-flex" title={state?.error ?? title}>
      <SubmitButton variant={variant} size={size} confirm={confirm} className={cn(state && !state.ok && "ring-2 ring-accent-400", className)}>
        {children}
      </SubmitButton>
    </form>
  );
}
