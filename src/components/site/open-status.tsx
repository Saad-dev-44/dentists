"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Hour = { dayOfWeek: number; isOpen: boolean; openTime: string; closeTime: string; breakStart: string | null; breakEnd: string | null };

function nowInClinic() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Casablanca",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const wd = parts.find((p) => p.type === "weekday")!.value;
  const h = Number(parts.find((p) => p.type === "hour")!.value);
  const m = Number(parts.find((p) => p.type === "minute")!.value);
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd);
  return { day, minutes: h * 60 + m };
}
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export function OpenStatus({
  hours,
  labels,
  className,
}: {
  hours: Hour[];
  labels: { openNow: string; closedNow: string; closesAt: string; opensAt: string };
  className?: string;
}) {
  const [state, setState] = useState<{ open: boolean; detail: string } | null>(null);

  useEffect(() => {
    const compute = () => {
      const { day, minutes } = nowInClinic();
      const today = hours.find((h) => h.dayOfWeek === day);
      if (today?.isOpen) {
        const o = toMin(today.openTime), c = toMin(today.closeTime);
        const inBreak = today.breakStart && today.breakEnd && minutes >= toMin(today.breakStart) && minutes < toMin(today.breakEnd);
        if (minutes >= o && minutes < c && !inBreak) return setState({ open: true, detail: `${labels.closesAt} ${today.closeTime}` });
        if (minutes < o) return setState({ open: false, detail: `${labels.opensAt} ${today.openTime}` });
      }
      for (let i = 1; i <= 7; i++) {
        const next = hours.find((h) => h.dayOfWeek === (day + i) % 7);
        if (next?.isOpen) return setState({ open: false, detail: `${labels.opensAt} ${next.openTime}` });
      }
      setState({ open: false, detail: "" });
    };
    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, [hours, labels]);

  if (!state) return <span className={cn("inline-block h-5 w-28 animate-pulse rounded-full bg-ink/5", className)} />;
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm font-semibold", className)}>
      <span className={cn("size-2 rounded-full", state.open ? "animate-pulse-dot bg-emerald-500" : "bg-accent-500")} />
      {state.open ? labels.openNow : labels.closedNow}
      {state.detail && <span className="font-normal opacity-60">· {state.detail}</span>}
    </span>
  );
}
