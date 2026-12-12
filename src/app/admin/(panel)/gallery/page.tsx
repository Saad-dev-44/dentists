import type { Metadata } from "next";
import Image from "next/image";
import { ImagePlus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { addGalleryCase, deleteGalleryCase, updateGalleryCase } from "@/lib/actions/admin/content";
import { ActionButton, ActionForm, SubmitButton } from "@/components/admin/action-form";
import { Badge, Card, CardHeader, Field, PageHeader } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Galerie" };

function ServiceSelect({ value, services }: { value?: string | null; services: { id: string; nameFr: string }[] }) {
  return (
    <select name="serviceId" defaultValue={value ?? ""} className="field">
      <option value="">— Aucun —</option>
      {services.map((s) => (
        <option key={s.id} value={s.id}>{s.nameFr}</option>
      ))}
    </select>
  );
}

export default async function GalleryAdminPage() {
  await requirePermission("content.manage");
  const [cases, services] = await Promise.all([
    db.galleryCase.findMany({ orderBy: [{ position: "asc" }, { createdAt: "desc" }] }),
    db.service.findMany({ orderBy: { position: "asc" }, select: { id: true, nameFr: true } }),
  ]);

  return (
    <>
      <PageHeader title="Galerie avant / après" description="Les cas cliniques affichés dans la page Résultats et sur l'accueil." />
      <Card className="mb-8">
        <CardHeader title="Ajouter un cas" description="JPG, PNG ou WEBP — 5 Mo maximum. Assurez-vous d'avoir le consentement du patient." />
        <ActionForm action={addGalleryCase} resetOnSuccess className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Image" className="lg:col-span-2">
            <input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/avif" required className="field file:me-3 file:rounded-lg file:border-0 file:bg-ink file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white" />
          </Field>
          <Field label="Titre (FR)"><input name="titleFr" required className="field" /></Field>
          <Field label="Titre (AR)"><input name="titleAr" dir="rtl" className="field" /></Field>
          <Field label="Titre (EN)"><input name="titleEn" className="field" /></Field>
          <Field label="Soin associé" className="lg:col-span-2"><ServiceSelect services={services} /></Field>
          <div className="flex items-end lg:col-span-3 lg:justify-end">
            <SubmitButton variant="brand"><ImagePlus className="size-4" /> Ajouter</SubmitButton>
          </div>
        </ActionForm>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cases.map((c) => (
          <Card key={c.id} className="overflow-hidden">
            <div className="relative aspect-[4/3] bg-mist">
              <Image src={c.image} alt={c.titleFr} fill sizes="400px" className="object-cover" />
              <div className="absolute start-3 top-3">{c.published ? <Badge tone="green">En ligne</Badge> : <Badge>Masqué</Badge>}</div>
            </div>
            <ActionForm action={updateGalleryCase.bind(null, c.id)} className="grid gap-3 p-4">
              <input name="titleFr" defaultValue={c.titleFr} className="field" placeholder="Titre FR" />
              <div className="grid grid-cols-2 gap-3">
                <input name="titleAr" defaultValue={c.titleAr} dir="rtl" className="field" placeholder="العنوان" />
                <input name="titleEn" defaultValue={c.titleEn} className="field" placeholder="Title EN" />
              </div>
              <div className="grid grid-cols-[1fr_5rem] gap-3">
                <ServiceSelect value={c.serviceId} services={services} />
                <input name="position" type="number" defaultValue={c.position} className="field" title="Ordre" />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" name="published" defaultChecked={c.published} className="size-4 accent-brand-500" /> Publié
                </label>
                <SubmitButton size="sm">Enregistrer</SubmitButton>
              </div>
            </ActionForm>
            <div className="border-t border-ink/5 px-4 py-2">
              <ActionButton action={deleteGalleryCase.bind(null, c.id)} variant="ghost" confirm="Supprimer ce cas de la galerie ?">
                <Trash2 className="size-3.5" /> Supprimer
              </ActionButton>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
