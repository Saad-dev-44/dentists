import Link from "next/link";
import type { AppointmentStatus, Role } from "@prisma/client";
import { cn, initials } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/auth/permissions";

export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && (
          <Link href={back.href} className="mb-2 inline-block text-sm font-semibold text-ink/40 hover:text-ink">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink/50">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-3xl border border-ink/[0.06] bg-white shadow-[0_1px_2px_rgb(11_26_44/0.04)]", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, action, description }: { title: string; action?: React.ReactNode; description?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-ink/[0.06] px-5 py-4">
      <div>
        <h2 className="font-bold">{title}</h2>
        {description && <p className="text-xs text-ink/45">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const BTN = {
  primary: "bg-ink text-white hover:bg-brand-600",
  brand: "bg-brand-500 text-white hover:bg-brand-600 shadow-glow",
  secondary: "border border-ink/10 bg-white text-ink hover:border-ink/20 hover:bg-mist",
  ghost: "text-ink/60 hover:bg-ink/5 hover:text-ink",
  danger: "bg-accent-50 text-accent-600 hover:bg-accent-500 hover:text-white",
  success: "bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white",
};
export type ButtonVariant = keyof typeof BTN;

export function buttonClass(variant: ButtonVariant = "primary", size: "sm" | "md" = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:pointer-events-none disabled:opacity-50",
    size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm",
    BTN[variant],
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: { href: string; variant?: ButtonVariant; size?: "sm" | "md" } & Omit<React.ComponentProps<typeof Link>, "href">) {
  return (
    <Link href={href} className={cn(buttonClass(variant, size), className)} {...rest}>
      {children}
    </Link>
  );
}

export const STATUS_META: Record<AppointmentStatus, { label: string; className: string; dot: string }> = {
  PENDING: { label: "En attente", className: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  CONFIRMED: { label: "Confirmé", className: "bg-brand-50 text-brand-700 ring-brand-200", dot: "bg-brand-500" },
  COMPLETED: { label: "Terminé", className: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  CANCELLED: { label: "Annulé", className: "bg-ink/5 text-ink/50 ring-ink/10", dot: "bg-ink/30" },
  NO_SHOW: { label: "Absent", className: "bg-accent-50 text-accent-600 ring-accent-100", dot: "bg-accent-500" },
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const m = STATUS_META[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", m.className)}>
      <span className={cn("size-1.5 rounded-full", m.dot)} />
      {m.label}
    </span>
  );
}

const ROLE_STYLE: Record<Role, string> = {
  OWNER: "bg-accent-50 text-accent-600 ring-accent-100",
  ADMIN: "bg-violet-50 text-violet-700 ring-violet-200",
  DENTIST: "bg-brand-50 text-brand-700 ring-brand-200",
  SECRETARY: "bg-amber-50 text-amber-700 ring-amber-200",
  ASSISTANT: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export function RoleBadge({ role }: { role: Role }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", ROLE_STYLE[role])}>{ROLE_LABELS[role]}</span>;
}

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "green" | "red" | "blue" | "amber" }) {
  const tones = {
    neutral: "bg-ink/5 text-ink/60 ring-ink/10",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    red: "bg-accent-50 text-accent-600 ring-accent-100",
    blue: "bg-brand-50 text-brand-700 ring-brand-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", tones[tone])}>{children}</span>;
}

export function Avatar({ name, color, size = "md" }: { name: string; color?: string; size?: "sm" | "md" | "lg" }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white",
        size === "sm" ? "size-7 text-[10px]" : size === "lg" ? "size-14 text-lg" : "size-9 text-xs",
      )}
      style={{ background: color ?? "#1e9bd7" }}
    >
      {initials(name)}
    </span>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: React.ReactNode; title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      {icon && <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-mist text-ink/40">{icon}</span>}
      <p className="font-bold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-ink/50">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, icon, tone = "blue" }: { label: string; value: React.ReactNode; hint?: React.ReactNode; icon: React.ReactNode; tone?: "blue" | "amber" | "green" | "red" | "violet" }) {
  const tones = {
    blue: "bg-brand-50 text-brand-600",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-accent-50 text-accent-500",
    violet: "bg-violet-50 text-violet-600",
  };
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink/50">{label}</p>
        <span className={cn("flex size-9 items-center justify-center rounded-xl", tones[tone])}>{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink/45">{hint}</p>}
    </Card>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/40">{hint}</span>}
    </label>
  );
}
