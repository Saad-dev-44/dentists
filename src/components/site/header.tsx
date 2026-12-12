"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { cn, telHref } from "@/lib/utils";
import type { Dictionary, Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "./language-switcher";

export function Header({ locale, nav, phone, announcement }: { locale: Locale; nav: Dictionary["nav"]; phone: string; announcement?: string | null }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const links = [
    { href: `/${locale}/services`, label: nav.services },
    { href: `/${locale}/about`, label: nav.about },
    { href: `/${locale}/gallery`, label: nav.gallery },
    { href: `/${locale}/reviews`, label: nav.reviews },
    { href: `/${locale}/contact`, label: nav.contact },
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
        {announcement && !scrolled && (
          <p className="mx-auto mb-2 max-w-7xl rounded-full bg-ink px-4 py-2 text-center text-xs font-semibold text-white">{announcement}</p>
        )}
        <div
          className={cn(
            "mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full px-3 py-2 transition-all duration-500 sm:px-4",
            scrolled || open ? "glass shadow-soft" : "border border-transparent",
          )}
        >
          <Link href={`/${locale}`} className="relative flex shrink-0 items-center ps-2" aria-label="Accueil">
            <Image src="/images/logo.png" alt="Dr. Akram Lefrarni — Cabinet dentaire spécialisé" width={1000} height={555} priority className="h-10 w-auto sm:h-11" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  isActive(l.href) ? "text-ink" : "text-ink/60 hover:text-ink",
                )}
              >
                {isActive(l.href) && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-white shadow-soft" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />
                )}
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher locale={locale} className="hidden sm:flex" />
            <a href={telHref(phone)} className="hidden size-10 items-center justify-center rounded-full border border-ink/10 bg-white text-ink transition hover:border-brand-300 hover:text-brand-600 md:flex" aria-label={nav.call}>
              <Phone className="size-4" />
            </a>
            <Link
              href={`/${locale}/booking`}
              className="group hidden items-center gap-1.5 rounded-full bg-ink py-2.5 ps-5 pe-4 text-sm font-semibold text-white shadow-lift transition hover:bg-brand-600 sm:inline-flex"
            >
              {nav.book}
              <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex size-11 items-center justify-center rounded-full bg-ink text-white lg:hidden"
              aria-expanded={open}
              aria-label={open ? nav.close : nav.menu}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-sand/95 px-6 pt-28 pb-10 backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col gap-1">
              {[{ href: `/${locale}`, label: nav.home }, ...links].map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i + 0.05 }}>
                  <Link href={l.href} className="flex items-center justify-between border-b border-ink/5 py-4 text-3xl font-extrabold tracking-tight">
                    {l.label}
                    <ArrowUpRight className="size-6 text-ink/30 rtl:-scale-x-100" />
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="mt-8 flex flex-col gap-3">
              <Link href={`/${locale}/booking`} className="rounded-full bg-brand-500 py-4 text-center text-base font-bold text-white shadow-glow">
                {nav.book}
              </Link>
              <a href={telHref(phone)} className="flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-white py-4 text-base font-bold">
                <Phone className="size-4" /> {phone}
              </a>
              <LanguageSwitcher locale={locale} className="mx-auto mt-4" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
