import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, Phone, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { addPatientNote, deletePatient, deletePatientNote, updatePatient } from "@/lib/actions/admin/patients";
import { formatClinicDateTime } from "@/lib/time";
import { formatPhone, telHref, whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/site/icons";
import { ActionButton, ActionForm, SubmitButton } from "@/components/admin/action-form";
import { PatientForm } from "@/components/admin/patient-form";
import { Avatar, ButtonLink, Card, CardHeader, PageHeader, StatusBadge, buttonClass } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Dossier patient" };

export default async function PatientPage({ params }: PageProps<"/admin/patients/[id]">) {
  const user = await requirePermission("patients.view");
  const { id } = await params;
  const p = await db.patient.findUnique({
    where: { id },
    include: {
      appointments: { orderBy: { startsAt: "desc" }, include: { service: { select: { nameFr: true } } } },
      notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true, color: true } } } },
    },
  });
  if (!p) notFound();
  const canManage = can(user.role, "patients.manage");
  const canMedical = can(user.role, "patients.medical");
  const stats = {
    total: p.appointments.length,
    done: p.appointments.filter((a) => a.status === "COMPLETED").length,
    noShow: p.appointments.filter((a) => a.status === "NO_SHOW").length,
  };

  return (
    <>
      <PageHeader
        back={{ href: "/admin/patients", label: "Patients" }}
        title={`${p.firstName} ${p.lastName}`}
        description={`Dossier créé le ${formatClinicDateTime(p.createdAt)}`}
        actions={
          <>
            <a href={telHref(p.phone)} className={buttonClass("secondary")}><Phone className="size-4" /> {formatPhone(p.phone)}</a>
            <a href={whatsappLink(p.phone)} target="_blank" rel="noopener" className={buttonClass("success")}><WhatsAppIcon className="size-4" /> WhatsApp</a>
            {can(user.role, "appointments.manage") && (
              <ButtonLink href={`/admin/appointments/new?patient=${p.id}`} variant="brand"><CalendarPlus className="size-4" /> Rendez-vous</ButtonLink>
            )}
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {!canMedical && (p.allergies || p.medicalInfo) && (
            <p className="mb-4 rounded-2xl bg-mist px-4 py-3 text-xs text-ink/50">Les informations médicales sont masquées pour votre rôle.</p>
          )}
          <PatientForm action={updatePatient.bind(null, p.id)} patient={p} canMedical={canMedical} readOnly={!canManage} />
        </div>
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-3">
            {[
              ["RDV", stats.total],
              ["Terminés", stats.done],
              ["Absences", stats.noShow],
            ].map(([l, v]) => (
              <Card key={l as string} className="p-4 text-center">
                <p className="text-2xl font-extrabold tabular-nums">{v}</p>
                <p className="text-xs text-ink/45">{l}</p>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader title="Rendez-vous" />
            {p.appointments.length ? (
              <ul className="max-h-96 divide-y divide-ink/[0.05] overflow-y-auto">
                {p.appointments.map((a) => (
                  <li key={a.id}>
                    <Link href={`/admin/appointments/${a.id}`} className="flex items-center justify-between gap-2 px-5 py-3 text-sm hover:bg-mist/60">
                      <span>
                        <span className="block font-semibold">{a.service?.nameFr ?? "Consultation"}</span>
                        <span className="block text-xs text-ink/45">{formatClinicDateTime(a.startsAt)}</span>
                      </span>
                      <StatusBadge status={a.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm text-ink/40">Aucun rendez-vous.</p>
            )}
          </Card>

          <Card>
            <CardHeader title="Notes de suivi" description="Visibles par l'équipe" />
            {canManage && (
              <ActionForm action={addPatientNote.bind(null, p.id)} resetOnSuccess className="border-b border-ink/[0.05] p-4" showMessage={false}>
                <textarea name="body" required placeholder="Ajouter une note…" className="field min-h-20" />
                <div className="mt-2 flex justify-end">
                  <SubmitButton size="sm">Ajouter</SubmitButton>
                </div>
              </ActionForm>
            )}
            <ul className="divide-y divide-ink/[0.05]">
              {p.notes.map((n) => (
                <li key={n.id} className="group px-5 py-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-semibold text-ink/50">
                      <Avatar name={n.author?.name ?? "?"} color={n.author?.color} size="sm" />
                      {n.author?.name ?? "—"} · {formatClinicDateTime(n.createdAt)}
                    </span>
                    {canManage && (
                      <span className="opacity-0 transition group-hover:opacity-100">
                        <ActionButton action={deletePatientNote.bind(null, n.id)} variant="ghost" confirm="Supprimer cette note ?">
                          <Trash2 className="size-3.5" />
                        </ActionButton>
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm whitespace-pre-line">{n.body}</p>
                </li>
              ))}
              {!p.notes.length && <li className="px-5 py-6 text-sm text-ink/40">Aucune note.</li>}
            </ul>
          </Card>

          {can(user.role, "patients.delete") && (
            <ActionButton action={deletePatient.bind(null, p.id)} variant="danger" size="md" confirm="Supprimer définitivement ce patient et tous ses rendez-vous ?">
              <Trash2 className="size-4" /> Supprimer le dossier
            </ActionButton>
          )}
        </div>
      </div>
    </>
  );
}
