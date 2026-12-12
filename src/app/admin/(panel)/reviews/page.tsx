import type { Metadata } from "next";
import { Plus, Star, Trash2 } from "lucide-react";
import type { Review } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { deleteReview, saveReview } from "@/lib/actions/admin/content";
import { ActionButton, ActionForm, SubmitButton } from "@/components/admin/action-form";
import { Badge, Card, CardHeader, Field, PageHeader } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Avis" };

function ReviewFields({ r }: { r?: Review }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-4">
        <Field label="Auteur" className="sm:col-span-2"><input name="author" required defaultValue={r?.author} className="field" /></Field>
        <Field label="Note">
          <select name="rating" defaultValue={r?.rating ?? 5} className="field">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
          </select>
        </Field>
        <Field label="Source">
          <select name="source" defaultValue={r?.source ?? "GOOGLE"} className="field">
            <option value="GOOGLE">Google</option>
            <option value="WEBSITE">Site web</option>
            <option value="INSTAGRAM">Instagram</option>
          </select>
        </Field>
      </div>
      <Field label="Avis"><textarea name="body" required defaultValue={r?.body} className="field min-h-24" dir="auto" /></Field>
      <div className="flex items-center gap-4">
        <Field label="Ordre" className="w-24"><input name="position" type="number" min={0} defaultValue={r?.position ?? 0} className="field" /></Field>
        <label className="mt-6 flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" name="published" defaultChecked={r?.published ?? true} className="size-4 accent-brand-500" /> Publié
        </label>
      </div>
    </>
  );
}

export default async function ReviewsAdminPage() {
  await requirePermission("content.manage");
  const reviews = await db.review.findMany({ orderBy: [{ position: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <PageHeader title="Avis patients" description="Copiez ici vos meilleurs avis Google pour les afficher sur le site." />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="h-fit xl:sticky xl:top-8">
          <CardHeader title="Ajouter un avis" />
          <ActionForm action={saveReview.bind(null, null)} resetOnSuccess className="space-y-3 p-5">
            <ReviewFields />
            <SubmitButton variant="brand" className="w-full"><Plus className="size-4" /> Ajouter</SubmitButton>
          </ActionForm>
        </Card>
        <div className="space-y-3 xl:col-span-2">
          {reviews.map((r) => (
            <Card key={r.id} className="p-5">
              <details>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4">
                  <div>
                    <p className="flex items-center gap-2 font-bold">
                      {r.author}
                      <span className="flex text-amber-400">{Array.from({ length: r.rating }, (_, i) => <Star key={i} className="size-3.5 fill-current" />)}</span>
                      {!r.published && <Badge>Masqué</Badge>}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-ink/60" dir="auto">{r.body}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-brand-600">Modifier</span>
                </summary>
                <ActionForm action={saveReview.bind(null, r.id)} className="mt-4 space-y-3 border-t border-ink/5 pt-4">
                  <ReviewFields r={r} />
                  <div className="flex justify-end"><SubmitButton size="sm">Enregistrer</SubmitButton></div>
                </ActionForm>
                <div className="mt-2">
                  <ActionButton action={deleteReview.bind(null, r.id)} variant="ghost" confirm="Supprimer cet avis ?"><Trash2 className="size-3.5" /> Supprimer</ActionButton>
                </div>
              </details>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
