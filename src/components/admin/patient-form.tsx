import type { Patient } from "@prisma/client";
import { ActionForm, SubmitButton } from "./action-form";
import { Field } from "./ui";

type Result = { ok: boolean; message?: string; error?: string } | null;

export function PatientForm({
  action,
  patient,
  canMedical,
  readOnly = false,
}: {
  action: (prev: Result, form: FormData) => Promise<Result>;
  patient?: Patient | null;
  canMedical: boolean;
  readOnly?: boolean;
}) {
  const p = patient;
  return (
    <ActionForm action={action} className="space-y-6">
      <fieldset disabled={readOnly} className="grid gap-4 rounded-3xl border border-ink/[0.06] bg-white p-5 sm:grid-cols-2 sm:p-6">
        <legend className="sr-only">Identité</legend>
        <h2 className="font-bold sm:col-span-2">Identité & contact</h2>
        <Field label="Prénom"><input name="firstName" required defaultValue={p?.firstName} className="field" /></Field>
        <Field label="Nom"><input name="lastName" required defaultValue={p?.lastName} className="field" /></Field>
        <Field label="Téléphone"><input name="phone" required type="tel" defaultValue={p?.phone} className="field" /></Field>
        <Field label="E-mail"><input name="email" type="email" defaultValue={p?.email ?? ""} className="field" /></Field>
        <Field label="Date de naissance">
          <input name="birthDate" type="date" defaultValue={p?.birthDate ? p.birthDate.toISOString().slice(0, 10) : ""} className="field" />
        </Field>
        <Field label="Sexe">
          <select name="gender" defaultValue={p?.gender ?? ""} className="field">
            <option value="">—</option>
            <option value="FEMALE">Femme</option>
            <option value="MALE">Homme</option>
          </select>
        </Field>
        <Field label="CIN"><input name="cin" defaultValue={p?.cin ?? ""} className="field" /></Field>
        <Field label="Couverture / mutuelle" hint="CNSS, CNOPS, AMO, assurance privée…"><input name="insurance" defaultValue={p?.insurance ?? ""} className="field" /></Field>
        <Field label="Adresse" className="sm:col-span-2"><input name="address" defaultValue={p?.address ?? ""} className="field" /></Field>
        <Field label="Langue de communication">
          <select name="locale" defaultValue={p?.locale ?? "fr"} className="field">
            <option value="fr">Français</option>
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </Field>
      </fieldset>

      {canMedical && (
        <fieldset disabled={readOnly} className="grid gap-4 rounded-3xl border border-accent-100 bg-white p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-bold">
            Informations médicales <span className="rounded-full bg-accent-50 px-2 py-0.5 text-[11px] font-bold text-accent-600">Confidentiel</span>
          </h2>
          <Field label="Allergies / contre-indications"><textarea name="allergies" defaultValue={p?.allergies ?? ""} className="field min-h-20" /></Field>
          <Field label="Antécédents & informations utiles"><textarea name="medicalInfo" defaultValue={p?.medicalInfo ?? ""} className="field min-h-28" /></Field>
        </fieldset>
      )}

      {!readOnly && (
        <div className="flex justify-end">
          <SubmitButton variant="brand">{p ? "Enregistrer" : "Créer le dossier"}</SubmitButton>
        </div>
      )}
    </ActionForm>
  );
}
