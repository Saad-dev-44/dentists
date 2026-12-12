import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { createPatient } from "@/lib/actions/admin/patients";
import { PatientForm } from "@/components/admin/patient-form";
import { PageHeader } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Nouveau patient" };

export default async function NewPatientPage() {
  const user = await requirePermission("patients.manage");
  return (
    <div className="max-w-3xl">
      <PageHeader title="Nouveau patient" back={{ href: "/admin/patients", label: "Patients" }} />
      <PatientForm action={createPatient} canMedical={can(user.role, "patients.medical")} />
    </div>
  );
}
