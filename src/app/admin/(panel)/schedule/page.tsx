import type { Metadata } from "next";
import { CalendarX, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { addClosedDay, removeClosedDay, saveBookingRules, saveOpeningHours } from "@/lib/actions/admin/clinic";
import { clinicDateKey, formatClinicDate } from "@/lib/time";
import { ActionButton, ActionForm, SubmitButton } from "@/components/admin/action-form";
import { Card, CardHeader, Field, PageHeader } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Horaires & réservations" };
const DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

export default async function SchedulePage() {
  await requirePermission("schedule.manage");
  const [hours, closed, settings] = await Promise.all([
    db.openingHour.findMany(),
    db.closedDay.findMany({ where: { date: { gte: new Date(`${clinicDateKey()}T00:00:00Z`) } }, orderBy: { date: "asc" } }),
    db.settings.findUnique({ where: { id: 1 } }),
  ]);
  const h = (d: number) => hours.find((x) => x.dayOfWeek === d);

  return (
    <>
      <PageHeader title="Horaires & réservations" description="Ces réglages pilotent les horaires affichés sur le site et les créneaux proposés en ligne." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="lg:col-span-2">
          <CardHeader title="Horaires d'ouverture" description="Heure du Maroc (Africa/Casablanca)" />
          <ActionForm action={saveOpeningHours} className="p-5">
            <div className="space-y-2">
              <div className="hidden grid-cols-[8rem_6rem_repeat(4,minmax(0,1fr))] gap-3 px-3 text-xs font-semibold text-ink/40 md:grid">
                <span>Jour</span><span /><span>Ouverture</span><span>Fermeture</span><span>Début pause</span><span>Fin pause</span>
              </div>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                const row = h(d);
                return (
                  <div key={d} className="grid grid-cols-2 items-center gap-3 rounded-2xl bg-mist/60 p-3 md:grid-cols-[8rem_6rem_repeat(4,minmax(0,1fr))]">
                    <p className="font-bold">{DAYS[d]}</p>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name={`open_${d}`} defaultChecked={row?.isOpen ?? d !== 0} className="size-4 accent-brand-500" /> Ouvert
                    </label>
                    <input type="time" name={`from_${d}`} defaultValue={row?.openTime ?? "09:00"} className="field" aria-label="Ouverture" />
                    <input type="time" name={`to_${d}`} defaultValue={row?.closeTime ?? "18:30"} className="field" aria-label="Fermeture" />
                    <input type="time" name={`bfrom_${d}`} defaultValue={row?.breakStart ?? ""} className="field" aria-label="Début pause" title="Début de pause (optionnel)" />
                    <input type="time" name={`bto_${d}`} defaultValue={row?.breakEnd ?? ""} className="field" aria-label="Fin pause" title="Fin de pause (optionnel)" />
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-ink/40">La pause est optionnelle (ex. 13:00 – 14:00) : aucun créneau ne sera proposé pendant cette période.</p>
            <div className="mt-4 flex justify-end"><SubmitButton variant="brand">Enregistrer les horaires</SubmitButton></div>
          </ActionForm>
        </Card>

        <div className="contents">
          <Card>
            <CardHeader title="Réservation en ligne" />
            <ActionForm action={saveBookingRules} className="space-y-4 p-5">
              <label className="flex items-center justify-between rounded-2xl bg-mist/60 p-3 text-sm font-bold">
                Réservation en ligne active
                <input type="checkbox" name="bookingEnabled" defaultChecked={settings?.bookingEnabled ?? true} className="size-5 accent-brand-500" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Pas des créneaux (min)"><input type="number" name="slotMinutes" min={5} max={120} step={5} defaultValue={settings?.slotMinutes ?? 30} className="field" /></Field>
                <Field label="Patients / créneau"><input type="number" name="slotCapacity" min={1} max={10} defaultValue={settings?.slotCapacity ?? 1} className="field" /></Field>
                <Field label="Délai minimum (h)"><input type="number" name="minNoticeHours" min={0} max={168} defaultValue={settings?.minNoticeHours ?? 2} className="field" /></Field>
                <Field label="Réservable jusqu'à (jours)"><input type="number" name="maxDaysAhead" min={1} max={365} defaultValue={settings?.maxDaysAhead ?? 45} className="field" /></Field>
              </div>
              <SubmitButton className="w-full">Enregistrer</SubmitButton>
            </ActionForm>
          </Card>

          <Card>
            <CardHeader title="Fermetures exceptionnelles" description="Jours fériés, congés, formations…" />
            <ActionForm action={addClosedDay} resetOnSuccess className="grid grid-cols-[1fr_auto] gap-2 border-b border-ink/5 p-5">
              <input type="date" name="date" required min={clinicDateKey()} className="field" />
              <SubmitButton size="md"><CalendarX className="size-4" /></SubmitButton>
              <input name="reason" placeholder="Motif (optionnel)" className="field col-span-2" />
            </ActionForm>
            <ul className="divide-y divide-ink/5">
              {closed.map((c) => (
                <li key={c.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <span>
                    <span className="block font-semibold first-letter:uppercase">{formatClinicDate(new Date(c.date.toISOString().slice(0, 10) + "T12:00:00Z"), "fr", { year: "numeric" })}</span>
                    {c.reasonFr && <span className="text-xs text-ink/45">{c.reasonFr}</span>}
                  </span>
                  <ActionButton action={removeClosedDay.bind(null, c.id)} variant="ghost"><Trash2 className="size-3.5" /></ActionButton>
                </li>
              ))}
              {!closed.length && <li className="px-5 py-4 text-sm text-ink/40">Aucune fermeture prévue.</li>}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
