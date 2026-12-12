import Link from "next/link";
import { Check, CheckCheck, Phone, UserX, X } from "lucide-react";
import type { Appointment, Patient, Service, User } from "@prisma/client";
import { setAppointmentStatus } from "@/lib/actions/admin/appointments";
import { clinicTime, formatClinicDate } from "@/lib/time";
import { confirmationText } from "@/lib/messages";
import { telHref, whatsappLink, formatPhone } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/site/icons";
import { ActionButton } from "./action-form";
import { StatusBadge } from "./ui";
import { SOURCE_LABELS } from "@/lib/labels";

export type ApptWithRelations = Appointment & {
  patient: Pick<Patient, "id" | "firstName" | "lastName" | "phone" | "locale">;
  service: Pick<Service, "nameFr"> | null;
  dentist: Pick<User, "name" | "color"> | null;
};

function timing(startsAt: Date) {
  const now = Date.now();
  return { soon: startsAt.getTime() < now + 12 * 36e5, past: startsAt.getTime() < now };
}

export function AppointmentRow({ a, canManage, showDate = false }: { a: ApptWithRelations; canManage: boolean; showDate?: boolean }) {
  const isActive = a.status === "PENDING" || a.status === "CONFIRMED";
  const { soon, past } = timing(a.startsAt);
  return (
    <div className="group flex flex-col gap-3 px-5 py-4 transition hover:bg-mist/60 sm:flex-row sm:items-center">
      <Link href={`/admin/appointments/${a.id}`} className="flex min-w-0 flex-1 items-center gap-4">
        <div className="w-16 shrink-0 text-center">
          <p className="text-lg font-extrabold tabular-nums">{clinicTime(a.startsAt)}</p>
          {showDate ? (
            <p className="text-[11px] font-semibold text-ink/40 first-letter:uppercase">{formatClinicDate(a.startsAt, "fr", { weekday: "short", month: "short" })}</p>
          ) : (
            <p className="text-[11px] text-ink/40">{Math.round((a.endsAt.getTime() - a.startsAt.getTime()) / 60000)} min</p>
          )}
        </div>
        <span className="h-10 w-1 shrink-0 rounded-full" style={{ background: a.dentist?.color ?? "#cbd5e1" }} />
        <div className="min-w-0">
          <p className="truncate font-bold">
            {a.patient.firstName} {a.patient.lastName}
          </p>
          <p className="truncate text-xs text-ink/50">
            {a.service?.nameFr ?? "Consultation"} · {SOURCE_LABELS[a.source]} · <span className="font-mono">{a.reference}</span>
          </p>
        </div>
      </Link>
      <div className="flex items-center gap-1.5 ps-20 sm:ps-0">
        <StatusBadge status={a.status} />
        <a href={telHref(a.patient.phone)} title={formatPhone(a.patient.phone)} className="flex size-8 items-center justify-center rounded-lg text-ink/40 hover:bg-ink/5 hover:text-ink">
          <Phone className="size-4" />
        </a>
        <a href={whatsappLink(a.patient.phone, confirmationText(a))} target="_blank" rel="noopener" title="Confirmer par WhatsApp" className="flex size-8 items-center justify-center rounded-lg text-ink/40 hover:bg-emerald-50 hover:text-emerald-600">
          <WhatsAppIcon className="size-4" />
        </a>
        {canManage && a.status === "PENDING" && (
          <ActionButton action={setAppointmentStatus.bind(null, a.id, "CONFIRMED")} variant="brand" title="Confirmer">
            <Check className="size-3.5" /> Confirmer
          </ActionButton>
        )}
        {canManage && a.status === "CONFIRMED" && soon && (
          <ActionButton action={setAppointmentStatus.bind(null, a.id, "COMPLETED")} variant="success" title="Marquer terminé">
            <CheckCheck className="size-3.5" />
          </ActionButton>
        )}
        {canManage && a.status === "CONFIRMED" && past && (
          <ActionButton action={setAppointmentStatus.bind(null, a.id, "NO_SHOW")} variant="ghost" title="Patient absent">
            <UserX className="size-3.5" />
          </ActionButton>
        )}
        {canManage && isActive && (
          <ActionButton action={setAppointmentStatus.bind(null, a.id, "CANCELLED")} variant="ghost" confirm="Annuler ce rendez-vous ?" title="Annuler">
            <X className="size-3.5" />
          </ActionButton>
        )}
      </div>
    </div>
  );
}

export const apptInclude = {
  patient: { select: { id: true, firstName: true, lastName: true, phone: true, locale: true } },
  service: { select: { nameFr: true } },
  dentist: { select: { name: true, color: true } },
} as const;
