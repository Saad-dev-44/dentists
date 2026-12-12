"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Phone,
  Stethoscope,
} from "lucide-react";
import { cn, telHref } from "@/lib/utils";
import type { Dictionary, Locale } from "@/lib/i18n";
import { submitBooking, type BookingResult } from "@/lib/actions/public";
import { ServiceIcon } from "./icons";

type Svc = { id: string; slug: string; name: string; duration: number; icon: string };
type Window = { enabled: boolean; from: string; to: string; closedDates: string[]; closedWeekdays: number[] };
type Slot = { time: string; available: boolean };

const intl = { fr: "fr-MA", ar: "ar-MA", en: "en-GB" } as const;

function keyOf(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function fromKey(k: string) {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y!, m! - 1, d!);
}

export function BookingWizard({
  locale,
  services,
  t,
  phone,
}: {
  locale: Locale;
  services: Svc[];
  t: Dictionary["booking"];
  phone: string;
}) {
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [serviceChosen, setServiceChosen] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [win, setWin] = useState<Window | null>(null);
  const [slotState, setSlotState] = useState<{ key: string; slots: Slot[] } | null>(null);
  const slotKey = `${date}|${serviceId}`;
  const slots = slotState?.key === slotKey ? slotState.slots : null;
  const loadSlots = (d: string, sid: string | null) => {
    const key = `${d}|${sid}`;
    return fetch(`/api/booking/slots?date=${d}${sid ? `&service=${sid}` : ""}`)
      .then((r) => r.json())
      .then((res) => setSlotState({ key, slots: res.slots ?? [] }))
      .catch(() => setSlotState({ key, slots: [] }));
  };
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Extract<BookingResult, { ok: true }> | null>(null);
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "", email: "", note: "", consent: false, website: "" });

  // Deep link: /booking?service=implantologie
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("service");
    const match = slug && services.find((s) => s.slug === slug);
    if (match) {
      // URL is only readable after hydration; preselect the service once.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setServiceId(match.id);
      setServiceChosen(true);
      setStep(1);
    }
  }, [services]);

  useEffect(() => {
    fetch("/api/booking/window")
      .then((r) => r.json())
      .then(setWin)
      .catch(() => setWin({ enabled: true, from: keyOf(new Date()), to: keyOf(new Date(Date.now() + 45 * 864e5)), closedDates: [], closedWeekdays: [0] }));
  }, []);

  useEffect(() => {
    if (date) loadSlots(date, serviceId);
  }, [date, serviceId]);

  const service = services.find((s) => s.id === serviceId) ?? null;
  const fmtDate = (k: string) =>
    new Intl.DateTimeFormat(intl[locale], { weekday: "long", day: "numeric", month: "long" }).format(fromKey(k));

  const submit = () => {
    setError(null);
    if (!date || !time) return;
    startTransition(async () => {
      const res = await submitBooking({
        serviceId,
        date,
        time,
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        email: form.email,
        note: form.note,
        locale,
        consent: form.consent as true,
        website: form.website,
      });
      if (res.ok) {
        setResult(res);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setError(t[res.error === "disabled" ? "disabled" : res.error]);
        if (res.error === "slotTaken") {
          setTime(null);
          setStep(2);
          setSlotState(null);
          loadSlots(date, serviceId);
        }
      }
    });
  };

  if (win && !win.enabled) {
    return (
      <div className="card p-10 text-center">
        <p className="text-lg font-semibold">{t.disabled}</p>
        <a href={telHref(phone)} className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-bold text-white">
          <Phone className="size-4" /> {phone}
        </a>
      </div>
    );
  }

  if (result) return <Success result={result} t={t} locale={locale} serviceName={service?.name ?? t.notSure} onReset={() => location.reload()} />;

  const canNext = [serviceChosen, !!date, !!time, true][step];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="card overflow-hidden lg:col-span-8">
        {/* Stepper */}
        <div className="flex border-b border-ink/5">
          {t.steps.map((label, i) => (
            <button
              key={label}
              type="button"
              disabled={i > step}
              onClick={() => setStep(i)}
              className={cn(
                "relative flex flex-1 items-center justify-center gap-2 px-2 py-4 text-xs font-bold transition sm:text-sm",
                i === step ? "text-ink" : i < step ? "text-brand-600" : "text-ink/30",
              )}
            >
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full text-[11px]",
                  i < step ? "bg-brand-500 text-white" : i === step ? "bg-ink text-white" : "bg-ink/5",
                )}
              >
                {i < step ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span className="hidden sm:inline">{label}</span>
              {i === step && <motion.span layoutId="step-underline" className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-brand-500" />}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25 }}>
              {step === 0 && (
                <div>
                  <h2 className="text-xl font-extrabold">{t.chooseService}</h2>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {services.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setServiceId(s.id);
                          setServiceChosen(true);
                          setTime(null);
                          setStep(1);
                        }}
                        className={cn(
                          "flex items-center gap-4 rounded-2xl border p-4 text-start transition hover:border-brand-300 hover:bg-brand-50/40",
                          serviceId === s.id && serviceChosen ? "border-brand-500 bg-brand-50 ring-4 ring-brand-500/10" : "border-ink/10",
                        )}
                      >
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-soft">
                          <ServiceIcon name={s.icon} className="size-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{s.name}</span>
                          <span className="flex items-center gap-1 text-xs text-ink/50">
                            <Clock className="size-3" /> ~{s.duration} min
                          </span>
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setServiceId(null);
                        setServiceChosen(true);
                        setStep(1);
                      }}
                      className={cn(
                        "flex items-center gap-4 rounded-2xl border border-dashed p-4 text-start transition hover:border-brand-300 sm:col-span-2",
                        serviceChosen && !serviceId ? "border-brand-500 bg-brand-50" : "border-ink/15",
                      )}
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ink text-white">
                        <Stethoscope className="size-5" />
                      </span>
                      <span className="font-bold">{t.notSure}</span>
                    </button>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="text-xl font-extrabold">{t.chooseDate}</h2>
                  {win ? (
                    <Calendar
                      win={win}
                      locale={locale}
                      weekdays={t.weekdaysShort}
                      value={date}
                      onChange={(k) => {
                        setDate(k);
                        setTime(null);
                        setStep(2);
                      }}
                    />
                  ) : (
                    <div className="mt-6 h-80 animate-pulse rounded-3xl bg-ink/5" />
                  )}
                </div>
              )}

              {step === 2 && date && (
                <div>
                  <h2 className="text-xl font-extrabold">{t.chooseTime}</h2>
                  <p className="mt-1 text-sm font-semibold text-brand-600 first-letter:uppercase">{fmtDate(date)}</p>
                  {!slots ? (
                    <p className="mt-8 flex items-center gap-2 text-sm text-ink/50">
                      <Loader2 className="size-4 animate-spin" /> {t.loading}
                    </p>
                  ) : slots.filter((s) => s.available).length === 0 ? (
                    <div className="mt-8 rounded-2xl bg-mist p-6 text-sm text-ink-soft">
                      {t.noSlots}
                      <button type="button" onClick={() => setStep(1)} className="mt-3 block font-bold text-brand-600">
                        ← {t.chooseDate}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-6 space-y-6">
                      {[
                        { label: t.morning, list: slots.filter((s) => s.time < "13:00") },
                        { label: t.afternoon, list: slots.filter((s) => s.time >= "13:00") },
                      ]
                        .filter((g) => g.list.length)
                        .map((g) => (
                          <div key={g.label}>
                            <p className="mb-3 text-xs font-bold tracking-widest text-ink/40 uppercase">{g.label}</p>
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                              {g.list.map((s) => (
                                <button
                                  key={s.time}
                                  type="button"
                                  disabled={!s.available}
                                  onClick={() => {
                                    setTime(s.time);
                                    setStep(3);
                                  }}
                                  className={cn(
                                    "rounded-xl border py-3 text-sm font-bold tabular-nums transition",
                                    time === s.time
                                      ? "border-brand-500 bg-brand-500 text-white shadow-glow"
                                      : s.available
                                        ? "border-ink/10 hover:border-brand-400 hover:text-brand-600"
                                        : "cursor-not-allowed border-transparent bg-ink/[0.03] text-ink/20 line-through",
                                  )}
                                  dir="ltr"
                                >
                                  {s.time}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {step === 3 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submit();
                  }}
                >
                  <h2 className="text-xl font-extrabold">{t.yourDetails}</h2>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <Field label={t.firstName} value={form.firstName} onChange={(v) => setForm({ ...form, firstName: v })} required autoComplete="given-name" />
                    <Field label={t.lastName} value={form.lastName} onChange={(v) => setForm({ ...form, lastName: v })} required autoComplete="family-name" />
                    <Field label={t.phone} value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} required type="tel" autoComplete="tel" placeholder="06 00 00 00 00" dir="ltr" />
                    <Field label={t.email} value={form.email} onChange={(v) => setForm({ ...form, email: v })} type="email" autoComplete="email" dir="ltr" />
                    <label className="sm:col-span-2">
                      <span className="label">{t.note}</span>
                      <textarea
                        className="field min-h-24 resize-y"
                        value={form.note}
                        onChange={(e) => setForm({ ...form, note: e.target.value })}
                        placeholder={t.notePlaceholder}
                        maxLength={1000}
                      />
                    </label>
                    {/* honeypot */}
                    <input type="text" tabIndex={-1} autoComplete="off" className="hidden" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} aria-hidden />
                    <label className="flex items-start gap-3 text-sm text-ink-soft sm:col-span-2">
                      <input
                        type="checkbox"
                        required
                        checked={form.consent}
                        onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                        className="mt-0.5 size-5 rounded accent-brand-500"
                      />
                      {t.consent}
                    </label>
                  </div>
                  {error && <p className="mt-5 rounded-xl bg-accent-50 px-4 py-3 text-sm font-semibold text-accent-600">{error}</p>}
                  <button
                    type="submit"
                    disabled={pending}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-7 py-4 text-base font-bold text-white shadow-glow transition hover:bg-brand-600 disabled:opacity-60 sm:w-auto"
                  >
                    {pending ? <Loader2 className="size-5 animate-spin" /> : <Check className="size-5" />}
                    {t.submit}
                  </button>
                </form>
              )}
            </motion.div>
          </AnimatePresence>

          {step > 0 && step < 3 && (
            <div className="mt-8 flex justify-between border-t border-ink/5 pt-5">
              <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-2 text-sm font-bold text-ink/60 hover:text-ink">
                <ArrowLeft className="size-4 rtl:-scale-x-100" /> {t.change}
              </button>
              <button
                type="button"
                disabled={!canNext}
                onClick={() => setStep(step + 1)}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white disabled:opacity-30"
              >
                <ArrowRight className="size-4 rtl:-scale-x-100" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <aside className="space-y-4 lg:col-span-4">
        <div className="card p-6 lg:sticky lg:top-28">
          <p className="text-xs font-bold tracking-widest text-ink/40 uppercase">{t.summary}</p>
          <dl className="mt-4 space-y-4 text-sm">
            <SummaryRow icon={<Stethoscope className="size-4" />} label={t.steps[0]!} value={serviceChosen ? (service?.name ?? t.notSure) : null} onEdit={() => setStep(0)} edit={t.change} />
            <SummaryRow icon={<CalendarDays className="size-4" />} label={t.steps[1]!} value={date ? fmtDate(date) : null} onEdit={() => setStep(1)} edit={t.change} />
            <SummaryRow icon={<Clock className="size-4" />} label={t.steps[2]!} value={time} onEdit={() => date && setStep(2)} edit={t.change} />
          </dl>
        </div>
        <div className="rounded-4xl bg-accent-50 p-6">
          <p className="font-extrabold text-accent-600">{t.urgentTitle}</p>
          <p className="mt-1 text-sm text-ink-soft">{t.urgentText}</p>
          <a href={telHref(phone)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent-500 px-5 py-2.5 text-sm font-bold text-white">
            <Phone className="size-4" /> <span dir="ltr">{phone}</span>
          </a>
        </div>
      </aside>
    </div>
  );
}

function SummaryRow({ icon, label, value, onEdit, edit }: { icon: React.ReactNode; label: string; value: string | null; onEdit: () => void; edit: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", value ? "bg-brand-50 text-brand-600" : "bg-ink/5 text-ink/30")}>{icon}</span>
      <div className="min-w-0 flex-1">
        <dt className="text-xs text-ink/40">{label}</dt>
        <dd className={cn("font-bold first-letter:uppercase", !value && "text-ink/25")}>{value ?? "—"}</dd>
      </div>
      {value && (
        <button type="button" onClick={onEdit} className="text-xs font-bold text-brand-600">
          {edit}
        </button>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  ...rest
}: { label: string; value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <label>
      <span className="label">{label}</span>
      <input className="field" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
    </label>
  );
}

function Calendar({
  win,
  locale,
  weekdays,
  value,
  onChange,
}: {
  win: Window;
  locale: Locale;
  weekdays: string[];
  value: string | null;
  onChange: (k: string) => void;
}) {
  const first = fromKey(win.from);
  const last = fromKey(win.to);
  const [cursor, setCursor] = useState(() => new Date((value ? fromKey(value) : first).getFullYear(), (value ? fromKey(value) : first).getMonth(), 1));

  const days = useMemo(() => {
    const start = new Date(cursor);
    const offset = (start.getDay() + 6) % 7; // Monday first
    const cells: (Date | null)[] = Array.from({ length: offset }, () => null);
    const count = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= count; d++) cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    return cells;
  }, [cursor]);

  const canPrev = cursor > new Date(first.getFullYear(), first.getMonth(), 1);
  const canNext = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1) <= last;
  const orderedWeekdays = [1, 2, 3, 4, 5, 6, 0].map((i) => weekdays[i]);

  return (
    <div className="mt-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-lg font-extrabold first-letter:uppercase">
          {new Intl.DateTimeFormat(intl[locale], { month: "long", year: "numeric" }).format(cursor)}
        </p>
        <div className="flex gap-1">
          <button type="button" disabled={!canPrev} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="flex size-10 items-center justify-center rounded-full border border-ink/10 disabled:opacity-30" aria-label="Previous month">
            <ChevronLeft className="size-4 rtl:-scale-x-100" />
          </button>
          <button type="button" disabled={!canNext} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="flex size-10 items-center justify-center rounded-full border border-ink/10 disabled:opacity-30" aria-label="Next month">
            <ChevronRight className="size-4 rtl:-scale-x-100" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {orderedWeekdays.map((w, i) => (
          <span key={i} className="pb-2 text-xs font-bold text-ink/35">
            {w}
          </span>
        ))}
        {days.map((d, i) => {
          if (!d) return <span key={i} />;
          const k = keyOf(d);
          const disabled = k < win.from || k > win.to || win.closedWeekdays.includes(d.getDay()) || win.closedDates.includes(k);
          const selected = value === k;
          const today = k === win.from;
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onChange(k)}
              className={cn(
                "relative aspect-square rounded-2xl text-sm font-bold tabular-nums transition sm:aspect-[1.3]",
                selected ? "bg-brand-500 text-white shadow-glow" : disabled ? "text-ink/15" : "bg-mist hover:bg-brand-100 hover:text-brand-700",
              )}
            >
              {d.getDate()}
              {today && !selected && <span className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent-500" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Success({
  result,
  t,
  locale,
  serviceName,
  onReset,
}: {
  result: Extract<BookingResult, { ok: true }>;
  t: Dictionary["booking"];
  locale: Locale;
  serviceName: string;
  onReset: () => void;
}) {
  const start = new Date(result.startsAt);
  const end = new Date(result.endsAt);
  const when = new Intl.DateTimeFormat(intl[locale], {
    timeZone: "Africa/Casablanca",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(start);

  const downloadIcs = () => {
    const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Cabinet Dentaire Lefrarni//FR",
      "BEGIN:VEVENT",
      `UID:${result.reference}@drakramlefrarni.com`,
      `DTSTAMP:${f(new Date())}`,
      `DTSTART:${f(start)}`,
      `DTEND:${f(end)}`,
      `SUMMARY:${serviceName} — Dr. Akram Lefrarni`,
      "LOCATION:Boulevard Abdelkhalek Torres\\, Immeuble N° 264\\, 1er étage\\, Oujda",
      `DESCRIPTION:Ref ${result.reference}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `rendez-vous-${result.reference}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card mx-auto max-w-2xl overflow-hidden text-center">
      <div className="bg-gradient-to-br from-brand-500 to-brand-700 px-8 py-12 text-white">
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.15 }}
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-white text-brand-600"
        >
          <Check className="size-8" strokeWidth={3} />
        </motion.span>
        <h2 className="mt-6 text-3xl font-extrabold">{t.successTitle}</h2>
        <p className="mx-auto mt-3 max-w-md text-white/80">{t.successText}</p>
      </div>
      <div className="space-y-4 p-8">
        <div className="grid gap-3 text-start sm:grid-cols-2">
          <div className="rounded-2xl bg-mist p-4">
            <p className="text-xs text-ink/50">{t.reference}</p>
            <p className="font-mono text-lg font-bold tracking-wider" dir="ltr">{result.reference}</p>
          </div>
          <div className="rounded-2xl bg-mist p-4">
            <p className="text-xs text-ink/50">{serviceName}</p>
            <p className="font-bold first-letter:uppercase">{when}</p>
          </div>
        </div>
        <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
          <button type="button" onClick={downloadIcs} className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white">
            <CalendarPlus className="size-4" /> {t.addToCalendar}
          </button>
          <button type="button" onClick={onReset} className="rounded-full border border-ink/10 px-6 py-3 text-sm font-bold">
            {t.newBooking}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
