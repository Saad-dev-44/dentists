import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { saveSettings } from "@/lib/actions/admin/clinic";
import { ActionForm, SubmitButton } from "@/components/admin/action-form";
import { Card, CardHeader, Field, PageHeader } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  await requirePermission("settings.manage");
  const s = await db.settings.findUnique({ where: { id: 1 } });
  return (
    <div className="max-w-4xl">
      <PageHeader title="Paramètres du cabinet" description="Coordonnées affichées sur le site (en-tête, pied de page, contact, Google)." />
      <ActionForm action={saveSettings} className="space-y-6">
        <Card>
          <CardHeader title="Identité" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Nom du cabinet"><input name="clinicName" required defaultValue={s?.clinicName} className="field" /></Field>
            <Field label="Nom du praticien"><input name="doctorName" required defaultValue={s?.doctorName} className="field" /></Field>
          </div>
        </Card>
        <Card>
          <CardHeader title="Contact & réseaux" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Téléphone"><input name="phone" required defaultValue={s?.phone} className="field" /></Field>
            <Field label="WhatsApp" hint="Laisser vide pour masquer le bouton WhatsApp"><input name="whatsapp" defaultValue={s?.whatsapp ?? ""} placeholder="06 …" className="field" /></Field>
            <Field label="E-mail"><input name="email" type="email" defaultValue={s?.email ?? ""} className="field" /></Field>
            <Field label="Instagram (nom d'utilisateur)"><input name="instagram" defaultValue={s?.instagram ?? ""} className="field" /></Field>
            <Field label="Page Facebook (URL)" className="sm:col-span-2"><input name="facebook" type="url" defaultValue={s?.facebook ?? ""} className="field" /></Field>
          </div>
        </Card>
        <Card>
          <CardHeader title="Adresse & carte" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Adresse (FR)" className="sm:col-span-2"><input name="addressFr" required defaultValue={s?.addressFr} className="field" /></Field>
            <Field label="Adresse (AR)"><input name="addressAr" dir="rtl" defaultValue={s?.addressAr} className="field" /></Field>
            <Field label="Adresse (EN)"><input name="addressEn" defaultValue={s?.addressEn} className="field" /></Field>
            <Field label="Lien Google Maps" className="sm:col-span-2" hint="Utilisé pour le bouton « Itinéraire » et « Laisser un avis »"><input name="mapsUrl" type="url" defaultValue={s?.mapsUrl ?? ""} className="field" /></Field>
            <Field label="Latitude"><input name="latitude" defaultValue={s?.latitude ?? ""} className="field" /></Field>
            <Field label="Longitude"><input name="longitude" defaultValue={s?.longitude ?? ""} className="field" /></Field>
          </div>
        </Card>
        <Card>
          <CardHeader title="Annonce" description="Bandeau affiché en haut du site (fermeture, nouveauté…). Laisser vide pour le masquer." />
          <div className="grid gap-4 p-5">
            <Field label="Annonce (FR)"><input name="announcementFr" maxLength={200} defaultValue={s?.announcementFr ?? ""} className="field" /></Field>
            <Field label="Annonce (AR)"><input name="announcementAr" maxLength={200} dir="rtl" defaultValue={s?.announcementAr ?? ""} className="field" /></Field>
            <Field label="Annonce (EN)"><input name="announcementEn" maxLength={200} defaultValue={s?.announcementEn ?? ""} className="field" /></Field>
          </div>
        </Card>
        <div className="flex justify-end"><SubmitButton variant="brand">Enregistrer</SubmitButton></div>
      </ActionForm>
    </div>
  );
}
