import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { deleteService, saveService } from "@/lib/actions/admin/content";
import { SERVICE_ICONS } from "@/components/site/icons";
import { ActionButton, ActionForm, SubmitButton } from "@/components/admin/action-form";
import { Field, PageHeader, buttonClass } from "@/components/admin/ui";
import { LangTabs } from "@/components/admin/lang-tabs";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Soin" };

export default async function ServiceEditPage({ params }: PageProps<"/admin/services/[id]">) {
  await requirePermission("content.manage");
  const { id } = await params;
  const s = id === "new" ? null : await db.service.findUnique({ where: { id } });
  if (id !== "new" && !s) notFound();

  const langs = [
    { code: "Fr", label: "Français", dir: "ltr" },
    { code: "Ar", label: "العربية", dir: "rtl" },
    { code: "En", label: "English", dir: "ltr" },
  ] as const;

  return (
    <div className="max-w-4xl">
      <PageHeader
        back={{ href: "/admin/services", label: "Soins" }}
        title={s ? s.nameFr : "Nouveau soin"}
        actions={s && <a href={`/fr/services/${s.slug}`} target="_blank" className={buttonClass("secondary")}><ExternalLink className="size-4" /> Voir sur le site</a>}
      />
      <ActionForm action={saveService.bind(null, s?.id ?? null)} className="space-y-6">
        <section className="grid gap-4 rounded-3xl border border-ink/[0.06] bg-white p-6 sm:grid-cols-4">
          <Field label="Adresse (slug)" hint="ex. implantologie" className="sm:col-span-2">
            <input name="slug" defaultValue={s?.slug} className="field font-mono" />
          </Field>
          <Field label="Durée (min)">
            <input name="durationMin" type="number" min={5} step={5} defaultValue={s?.durationMin ?? 30} className="field" />
          </Field>
          <Field label="Ordre">
            <input name="position" type="number" min={0} defaultValue={s?.position ?? 0} className="field" />
          </Field>
          <div className="sm:col-span-4">
            <p className="label">Icône</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SERVICE_ICONS).map(([key, Icon]) => (
                <label key={key} className="cursor-pointer">
                  <input type="radio" name="icon" value={key} defaultChecked={(s?.icon ?? "sparkles") === key} className="peer sr-only" />
                  <span className="flex size-11 items-center justify-center rounded-xl border border-ink/10 text-ink/50 transition peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:text-brand-600">
                    <Icon className="size-5" />
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-6 sm:col-span-4">
            {[
              ["published", "Publié sur le site", s?.published ?? true],
              ["bookable", "Réservable en ligne", s?.bookable ?? true],
              ["featured", "Mis en avant", s?.featured ?? false],
            ].map(([name, label, checked]) => (
              <label key={name as string} className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" name={name as string} defaultChecked={checked as boolean} className="size-4 accent-brand-500" /> {label as string}
              </label>
            ))}
          </div>
        </section>

        <LangTabs
          tabs={langs.map((l) => ({
            key: l.code,
            label: l.label,
            content: (
              <div className="grid gap-4" dir={l.dir}>
                <Field label={l.code === "Fr" ? "Nom" : "Nom (si vide : version française)"}>
                  <input name={`name${l.code}`} required={l.code === "Fr"} defaultValue={(s?.[`name${l.code}`] as string) ?? ""} className="field" />
                </Field>
                <Field label="Résumé (cartes et référencement)">
                  <textarea name={`summary${l.code}`} required={l.code === "Fr"} maxLength={300} defaultValue={(s?.[`summary${l.code}`] as string) ?? ""} className="field min-h-20" />
                </Field>
                <Field label="Description détaillée" hint="Séparez les paragraphes par une ligne vide.">
                  <textarea name={`body${l.code}`} defaultValue={(s?.[`body${l.code}`] as string) ?? ""} className="field min-h-56" />
                </Field>
              </div>
            ),
          }))}
        />

        <div className="flex items-center justify-between">
          <span />
          <SubmitButton variant="brand">{s ? "Enregistrer" : "Créer le soin"}</SubmitButton>
        </div>
      </ActionForm>
      {s && (
        <div className="mt-10 border-t border-ink/5 pt-6">
          <ActionButton action={deleteService.bind(null, s.id)} variant="danger" size="md" confirm="Supprimer ce soin ? Les rendez-vous associés seront conservés.">
            <Trash2 className="size-4" /> Supprimer ce soin
          </ActionButton>
        </div>
      )}
    </div>
  );
}
