"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";
import type { Locale } from "@/lib/i18n";

const LABELS: Record<Locale, string> = { fr: "FR", ar: "ع", en: "EN" };

/** Pass the display utility in `className` (e.g. "flex" or "hidden sm:flex"). */
export function LanguageSwitcher({ locale, className }: { locale: Locale; className?: string }) {
  const pathname = usePathname();
  const rest = pathname.replace(/^\/(fr|ar|en)(?=\/|$)/, "");
  return (
    <div className={cx("items-center rounded-full border border-ink/10 bg-white/80 p-1 text-xs font-bold", className)} role="group" aria-label="Langue">
      {(["fr", "ar", "en"] as const).map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          onClick={() => {
            document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
          }}
          className={cx(
            "flex h-8 min-w-8 items-center justify-center rounded-full px-2 transition",
            l === locale ? "bg-ink text-white" : "text-ink/60 hover:text-ink",
          )}
          aria-current={l === locale ? "true" : undefined}
        >
          {LABELS[l]}
        </Link>
      ))}
    </div>
  );
}
