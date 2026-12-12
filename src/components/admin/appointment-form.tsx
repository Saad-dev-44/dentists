"use client";

import { useEffect, useState } from "react";
import { Loader2, Search, UserPlus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ActionForm, SubmitButton } from "./action-form";
import { Field } from "./ui";

type Result = { ok: boolean; message?: string; error?: string } | null;
type Opt = { id: string; label: string; duration?: number };
type PatientOpt = { id: string; firstName: string; lastName: string; phone: string };

export type AppointmentDefaults = {
  patient?: PatientOpt | null;
  serviceId?: string | null;
  dentistId?: string | null;
  date?: string;
  time?: string;
  duration?: number;
  status?: string;
  source?: string;
  internalNote?: string | null;
  cancelReason?: string | null;
};

export function AppointmentForm({
  action,
  services,
  dentists,
  defaults = {},
  mode,
}: {
  action: (prev: Result, form: FormData) => Promise<Result>;
  services: Opt[];
  dentists: Opt[];
  defaults?: AppointmentDefaults;
  mode: "create" | "edit";
}) {
  const [patient, setPatient] = useState<PatientOpt | null>(defaults.patient ?? null);
  const [newPatient, setNewPatient] = useState(false);
  const [serviceId, setServiceId] = useState(defaults.serviceId ?? "");
  const [duration, setDuration] = useState(defaults.duration ?? 30);
  const [date, setDate] = useState(defaults.date ?? "");
  const [time, setTime] = useState(defaults.time ?? "");
  const [status, setStatus] = useState(defaults.status ?? "CONFIRMED");
  const [slotState, setSlotState] = useState<{ key: string; slots: { time: string; available: boolean }[] } | null>(null);
  const slotKey = `${date}|${duration}`;
  const slots = slotState?.key === slotKey ? slotState.slots : null;

  useEffect(() => {
    if (!date) return;
    let cancel = false;
    const key = `${date}|${duration}`;
    fetch(`/api/admin/slots?date=${date}&duration=${duration}`)
      .then((r) => r.json())
      .then((d) => !cancel && setSlotState({ key, slots: d.slots ?? [] }))
      .catch(() => !cancel && setSlotState({ key, slots: [] }));
    return () => {
      cancel = true;
    };
  }, [date, duration]);

  return (
    <ActionForm action={action} className="space-y-6">
      {/* Patient */}
      {mode === "create" && (
        <section className="rounded-3xl border border-ink/[0.06] bg-white p-5 sm:p-6">
          <h2 className="mb-4 font-bold">Patient</h2>
          {patient ? (
            <div className="flex items-center justify-between rounded-2xl bg-brand-50 p-4">
              <input type="hidden" name="patientId" value={patient.id} />
              <div>
                <p className="font-bold">{patient.firstName} {patient.lastName}</p>
                <p className="text-sm text-ink/50">{patient.phone}</p>
              </div>
              <button type="button" onClick={() => setPatient(null)} className="rounded-lg p-2 text-ink/40 hover:bg-white hover:text-ink" aria-label="Changer">
                <X className="size-4" />
              </button>
            </div>
          ) : newPatient ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Prénom"><input name="firstName" required className="field" /></Field>
              <Field label="Nom"><input name="lastName" required className="field" /></Field>
              <Field label="Téléphone"><input name="phone" required type="tel" className="field" placeholder="06…" /></Field>
              <button type="button" onClick={() => setNewPatient(false)} className="text-start text-sm font-semibold text-brand-600 sm:col-span-3">
                ← Rechercher un patient existant
              </button>
            </div>
          ) : (
            <PatientSearch onPick={setPatient} onNew={() => setNewPatient(true)} />
          )}
        </section>
      )}

      {/* Details */}
      <section className="grid gap-4 rounded-3xl border border-ink/[0.06] bg-white p-5 sm:grid-cols-2 sm:p-6">
        <h2 className="font-bold sm:col-span-2">Rendez-vous</h2>
        <Field label="Soin">
          <select
            name="serviceId"
            value={serviceId}
            onChange={(e) => {
              setServiceId(e.target.value);
              const s = services.find((x) => x.id === e.target.value);
              if (s?.duration) setDuration(s.duration);
            }}
            className="field"
          >
            <option value="">Consultation (non précisé)</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Praticien">
          <select name="dentistId" defaultValue={defaults.dentistId ?? dentists[0]?.id ?? ""} className="field">
            <option value="">— Non assigné —</option>
            {dentists.map((d) => (
              <option key={d.id} value={d.id}>{d.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Date">
          <input name="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="field" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Heure">
            <input name="time" type="time" required step={300} value={time} onChange={(e) => setTime(e.target.value)} className="field" />
          </Field>
          <Field label="Durée (min)">
            <input name="duration" type="number" min={5} max={480} step={5} value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="field" />
          </Field>
        </div>
        {date && (
          <div className="sm:col-span-2">
            <p className="label">Créneaux du jour</p>
            {!slots ? (
              <p className="flex items-center gap-2 text-sm text-ink/40"><Loader2 className="size-4 animate-spin" /> Chargement…</p>
            ) : slots.length === 0 ? (
              <p className="text-sm text-ink/40">Cabinet fermé ce jour-là (vous pouvez saisir une heure manuellement).</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {slots.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    onClick={() => setTime(s.time)}
                    className={cn(
                      "rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums ring-1 ring-inset transition",
                      time === s.time ? "bg-ink text-white ring-ink" : s.available ? "bg-white ring-ink/10 hover:ring-brand-400" : "bg-accent-50 text-accent-600/60 ring-accent-100",
                    )}
                    title={s.available ? "Libre" : "Occupé"}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <Field label="Statut">
          <select name="status" value={status} onChange={(e) => setStatus(e.target.value)} className="field">
            <option value="PENDING">En attente</option>
            <option value="CONFIRMED">Confirmé</option>
            <option value="COMPLETED">Terminé</option>
            <option value="CANCELLED">Annulé</option>
            <option value="NO_SHOW">Absent</option>
          </select>
        </Field>
        <Field label="Origine">
          <select name="source" defaultValue={defaults.source ?? "PHONE"} className="field">
            <option value="PHONE">Téléphone</option>
            <option value="WALK_IN">Sur place</option>
            <option value="WEBSITE">Site web</option>
            <option value="STAFF">Équipe</option>
          </select>
        </Field>
        {status === "CANCELLED" && (
          <Field label="Motif d'annulation" className="sm:col-span-2">
            <input name="cancelReason" defaultValue={defaults.cancelReason ?? ""} className="field" />
          </Field>
        )}
        <Field label="Note interne (visible uniquement par l'équipe)" className="sm:col-span-2">
          <textarea name="internalNote" defaultValue={defaults.internalNote ?? ""} className="field min-h-24" />
        </Field>
        <label className="flex items-center gap-2 text-sm text-ink/60 sm:col-span-2">
          <input type="checkbox" name="force" className="size-4 accent-brand-500" /> Forcer même si le créneau est déjà occupé
        </label>
      </section>

      <div className="flex justify-end">
        <SubmitButton variant="brand">{mode === "create" ? "Créer le rendez-vous" : "Enregistrer les modifications"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

function PatientSearch({ onPick, onNew }: { onPick: (p: PatientOpt) => void; onNew: () => void }) {
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string; patients: PatientOpt[] }>({ q: "", patients: [] });
  const term = q.trim();
  const results = term.length >= 2 && found.q === term ? found.patients : [];
  const loading = term.length >= 2 && found.q !== term;

  useEffect(() => {
    if (term.length < 2) return;
    const t = setTimeout(() => {
      fetch(`/api/admin/patients?q=${encodeURIComponent(term)}`)
        .then((r) => r.json())
        .then((d) => setFound({ q: term, patients: d.patients ?? [] }))
        .catch(() => setFound({ q: term, patients: [] }));
    }, 250);
    return () => clearTimeout(t);
  }, [term]);

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink/30" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher par nom ou téléphone…" className="field ps-9" autoFocus />
        {loading && <Loader2 className="absolute end-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-ink/30" />}
      </div>
      {results.length > 0 && (
        <ul className="mt-2 divide-y divide-ink/5 overflow-hidden rounded-2xl border border-ink/[0.06]">
          {results.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onPick(p)} className="flex w-full items-center justify-between px-4 py-3 text-start hover:bg-mist">
                <span className="font-semibold">{p.firstName} {p.lastName}</span>
                <span className="text-sm text-ink/50">{p.phone}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={onNew} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-600">
        <UserPlus className="size-4" /> Nouveau patient
      </button>
    </div>
  );
}
