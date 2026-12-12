import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth/dal";
import { createAppointment } from "@/lib/actions/admin/appointments";
import { dentistOptions, serviceOptions } from "@/lib/admin-data";
import { clinicDateKey } from "@/lib/time";
import { db } from "@/lib/db";
import { AppointmentForm } from "@/components/admin/appointment-form";
import { PageHeader } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Nouveau rendez-vous" };

export default async function NewAppointmentPage({ searchParams }: PageProps<"/admin/appointments/new">) {
  await requirePermission("appointments.manage");
  const sp = await searchParams;
  const patientId = typeof sp.patient === "string" ? sp.patient : null;
  const [services, dentists, patient] = await Promise.all([
    serviceOptions(),
    dentistOptions(),
    patientId ? db.patient.findUnique({ where: { id: patientId }, select: { id: true, firstName: true, lastName: true, phone: true } }) : null,
  ]);
  return (
    <div className="max-w-3xl">
      <PageHeader title="Nouveau rendez-vous" back={{ href: "/admin/appointments", label: "Rendez-vous" }} />
      <AppointmentForm mode="create" action={createAppointment} services={services} dentists={dentists} defaults={{ patient, date: clinicDateKey() }} />
    </div>
  );
}
