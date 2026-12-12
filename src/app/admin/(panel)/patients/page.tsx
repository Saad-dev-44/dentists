import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Plus, Search, Users } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { formatPhone } from "@/lib/utils";
import { formatShortDate } from "@/lib/time";
import { Avatar, ButtonLink, Card, EmptyState, PageHeader } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Patients" };
const PAGE_SIZE = 25;

export default async function PatientsPage({ searchParams }: PageProps<"/admin/patients">) {
  const user = await requirePermission("patients.view");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const digits = q.replace(/\D/g, "");
  const where: Prisma.PatientWhereInput = q
    ? {
        OR: [
          { firstName: { contains: q, mode: "insensitive" } },
          { lastName: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { cin: { contains: q, mode: "insensitive" } },
          ...(digits.length >= 3 ? [{ phone: { contains: digits } }] : []),
        ],
      }
    : {};
  const [patients, total] = await Promise.all([
    db.patient.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
      include: {
        _count: { select: { appointments: true } },
        appointments: { orderBy: { startsAt: "desc" }, take: 1, select: { startsAt: true } },
      },
    }),
    db.patient.count({ where }),
  ]);
  const link = (p: number) => `/admin/patients?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <>
      <PageHeader
        title="Patients"
        description={`${total} dossier(s)`}
        actions={can(user.role, "patients.manage") && <ButtonLink href="/admin/patients/new" variant="brand"><Plus className="size-4" /> Nouveau patient</ButtonLink>}
      />
      <form className="relative mb-4 max-w-md">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
        <input name="q" defaultValue={q} placeholder="Nom, téléphone, e-mail, CIN…" className="field ps-9" />
      </form>
      <Card className="overflow-hidden">
        {patients.length === 0 ? (
          <EmptyState icon={<Users className="size-6" />} title="Aucun patient trouvé" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-ink/[0.06] text-start text-xs text-ink/40">
                <tr>
                  <th className="px-5 py-3 text-start font-semibold">Patient</th>
                  <th className="px-5 py-3 text-start font-semibold">Téléphone</th>
                  <th className="hidden px-5 py-3 text-start font-semibold md:table-cell">Couverture</th>
                  <th className="px-5 py-3 text-start font-semibold">RDV</th>
                  <th className="hidden px-5 py-3 text-start font-semibold sm:table-cell">Dernier RDV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/[0.05]">
                {patients.map((p) => (
                  <tr key={p.id} className="group hover:bg-mist/60">
                    <td className="px-5 py-3">
                      <Link href={`/admin/patients/${p.id}`} className="flex items-center gap-3 font-bold group-hover:text-brand-600">
                        <Avatar name={`${p.firstName} ${p.lastName}`} color={p.gender === "FEMALE" ? "#c084fc" : "#1e9bd7"} size="sm" />
                        {p.firstName} {p.lastName}
                      </Link>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap tabular-nums">{formatPhone(p.phone)}</td>
                    <td className="hidden px-5 py-3 text-ink/60 md:table-cell">{p.insurance ?? "—"}</td>
                    <td className="px-5 py-3 tabular-nums">{p._count.appointments}</td>
                    <td className="hidden px-5 py-3 text-ink/60 sm:table-cell">{p.appointments[0] ? formatShortDate(p.appointments[0].startsAt) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {total > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-ink/50">Page {page} / {Math.ceil(total / PAGE_SIZE)}</span>
          <div className="flex gap-2">
            {page > 1 && <ButtonLink href={link(page - 1)} variant="secondary" size="sm">Précédent</ButtonLink>}
            {page * PAGE_SIZE < total && <ButtonLink href={link(page + 1)} variant="secondary" size="sm">Suivant</ButtonLink>}
          </div>
        </div>
      )}
    </>
  );
}
