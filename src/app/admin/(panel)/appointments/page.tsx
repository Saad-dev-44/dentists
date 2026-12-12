import type { Metadata } from "next";
import Link from "next/link";
import type { AppointmentStatus, Prisma } from "@prisma/client";
import { CalendarDays, ChevronLeft, ChevronRight, List, Plus, Search } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { addDaysKey, clinicDateKey, clinicDayRange, clinicTime, dayOfWeek, formatClinicDate, isDateKey } from "@/lib/time";
import { cn } from "@/lib/utils";
import { AppointmentRow, apptInclude } from "@/components/admin/appointment-row";
import { ButtonLink, Card, EmptyState, PageHeader, STATUS_META } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Rendez-vous" };

const STATUSES: AppointmentStatus[] = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"];
const RANGES = { upcoming: "À venir", today: "Aujourd'hui", past: "Passés", all: "Tous" } as const;
const PAGE_SIZE = 30;

export default async function AppointmentsPage({ searchParams }: PageProps<"/admin/appointments">) {
  const user = await requirePermission("appointments.view");
  const sp = await searchParams;
  const view = sp.view === "week" ? "week" : "list";
  const canManage = can(user.role, "appointments.manage");

  return (
    <>
      <PageHeader
        title="Rendez-vous"
        description="Agenda du cabinet, demandes en ligne et historique."
        actions={
          <>
            <div className="flex rounded-xl border border-ink/10 bg-white p-1">
              <Link href="/admin/appointments" className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold", view === "list" ? "bg-ink text-white" : "text-ink/50")}>
                <List className="size-4" /> Liste
              </Link>
              <Link href="/admin/appointments?view=week" className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold", view === "week" ? "bg-ink text-white" : "text-ink/50")}>
                <CalendarDays className="size-4" /> Semaine
              </Link>
            </div>
            {canManage && (
              <ButtonLink href="/admin/appointments/new" variant="brand">
                <Plus className="size-4" /> Nouveau
              </ButtonLink>
            )}
          </>
        }
      />
      {view === "week" ? <WeekView date={typeof sp.date === "string" ? sp.date : undefined} /> : <ListView sp={sp} canManage={canManage} />}
    </>
  );
}

async function ListView({ sp, canManage }: { sp: Record<string, string | string[] | undefined>; canManage: boolean }) {
  const status = STATUSES.includes(sp.status as AppointmentStatus) ? (sp.status as AppointmentStatus) : undefined;
  const range = (Object.keys(RANGES) as (keyof typeof RANGES)[]).includes(sp.range as keyof typeof RANGES) ? (sp.range as keyof typeof RANGES) : "upcoming";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const today = clinicDayRange(clinicDateKey());

  const where: Prisma.AppointmentWhereInput = {
    status,
    startsAt: range === "upcoming" ? { gte: today.start } : range === "today" ? { gte: today.start, lt: today.end } : range === "past" ? { lt: today.start } : undefined,
    OR: q
      ? [
          { reference: { contains: q, mode: "insensitive" } },
          { patient: { firstName: { contains: q, mode: "insensitive" } } },
          { patient: { lastName: { contains: q, mode: "insensitive" } } },
          { patient: { phone: { contains: q.replace(/\D/g, "") || q } } },
        ]
      : undefined,
  };
  const [items, total, counts] = await Promise.all([
    db.appointment.findMany({
      where,
      include: apptInclude,
      orderBy: { startsAt: range === "past" || range === "all" ? "desc" : "asc" },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
    }),
    db.appointment.count({ where }),
    db.appointment.groupBy({ by: ["status"], where: { ...where, status: undefined }, _count: true }),
  ]);
  const countOf = (s: AppointmentStatus) => counts.find((c) => c.status === s)?._count ?? 0;
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { status, range, q: q || undefined, ...patch };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    return `/admin/appointments?${p}`;
  };

  // group by day
  const groups = new Map<string, typeof items>();
  items.forEach((a) => {
    const k = clinicDateKey(a.startsAt);
    groups.set(k, [...(groups.get(k) ?? []), a]);
  });

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="scrollbar-none flex gap-1 overflow-x-auto">
          {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((r) => (
            <Link key={r} href={qs({ range: r, status: undefined })} className={cn("shrink-0 rounded-xl px-3.5 py-2 text-sm font-semibold", range === r ? "bg-white text-ink shadow-soft" : "text-ink/50 hover:text-ink")}>
              {RANGES[r]}
            </Link>
          ))}
        </div>
        <form className="relative w-full lg:w-80">
          <input type="hidden" name="range" value={range} />
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
          <input name="q" defaultValue={q} placeholder="Patient, téléphone, référence…" className="field ps-9" />
        </form>
      </div>
      <div className="scrollbar-none mb-4 flex gap-2 overflow-x-auto">
        <Link href={qs({ status: undefined })} className={cn("shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset", !status ? "bg-ink text-white ring-ink" : "bg-white text-ink/60 ring-ink/10")}>
          Tous · {counts.reduce((a, c) => a + c._count, 0)}
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={qs({ status: s })} className={cn("shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset", status === s ? STATUS_META[s].className : "bg-white text-ink/60 ring-ink/10")}>
            {STATUS_META[s].label} · {countOf(s)}
          </Link>
        ))}
      </div>

      <Card className="overflow-hidden">
        {items.length === 0 ? (
          <EmptyState icon={<CalendarDays className="size-6" />} title="Aucun rendez-vous" text="Aucun résultat pour ces filtres." />
        ) : (
          [...groups.entries()].map(([day, list]) => (
            <div key={day}>
              <p className="sticky top-14 z-10 border-y border-ink/[0.05] bg-mist/90 px-5 py-2 text-xs font-bold text-ink/50 backdrop-blur first-letter:uppercase lg:top-0">
                {formatClinicDate(list[0]!.startsAt, "fr", { year: "numeric" })} · {list.length}
              </p>
              <div className="divide-y divide-ink/[0.05]">
                {list.map((a) => (
                  <AppointmentRow key={a.id} a={a} canManage={canManage} />
                ))}
              </div>
            </div>
          ))
        )}
      </Card>
      {total > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-ink/50">
            {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} sur {total}
          </span>
          <div className="flex gap-2">
            {page > 1 && <ButtonLink href={qs({ page: String(page - 1) })} variant="secondary" size="sm">Précédent</ButtonLink>}
            {page * PAGE_SIZE < total && <ButtonLink href={qs({ page: String(page + 1) })} variant="secondary" size="sm">Suivant</ButtonLink>}
          </div>
        </div>
      )}
    </>
  );
}

