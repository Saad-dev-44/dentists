import type { Metadata } from "next";
import Link from "next/link";
import { Eye, EyeOff, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { toggleServicePublished } from "@/lib/actions/admin/content";
import { ServiceIcon } from "@/components/site/icons";
import { ActionButton } from "@/components/admin/action-form";
import { Badge, ButtonLink, Card, PageHeader } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Soins" };

export default async function ServicesAdminPage() {
  await requirePermission("content.manage");
  const services = await db.service.findMany({ orderBy: [{ position: "asc" }, { nameFr: "asc" }], include: { _count: { select: { appointments: true } } } });
  return (
    <>
      <PageHeader
        title="Soins"
        description="Contenu des pages soins du site, en français, arabe et anglais. Les modifications sont publiées immédiatement."
        actions={<ButtonLink href="/admin/services/new" variant="brand"><Plus className="size-4" /> Nouveau soin</ButtonLink>}
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((s) => (
          <Card key={s.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <ServiceIcon name={s.icon} className="size-5" />
              </span>
              <div className="flex gap-1">
                {s.featured && <Badge tone="amber">Vedette</Badge>}
                {s.published ? <Badge tone="green">En ligne</Badge> : <Badge>Masqué</Badge>}
              </div>
            </div>
            <Link href={`/admin/services/${s.id}`} className="mt-4 text-lg font-bold hover:text-brand-600">{s.nameFr}</Link>
            <p className="text-sm text-ink/40" dir="rtl">{s.nameAr}</p>
            <p className="mt-2 line-clamp-2 text-sm text-ink/55">{s.summaryFr}</p>
            <div className="mt-auto flex items-center justify-between pt-4 text-xs text-ink/45">
              <span>{s.durationMin} min · {s._count.appointments} RDV · #{s.position}</span>
              <div className="flex gap-1">
                <ActionButton action={toggleServicePublished.bind(null, s.id, !s.published)} variant="ghost" title={s.published ? "Masquer" : "Publier"}>
                  {s.published ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </ActionButton>
                <ButtonLink href={`/admin/services/${s.id}`} variant="secondary" size="sm">Modifier</ButtonLink>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
