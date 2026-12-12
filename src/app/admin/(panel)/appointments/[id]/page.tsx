import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BellRing, Check, CheckCheck, Mail, Phone, Trash2, UserX, X } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { deleteAppointment, setAppointmentStatus, updateAppointment } from "@/lib/actions/admin/appointments";
import { dentistOptions, serviceOptions } from "@/lib/admin-data";
import { clinicDateKey, clinicTime, formatClinicDate, formatClinicDateTime } from "@/lib/time";
import { confirmationText, reminderText } from "@/lib/messages";
import { formatPhone, telHref, whatsappLink } from "@/lib/utils";
import { SOURCE_LABELS } from "@/lib/labels";
import { WhatsAppIcon } from "@/components/site/icons";
import { ActionButton } from "@/components/admin/action-form";
import { AppointmentForm } from "@/components/admin/appointment-form";
import { Card, CardHeader, PageHeader, StatusBadge, buttonClass } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Rendez-vous" };

export default async function AppointmentPage({ params, searchParams }: PageProps<"/admin/appointments/[id]">) {
  const user = await requirePermission("appointments.view");
  const { id } = await params;
  const created = (await searchParams).created;
  const a = await db.appointment.findUnique({
    where: { id },
    include: {
      patient: true,
      service: true,
      dentist: { select: { id: true, name: true, color: true } },
      createdBy: { select: { name: true } },
    },
  });
  if (!a) notFound();
  const canManage = can(user.role, "appointments.manage");
  const [services, dentists, history, logs] = await Promise.all([
    serviceOptions(),
    dentistOptions(),
    db.appointment.findMany({
      where: { patientId: a.patientId, id: { not: a.id } },
      orderBy: { startsAt: "desc" },
      take: 6,
      include: { service: { select: { nameFr: true } } },
    }),
    db.activityLog.findMany({ where: { entityId: a.id }, orderBy: { createdAt: "desc" }, take: 10, include: { user: { select: { name: true } } } }),
  ]);
  const duration = Math.round((a.endsAt.getTime() - a.startsAt.getTime()) / 60000);

  return (
    <>
      {created && <p className="mb-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">Rendez-vous créé avec succès.</p>}
      <PageHeader
        back={{ href: "/admin/appointments", label: "Rendez-vous" }}
        title={`${a.patient.firstName} ${a.patient.lastName}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={a.status} />
            <span className="first-letter:uppercase">{formatClinicDate(a.startsAt, "fr", { year: "numeric" })}</span> · {clinicTime(a.startsAt)}–{clinicTime(a.endsAt)} ·
            <span className="font-mono">{a.reference}</span>
          </span>
        }
        actions={
          canManage && (
            <>
              {a.status === "PENDING" && (
                <ActionButton action={setAppointmentStatus.bind(null, a.id, "CONFIRMED")} variant="brand" size="md">
                  <Check className="size-4" /> Confirmer
                </ActionButton>
              )}
              {a.status === "CONFIRMED" && (
                <>
                  <ActionButton action={setAppointmentStatus.bind(null, a.id, "COMPLETED")} variant="success" size="md">
                    <CheckCheck className="size-4" /> Terminé
                  </ActionButton>
                  <ActionButton action={setAppointmentStatus.bind(null, a.id, "NO_SHOW")} variant="secondary" size="md">
                    <UserX className="size-4" /> Absent
                  </ActionButton>
                </>
              )}
              {(a.status === "PENDING" || a.status === "CONFIRMED") && (
                <ActionButton action={setAppointmentStatus.bind(null, a.id, "CANCELLED")} variant="danger" size="md" confirm="Annuler ce rendez-vous ?">
                  <X className="size-4" /> Annuler
                </ActionButton>
              )}
            </>
          )
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {a.patientNote && (
            <Card className="border-amber-200 bg-amber-50/60 p-5">
              <p className="text-xs font-bold tracking-widest text-amber-700 uppercase">Message du patient</p>
              <p className="mt-2 whitespace-pre-line">{a.patientNote}</p>
            </Card>
          )}
          {canManage ? (
            <AppointmentForm
              mode="edit"
              action={updateAppointment.bind(null, a.id)}
              services={services}
              dentists={dentists}
              defaults={{
                serviceId: a.serviceId,
                dentistId: a.dentistId,
                date: clinicDateKey(a.startsAt),
                time: clinicTime(a.startsAt),
                duration,
                status: a.status,
                source: a.source,
                internalNote: a.internalNote,
                cancelReason: a.cancelReason,
              }}
            />
          ) : (
            <Card className="p-6">
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div><dt className="text-ink/40">Soin</dt><dd className="font-semibold">{a.service?.nameFr ?? "Consultation"}</dd></div>
                <div><dt className="text-ink/40">Praticien</dt><dd className="font-semibold">{a.dentist?.name ?? "—"}</dd></div>
                <div><dt className="text-ink/40">Durée</dt><dd className="font-semibold">{duration} min</dd></div>
                <div><dt className="text-ink/40">Origine</dt><dd className="font-semibold">{SOURCE_LABELS[a.source]}</dd></div>
                {a.internalNote && <div className="sm:col-span-2"><dt className="text-ink/40">Note interne</dt><dd className="whitespace-pre-line">{a.internalNote}</dd></div>}
              </dl>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Patient" action={<Link href={`/admin/patients/${a.patient.id}`} className="text-sm font-semibold text-brand-600">Dossier →</Link>} />
            <div className="space-y-3 p-5 text-sm">
              <a href={telHref(a.patient.phone)} className="flex items-center gap-3 font-semibold hover:text-brand-600">
                <Phone className="size-4 text-ink/30" /> {formatPhone(a.patient.phone)}
              </a>
              {a.patient.email && (
                <a href={`mailto:${a.patient.email}`} className="flex items-center gap-3 font-semibold hover:text-brand-600">
                  <Mail className="size-4 text-ink/30" /> {a.patient.email}
                </a>
              )}
              <div className="grid gap-2 pt-2">
                <a href={whatsappLink(a.patient.phone, confirmationText(a))} target="_blank" rel="noopener" className={buttonClass("success")}>
                  <WhatsAppIcon className="size-4" /> Envoyer la confirmation
                </a>
                <a href={whatsappLink(a.patient.phone, reminderText(a))} target="_blank" rel="noopener" className={buttonClass("secondary")}>
                  <BellRing className="size-4" /> Envoyer un rappel
                </a>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Historique du patient" />
            {history.length ? (
              <ul className="divide-y divide-ink/[0.05]">
                {history.map((h) => (
                  <li key={h.id}>
                    <Link href={`/admin/appointments/${h.id}`} className="flex items-center justify-between gap-2 px-5 py-3 text-sm hover:bg-mist/60">
                      <span>
                        <span className="block font-semibold">{h.service?.nameFr ?? "Consultation"}</span>
                        <span className="block text-xs text-ink/45">{formatClinicDateTime(h.startsAt)}</span>
                      </span>
                      <StatusBadge status={h.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm text-ink/40">Premier rendez-vous de ce patient.</p>
            )}
          </Card>

          <Card>
            <CardHeader title="Traçabilité" />
            <ul className="space-y-3 p-5 text-xs text-ink/55">
              <li>Créé le {formatClinicDateTime(a.createdAt)} — {a.createdBy?.name ?? SOURCE_LABELS[a.source]}</li>
              {logs.map((l) => (
                <li key={l.id}>
                  {formatClinicDateTime(l.createdAt)} — <span className="font-semibold text-ink/70">{l.user?.name ?? "Site web"}</span> : {l.summary ?? l.action}
                </li>
              ))}
            </ul>
          </Card>

          {can(user.role, "patients.delete") && (
            <ActionButton action={deleteAppointment.bind(null, a.id)} variant="danger" size="md" confirm="Supprimer définitivement ce rendez-vous ?" className="w-full">
              <Trash2 className="size-4" /> Supprimer le rendez-vous
            </ActionButton>
          )}
        </div>
      </div>
    </>
  );
}
