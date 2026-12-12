import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Hour = { dayOfWeek: number; isOpen: boolean; openTime: string; closeTime: string; breakStart: string | null; breakEnd: string | null };

export function HoursList({ hours, dict, invert = false }: { hours: Hour[]; dict: Dictionary["hours"]; invert?: boolean }) {
  // Monday first
  const ordered = [1, 2, 3, 4, 5, 6, 0].map((d) => hours.find((h) => h.dayOfWeek === d)).filter(Boolean) as Hour[];
  return (
    <ul className="divide-y divide-current/10">
      {ordered.map((h) => (
        <li key={h.dayOfWeek} className="flex items-center justify-between py-2.5 text-sm">
          <span className={cn("font-semibold", invert ? "text-white/90" : "text-ink")}>{dict.days[h.dayOfWeek]}</span>
          <span className={cn("tabular-nums", invert ? "text-white/60" : "text-ink-soft", !h.isOpen && "opacity-60")} dir="ltr">
            {h.isOpen
              ? h.breakStart && h.breakEnd
                ? `${h.openTime}–${h.breakStart} · ${h.breakEnd}–${h.closeTime}`
                : `${h.openTime} – ${h.closeTime}`
              : dict.closed}
          </span>
        </li>
      ))}
    </ul>
  );
}