async function WeekView({ date }: { date?: string }) {
  const anchor = isDateKey(date) ? date : clinicDateKey();
  const monday = addDaysKey(anchor, -((dayOfWeek(anchor) + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDaysKey(monday, i));
  const today = clinicDateKey();
  const items = await db.appointment.findMany({
    where: { startsAt: { gte: clinicDayRange(monday).start, lt: clinicDayRange(addDaysKey(monday, 7)).start }, status: { not: "CANCELLED" } },
    include: apptInclude,
    orderBy: { startsAt: "asc" },
  });
  const visibleDays = days.filter((d, i) => i < 6 || items.some((a) => clinicDateKey(a.startsAt) === d));

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-lg font-extrabold first-letter:uppercase">
          {formatClinicDate(clinicDayRange(monday).start, "fr", { weekday: undefined, day: "numeric", month: "long" })} –{" "}
          {formatClinicDate(clinicDayRange(days[6]!).start, "fr", { weekday: undefined, day: "numeric", month: "long", year: "numeric" })}
        </p>
        <div className="flex gap-1">
          <ButtonLink href={`/admin/appointments?view=week&date=${addDaysKey(monday, -7)}`} variant="secondary" size="sm" aria-label="Semaine précédente">
            <ChevronLeft className="size-4" />
          </ButtonLink>
          <ButtonLink href="/admin/appointments?view=week" variant="secondary" size="sm">Aujourd&apos;hui</ButtonLink>
          <ButtonLink href={`/admin/appointments?view=week&date=${addDaysKey(monday, 7)}`} variant="secondary" size="sm" aria-label="Semaine suivante">
            <ChevronRight className="size-4" />
          </ButtonLink>
        </div>
      </div>
      <div className="scrollbar-none -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="grid min-w-[56rem] gap-3" style={{ gridTemplateColumns: `repeat(${visibleDays.length}, minmax(0, 1fr))` }}>
          {visibleDays.map((d) => {
            const list = items.filter((a) => clinicDateKey(a.startsAt) === d);
            return (
              <div key={d} className={cn("flex min-h-96 flex-col rounded-3xl border p-2", d === today ? "border-brand-300 bg-brand-50/50" : "border-ink/[0.06] bg-white")}>
                <div className="px-2 pt-1 pb-3">
                  <p className={cn("text-xs font-bold uppercase", d === today ? "text-brand-600" : "text-ink/40")}>
                    {formatClinicDate(clinicDayRange(d).start, "fr", { weekday: "short", month: undefined, day: undefined })}
                  </p>
                  <p className="text-2xl font-extrabold">{Number(d.slice(8))}</p>
                </div>
                <div className="flex flex-1 flex-col gap-1.5">
                  {list.map((a) => (
                    <Link
                      key={a.id}
                      href={`/admin/appointments/${a.id}`}
                      className={cn("rounded-xl border-s-4 bg-white p-2.5 text-xs shadow-soft transition hover:-translate-y-0.5", a.status === "PENDING" && "bg-amber-50/80")}
                      style={{ borderColor: a.dentist?.color ?? "#94a3b8" }}
                    >
                      <p className="font-bold tabular-nums">
                        {clinicTime(a.startsAt)}–{clinicTime(a.endsAt)}
                      </p>
                      <p className="mt-0.5 truncate font-semibold">{a.patient.firstName} {a.patient.lastName}</p>
                      <p className="truncate text-ink/45">{a.service?.nameFr ?? "Consultation"}</p>
                      {a.status !== "CONFIRMED" && <p className={cn("mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold", STATUS_META[a.status].className)}>{STATUS_META[a.status].label}</p>}
                    </Link>
                  ))}
                  {!list.length && <p className="px-2 text-xs text-ink/25">—</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
