"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CalendarDays,
  Clock,
  ExternalLink,
  History,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import type { Role } from "@prisma/client";
import { cn } from "@/lib/utils";
import { logout } from "@/lib/actions/admin/auth";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import { Avatar } from "./ui";

const ICONS = {
  dashboard: LayoutDashboard,
  calendar: CalendarDays,
  users: Users,
  inbox: Inbox,
  sparkles: Sparkles,
  images: Images,
  quote: MessageSquareQuote,
  clock: Clock,
  settings: Settings,
  shield: ShieldCheck,
  history: History,
};

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number; section?: string };

export function Sidebar({ items, user }: { items: NavItem[]; user: { name: string; email: string; role: Role; color: string } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    // close the mobile drawer on navigation (state adjusted during render)
    setLastPath(pathname);
    setOpen(false);
  }

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const headers = items.map((item, i) => (item.section && item.section !== items[i - 1]?.section ? item.section : null));

  const nav = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <Link href="/admin" className="flex items-center gap-3">
          <Image src="/images/logo.png" alt="" width={180} height={100} sizes="80px" className="h-10 w-auto" />
        </Link>
        <button className="rounded-lg p-2 text-ink/40 lg:hidden" onClick={() => setOpen(false)} aria-label="Fermer">
          <X className="size-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {items.map((item, i) => {
          const Icon = ICONS[item.icon];
          const header = headers[i];
          return (
            <div key={item.href}>
              {header && <p className="px-3 pt-5 pb-2 text-[11px] font-bold tracking-widest text-ink/30 uppercase">{header}</p>}
              <Link
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                  isActive(item.href) ? "bg-ink text-white shadow-soft" : "text-ink/60 hover:bg-ink/[0.04] hover:text-ink",
                )}
              >
                <Icon className={cn("size-[18px]", isActive(item.href) ? "text-brand-300" : "text-ink/35 group-hover:text-ink/60")} />
                <span className="flex-1">{item.label}</span>
                {!!item.badge && (
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", isActive(item.href) ? "bg-white/15" : "bg-accent-500 text-white")}>
                    {item.badge}
                  </span>
                )}
              </Link>
            </div>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-ink/5 p-3">
        <a href="/fr" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-ink/50 hover:bg-ink/[0.04] hover:text-ink">
          <ExternalLink className="size-4" /> Voir le site
        </a>
        <Link
          href="/admin/profile"
          className={cn("flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-ink/[0.04]", pathname === "/admin/profile" && "bg-ink/[0.04]")}
        >
          <Avatar name={user.name} color={user.color} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold">{user.name}</span>
            <span className="block truncate text-xs text-ink/45">{ROLE_LABELS[user.role]}</span>
          </span>
          <UserRound className="size-4 text-ink/30" />
        </Link>
        <form action={logout}>
          <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-ink/50 hover:bg-accent-50 hover:text-accent-600">
            <LogOut className="size-4" /> Déconnexion
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-ink/5 bg-white/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Image src="/images/logo.png" alt="" width={180} height={100} sizes="70px" className="h-9 w-auto" />
        <button onClick={() => setOpen(true)} className="flex size-10 items-center justify-center rounded-xl bg-ink text-white" aria-label="Menu">
          <Menu className="size-5" />
        </button>
      </div>
      {open && <div className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-50 w-72 border-e border-ink/5 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full",
        )}
      >
        {nav}
      </aside>
    </>
  );
}
