import { Suspense } from "react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { Sidebar, type NavItem } from "@/components/admin/sidebar";
import { ForcePasswordChange } from "@/components/admin/force-password";

/** Staff pages render per request (session + live data). */
export const instant = false;

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [pending, unread] = await Promise.all([
    can(user.role, "appointments.view") ? db.appointment.count({ where: { status: "PENDING", startsAt: { gte: new Date() } } }) : 0,
    can(user.role, "messages.manage") ? db.contactMessage.count({ where: { read: false, archived: false } }) : 0,
  ]);

  const all: (NavItem & { show: boolean })[] = [
    { href: "/admin", label: "Tableau de bord", icon: "dashboard", show: can(user.role, "dashboard.view") },
    { href: "/admin/appointments", label: "Rendez-vous", icon: "calendar", badge: pending, show: can(user.role, "appointments.view") },
    { href: "/admin/patients", label: "Patients", icon: "users", show: can(user.role, "patients.view") },
    { href: "/admin/messages", label: "Messages", icon: "inbox", badge: unread, show: can(user.role, "messages.manage") },
    { href: "/admin/services", label: "Soins", icon: "sparkles", section: "Site web", show: can(user.role, "content.manage") },
    { href: "/admin/gallery", label: "Galerie", icon: "images", section: "Site web", show: can(user.role, "content.manage") },
    { href: "/admin/reviews", label: "Avis", icon: "quote", section: "Site web", show: can(user.role, "content.manage") },
    { href: "/admin/schedule", label: "Horaires & réservations", icon: "clock", section: "Cabinet", show: can(user.role, "schedule.manage") },
    { href: "/admin/settings", label: "Paramètres", icon: "settings", section: "Cabinet", show: can(user.role, "settings.manage") },
    { href: "/admin/team", label: "Équipe & accès", icon: "shield", section: "Cabinet", show: can(user.role, "users.manage") },
    { href: "/admin/activity", label: "Journal d'activité", icon: "history", section: "Cabinet", show: can(user.role, "activity.view") },
  ];
  const items: NavItem[] = all.filter((i) => i.show);

  return (
    <div className="lg:flex lg:min-h-full">
      <Sidebar items={items} user={{ name: user.name, email: user.email, role: user.role, color: user.color }} />
      <main className="min-w-0 flex-1 px-4 pt-20 pb-16 sm:px-8 lg:pt-10">
        <div className="mx-auto max-w-7xl">{user.mustChangePassword ? <ForcePasswordChange /> : children}</div>
      </main>
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="lg:flex lg:min-h-full">
      <aside className="hidden w-72 shrink-0 border-e border-ink/5 bg-white lg:block" />
      <main className="flex-1 px-8 pt-10">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="h-9 w-64 animate-pulse rounded-xl bg-ink/5" />
          <div className="grid gap-4 sm:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-3xl bg-white" />
            ))}
          </div>
          <div className="h-96 animate-pulse rounded-3xl bg-white" />
        </div>
      </main>
    </div>
  );
}
