import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

/** All clinic times are expressed in Moroccan time (handles the Ramadan GMT switch). */
export const CLINIC_TZ = "Africa/Casablanca";

/** "2027-01-15" in clinic time for the given instant. */
export function clinicDateKey(d: Date = new Date()) {
  return formatInTimeZone(d, CLINIC_TZ, "yyyy-MM-dd");
}

/** "09:30" in clinic time for the given instant. */
export function clinicTime(d: Date) {
  return formatInTimeZone(d, CLINIC_TZ, "HH:mm");
}

/** Clinic-local date + time → UTC instant. */
export function clinicToUtc(dateKey: string, time: string) {
  return fromZonedTime(`${dateKey}T${time}:00`, CLINIC_TZ);
}

/** Day of week (0 = Sunday) of a calendar date key. */
export function dayOfWeek(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).getUTCDay();
}

export function addDaysKey(dateKey: string, days: number) {
  const d = new Date(`${dateKey}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isDateKey(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
}

export function timeToMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h! * 60 + m!;
}

export function minutesToTime(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Start/end UTC instants of a clinic-local calendar day. */
export function clinicDayRange(dateKey: string) {
  return { start: clinicToUtc(dateKey, "00:00"), end: clinicToUtc(addDaysKey(dateKey, 1), "00:00") };
}

const intlLocale = { fr: "fr-MA", ar: "ar-MA", en: "en-GB" } as const;
export type DateLocale = keyof typeof intlLocale;

export function formatClinicDate(d: Date, locale: DateLocale = "fr", opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    timeZone: CLINIC_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    ...opts,
  }).format(d);
}

export function formatClinicDateTime(d: Date, locale: DateLocale = "fr") {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    timeZone: CLINIC_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatShortDate(d: Date, locale: DateLocale = "fr") {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    timeZone: CLINIC_TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}
