import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { formatClinicDateTime } from "@/lib/time";
import { Avatar, ButtonLink, Card, PageHeader } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Journal d'activité" };
const PAGE_SIZE = 50;

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  await requirePermission("activity.view");
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [logs, total] = await Promise.all([
    db.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE, include: { user: { select: { name: true, color: true } } } }),
    db.activityLog.count(),
  ]);
  return (
    <>
      <PageHeader title="Journal d'activité" description="Qui a fait quoi, et quand. Conservé pour la traçabilité du cabinet." />
      <Card className="overflow-hidden">
        <ul className="divide-y divide-ink/5">
          {logs.map((l) => (
            <li key={l.id} className="flex items-center gap-4 px-5 py-3 text-sm">
              <Avatar name={l.user?.name ?? "Site web"} color={l.user?.color ?? "#94a3b8"} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate"><span className="font-bold">{l.user?.name ?? "Site web"}</span> — {l.summary ?? l.action}</p>
                <p className="text-xs text-ink/40"><span className="font-mono">{l.action}</span>{l.ip && ` · ${l.ip}`}</p>
              </div>
              <span className="shrink-0 text-xs text-ink/45">{formatClinicDateTime(l.createdAt)}</span>
            </li>
          ))}
        </ul>
      </Card>
      <div className="mt-4 flex justify-end gap-2">
        {page > 1 && <ButtonLink href={`/admin/activity?page=${page - 1}`} variant="secondary" size="sm">Plus récents</ButtonLink>}
        {page * PAGE_SIZE < total && <ButtonLink href={`/admin/activity?page=${page + 1}`} variant="secondary" size="sm">Plus anciens</ButtonLink>}
      </div>
    </>
  );
}
