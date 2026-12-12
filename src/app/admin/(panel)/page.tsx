import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarCheck, CalendarClock, Clock, Hourglass, Inbox, Plus, Settings2, UserPlus, Users } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { addDaysKey, clinicDateKey, clinicDayRange, formatClinicDate } from "@/lib/time";
import { AppointmentRow, apptInclude } from "@/components/admin/appointment-row";
import { ButtonLink, Card, CardHeader, EmptyState, Stat } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  const user = await requirePermission("dashboard.view");
  const denied = (await searchParams).denied;
  // Owner alone in the system → show the getting-started card.
  const onboarding = user.role === "OWNER" && (await db.user.count()) === 1;
  const canManage = can(user.role, "appointments.manage");
  const today = clinicDateKey();
  const { start, end } = clinicDayRange(today);
  const weekEnd = clinicDayRange(addDaysKey(today, 7)).start;
  const monthStart = clinicDayRange(today.slice(0, 8) + "01").start;
  const chartStart = clinicDayRange(addDaysKey(today, -13)).start;

  const [todayList, pendingList, weekCount, newPatients, unread, history] = await Promise.all([
    db.appointment.findMany({ where: { startsAt: { gte: start, lt: end } }, include: apptInclude, orderBy: { startsAt: "asc" } }),
    db.appointment.findMany({ where: { status: "PENDING", startsAt: { gte: new Date() } }, include: apptInclude, orderBy: { startsAt: "asc" }, take: 8 }),
    db.appointment.count({ where: { status: { in: ["PENDING", "CONFIRMED"] }, startsAt: { gte: start, lt: weekEnd } } }),
    db.patient.count({ where: { createdAt: { gte: monthStart } } }),
    can(user.role, "messages.manage") ? db.contactMessage.count({ where: { read: false, archived: false } }) : Promise.resolve(0),
    db.appointment.findMany({
      where: { startsAt: { gte: chartStart, lt: end }, status: { not: "CANCELLED" } },
      select: { startsAt: true, source: true },
    }),
  ]);

  const days = Array.from({ length: 14 }, (_, i) => addDaysKey(today, i - 13));
  const perDay = days.map((d) => ({ d, n: history.filter((h) => clinicDateKey(h.startsAt) === d).length }));
  const max = Math.max(1, ...perDay.map((p) => p.n));
  const online = history.filter((h) => h.source === "WEBSITE").length;
  const activeToday = todayList.filter((a) => a.status !== "CANCELLED");
  const hour = Number(new Intl.DateTimeFormat("fr", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Casablanca" }).format(new Date()));

  return (
    <>
      {denied && (
        <p className="mb-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
          Vous n&apos;avez pas accès à cette page avec votre rôle actuel.
        </p>
      )}
      {onboarding && <GettingStarted />}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-ink/40 first-letter:uppercase">{formatClinicDate(new Date(), "fr", { year: "numeric" })}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
            {hour < 18 ? "Bonjour" : "Bonsoir"}, {user.name.split(" ")[0] === "Dr." ? user.name : user.name.split(" ")[0]} 👋
          </h1>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <ButtonLink href="/admin/patients/new" variant="secondary">
              <UserPlus className="size-4" /> Patient
            </ButtonLink>
            <ButtonLink href="/admin/appointments/new" variant="brand">
              <Plus className="size-4" /> Rendez-vous
            </ButtonLink>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Aujourd'hui" value={activeToday.length} hint={`${todayList.filter((a) => a.status === "COMPLETED").length} terminé(s)`} icon={<CalendarCheck className="size-5" />} />
        <Stat label="En attente" value={pendingList.length} hint="Demandes à confirmer" icon={<Hourglass className="size-5" />} tone="amber" />
        <Stat label="7 prochains jours" value={weekCount} hint="Rendez-vous planifiés" icon={<CalendarClock className="size-5" />} tone="violet" />
        <Stat label="Nouveaux patients" value={newPatients} hint={unread ? `${unread} message(s) non lu(s)` : "Ce mois-ci"} icon={unread ? <Inbox className="size-5" /> : <UserPlus className="size-5" />} tone={unread ? "red" : "green"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Agenda du jour"
            description={`${activeToday.length} rendez-vous`}
            action={<Link href="/admin/appointments?view=week" className="text-sm font-semibold text-brand-600">Agenda complet →</Link>}
          />
          {todayList.length ? (
            <div className="divide-y divide-ink/[0.05]">
              {todayList.map((a) => (
                <AppointmentRow key={a.id} a={a} canManage={canManage} />
              ))}
            </div>
          ) : (
            <EmptyState icon={<CalendarCheck className="size-6" />} title="Aucun rendez-vous aujourd'hui" text="Profitez-en pour rappeler les patients en attente." />
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Activité — 14 jours" description={`${history.length} rendez-vous · ${online} réservés en ligne`} />
            <div className="flex h-44 items-end gap-1.5 px-5 pt-6 pb-4">
              {perDay.map((p) => (
                <div key={p.d} className="group relative flex h-full flex-1 flex-col justify-end">
                  <div
                    className={`w-full rounded-md transition ${p.d === today ? "bg-brand-500" : "bg-brand-200 group-hover:bg-brand-400"}`}
                    style={{ height: `${Math.max(4, (p.n / max) * 100)}%` }}
                  />
                  <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-white opacity-0 group-hover:opacity-100">
                    {p.n} · {p.d.slice(8)}/{p.d.slice(5, 7)}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Demandes à confirmer" action={<Link href="/admin/appointments?status=PENDING" className="text-sm font-semibold text-brand-600">Tout voir</Link>} />
            {pendingList.length ? (
              <div className="divide-y divide-ink/[0.05]">
                {pendingList.slice(0, 5).map((a) => (
                  <Link key={a.id} href={`/admin/appointments/${a.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-mist/60">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold">{a.patient.firstName} {a.patient.lastName}</span>
                      <span className="block truncate text-xs text-ink/45">{a.service?.nameFr ?? "Consultation"}</span>
                    </span>
                    <span className="shrink-0 text-end text-xs font-semibold text-ink/60 first-letter:uppercase">
                      {formatClinicDate(a.startsAt, "fr", { weekday: "short", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState title="Tout est à jour ✨" text="Aucune demande en attente." />
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

const STEPS = [
  {
    href: "/admin/team",
    icon: Users,
    title: "Créer les comptes de l'équipe",
    text: "Administrateurs, secrétaires, assistant(e)s : chacun son accès et ses droits.",
  },
  { href: "/admin/schedule", icon: Clock, title: "Vérifier les horaires", text: "Horaires d'ouverture, jours fermés et règles de réservation." },
  { href: "/admin/settings", icon: Settings2, title: "Compléter les paramètres", text: "Téléphone, WhatsApp, e-mail, réseaux sociaux et annonce du site." },
];

function GettingStarted() {
  return (
    <Card className="mb-8 overflow-hidden">
      <div className="bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-5 text-white">
        <p className="text-xs font-bold tracking-widest text-white/60 uppercase">Installation terminée</p>
        <p className="mt-1 text-xl font-extrabold">Le site est en ligne. Prochaines étapes :</p>
      </div>
      <div className="grid divide-y divide-ink/5 md:grid-cols-3 md:divide-x md:divide-y-0 rtl:md:divide-x-reverse">
        {STEPS.map((s, i) => (
          <Link key={s.href} href={s.href} className="group flex gap-4 p-5 transition hover:bg-brand-50/60">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 group-hover:bg-white">
              <s.icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 font-bold">
                {i + 1}. {s.title}
                <ArrowRight className="size-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
              </span>
              <span className="mt-0.5 block text-sm text-ink/50">{s.text}</span>
            </span>
          </Link>
        ))}
      </div>
    </Card>
  );
}
