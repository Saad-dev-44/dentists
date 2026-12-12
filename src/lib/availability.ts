import "server-only";
import { db } from "@/lib/db";
import {
  addDaysKey,
  clinicDateKey,
  clinicDayRange,
  clinicToUtc,
  dayOfWeek,
  minutesToTime,
  timeToMinutes,
} from "@/lib/time";

export type Slot = { time: string; available: boolean };

type Rules = {
  slotMinutes: number;
  minNoticeHours: number;
  maxDaysAhead: number;
  slotCapacity: number;
  bookingEnabled: boolean;
};

async function loadRules(): Promise<Rules> {
  const s = await db.settings.findUnique({ where: { id: 1 } });
  return {
    slotMinutes: s?.slotMinutes ?? 30,
    minNoticeHours: s?.minNoticeHours ?? 2,
    maxDaysAhead: s?.maxDaysAhead ?? 45,
    slotCapacity: s?.slotCapacity ?? 1,
    bookingEnabled: s?.bookingEnabled ?? true,
  };
}

/** Is the clinic open that day (opening hours + exceptional closures)? */
export async function isOpenDay(dateKey: string) {
  const [hours, closed] = await Promise.all([
    db.openingHour.findUnique({ where: { dayOfWeek: dayOfWeek(dateKey) } }),
    db.closedDay.findUnique({ where: { date: new Date(`${dateKey}T00:00:00Z`) } }),
  ]);
  if (closed) return { open: false as const, hours: null };
  if (!hours || !hours.isOpen) return { open: false as const, hours: null };
  return { open: true as const, hours };
}

/**
 * Computes bookable slots for one clinic-local day.
 * A slot is available when fewer than `slotCapacity` active appointments overlap it.
 */
export async function getSlots(dateKey: string, durationMin: number, opts: { ignoreNotice?: boolean } = {}) {
  const rules = await loadRules();
  const today = clinicDateKey();
  if (!opts.ignoreNotice) {
    if (!rules.bookingEnabled) return [];
    if (dateKey < today || dateKey > addDaysKey(today, rules.maxDaysAhead)) return [];
  }

  const day = await isOpenDay(dateKey);
  if (!day.open) return [];
  const { hours } = day;

  const step = rules.slotMinutes;
  const duration = Math.max(step, Math.ceil(durationMin / step) * step);
  const open = timeToMinutes(hours.openTime);
  const close = timeToMinutes(hours.closeTime);
  const bStart = hours.breakStart ? timeToMinutes(hours.breakStart) : null;
  const bEnd = hours.breakEnd ? timeToMinutes(hours.breakEnd) : null;

  const { start, end } = clinicDayRange(dateKey);
  const booked = await db.appointment.findMany({
    where: { status: { in: ["PENDING", "CONFIRMED"] }, startsAt: { lt: end }, endsAt: { gt: start } },
    select: { startsAt: true, endsAt: true },
  });

  const earliest = Date.now() + rules.minNoticeHours * 36e5;
  const slots: Slot[] = [];
  for (let m = open; m + duration <= close; m += step) {
    if (bStart !== null && bEnd !== null && m < bEnd && m + duration > bStart) continue;
    const time = minutesToTime(m);
    const s = clinicToUtc(dateKey, time).getTime();
    const e = s + duration * 60_000;
    const overlapping = booked.filter((b) => b.startsAt.getTime() < e && b.endsAt.getTime() > s).length;
    const tooSoon = !opts.ignoreNotice && s < earliest;
    slots.push({ time, available: !tooSoon && overlapping < rules.slotCapacity });
  }
  return slots;
}

export async function bookingWindow() {
  const rules = await loadRules();
  const today = clinicDateKey();
  const closed = await db.closedDay.findMany({
    where: { date: { gte: new Date(`${today}T00:00:00Z`) } },
    select: { date: true },
  });
  const hours = await db.openingHour.findMany();
  return {
    enabled: rules.bookingEnabled,
    from: today,
    to: addDaysKey(today, rules.maxDaysAhead),
    closedDates: closed.map((c) => c.date.toISOString().slice(0, 10)),
    closedWeekdays: [0, 1, 2, 3, 4, 5, 6].filter((d) => {
      const h = hours.find((x) => x.dayOfWeek === d);
      return h ? !h.isOpen : d === 0;
    }),
  };
}
