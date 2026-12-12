import type { Metadata } from "next";
import { Check, ShieldCheck, Trash2, X } from "lucide-react";
import type { Role } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { assignableRoles, canManageUser, PERMISSIONS, ROLE_DESCRIPTIONS, ROLE_LABELS, ROLE_PERMISSIONS, type Permission } from "@/lib/auth/permissions";
import { createUser, deleteUser, resetUserPassword, updateUser } from "@/lib/actions/admin/users";
import { formatClinicDateTime } from "@/lib/time";
import { ActionButton, ActionForm, SubmitButton } from "@/components/admin/action-form";
import { CreateUserForm, PasswordField, ResetPasswordButton } from "@/components/admin/credentials";
import { Avatar, Badge, Card, CardHeader, Field, PageHeader, RoleBadge } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Équipe & accès" };

const PERM_LABELS: Record<Permission, string> = {
  "dashboard.view": "Tableau de bord",
  "stats.view": "Statistiques",
  "appointments.view": "Voir l'agenda",
  "appointments.manage": "Gérer les rendez-vous",
  "patients.view": "Voir les patients",
  "patients.manage": "Modifier les patients",
  "patients.medical": "Infos médicales",
  "patients.delete": "Supprimer des données",
  "messages.manage": "Messages",
  "content.manage": "Contenu du site",
  "schedule.manage": "Horaires",
  "settings.manage": "Paramètres",
  "users.manage": "Comptes & accès",
  "activity.view": "Journal d'activité",
};
const ROLES: Role[] = ["OWNER", "ADMIN", "DENTIST", "SECRETARY", "ASSISTANT"];
const COLORS = ["#E5322B", "#1E9BD7", "#8B5CF6", "#10B981", "#F59E0B", "#EC4899", "#0EA5E9", "#64748B"];

function ColorPicker({ value }: { value?: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {COLORS.map((c) => (
        <label key={c} className="cursor-pointer">
          <input type="radio" name="color" value={c} defaultChecked={(value ?? COLORS[1]).toLowerCase() === c.toLowerCase()} className="peer sr-only" />
          <span className="block size-7 rounded-full ring-offset-2 peer-checked:ring-2 peer-checked:ring-ink" style={{ background: c }} />
        </label>
      ))}
    </div>
  );
}

export default async function TeamPage() {
  const actor = await requirePermission("users.manage");
  const users = await db.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { sessions: { where: { expiresAt: { gt: new Date() } } } } } },
  });
  const roles = assignableRoles(actor.role);

  return (
    <>
      <PageHeader title="Équipe & accès" description="Chaque membre a son propre compte. Vous seul(e), en tant que propriétaire, créez et gérez les comptes." />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-3 xl:col-span-2">
          {users.map((u) => {
            const editable = canManageUser(actor.role);
            return (
              <Card key={u.id} className="p-5">
                <details>
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-4">
                    <Avatar name={u.name} color={u.color} />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 font-bold">
                        {u.name} {u.id === actor.id && <Badge tone="blue">Vous</Badge>}
                        {!u.active && <Badge tone="red">Désactivé</Badge>}
                        {u.mustChangePassword && <Badge tone="amber">Mot de passe temporaire</Badge>}
                      </p>
                      <p className="truncate text-sm text-ink/50">{u.email}</p>
                    </div>
                    <RoleBadge role={u.role} />
                    <p className="w-full text-xs text-ink/40 sm:w-auto sm:text-end">
                      {u.lastLoginAt ? `Dernière connexion : ${formatClinicDateTime(u.lastLoginAt)}` : "Jamais connecté"}
                      <br />
                      {u._count.sessions} session(s) active(s)
                    </p>
                  </summary>
                  {editable ? (
                    <div className="mt-5 space-y-4 border-t border-ink/5 pt-5">
                      <ActionForm action={updateUser.bind(null, u.id)} className="grid gap-4 sm:grid-cols-2">
                        <Field label="Nom"><input name="name" defaultValue={u.name} className="field" /></Field>
                        <Field label="Téléphone"><input name="phone" defaultValue={u.phone ?? ""} className="field" /></Field>
                        <Field label="Rôle">
                          <select name="role" defaultValue={u.role} className="field" disabled={u.id === actor.id}>
                            {ROLES.filter((r) => roles.includes(r) || r === u.role).map((r) => (
                              <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                            ))}
                          </select>
                          {u.id === actor.id && <input type="hidden" name="role" value={u.role} />}
                        </Field>
                        <div>
                          <p className="label">Couleur dans l&apos;agenda</p>
                          <ColorPicker value={u.color} />
                        </div>
                        <label className="flex items-center gap-2 text-sm font-semibold">
                          <input type="checkbox" name="active" defaultChecked={u.active} disabled={u.id === actor.id} className="size-4 accent-brand-500" /> Compte actif
                          {u.id === actor.id && <input type="hidden" name="active" value="on" />}
                        </label>
                        <div className="flex justify-end"><SubmitButton size="sm">Enregistrer</SubmitButton></div>
                      </ActionForm>
                      {u.id !== actor.id && (
                        <div className="flex flex-wrap items-start gap-2 border-t border-ink/5 pt-4">
                          <ResetPasswordButton action={resetUserPassword.bind(null, u.id)} />
                          <ActionButton action={deleteUser.bind(null, u.id)} variant="danger" confirm={`Supprimer définitivement le compte de ${u.name} ?`}>
                            <Trash2 className="size-3.5" /> Supprimer
                          </ActionButton>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="mt-4 border-t border-ink/5 pt-4 text-sm text-ink/45">Seul un propriétaire peut modifier ce compte.</p>
                  )}
                </details>
              </Card>
            );
          })}

          <Card className="overflow-hidden">
            <CardHeader title="Droits par rôle" />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/5 text-xs text-ink/45">
                    <th className="px-4 py-3 text-start font-semibold">Permission</th>
                    {ROLES.map((r) => <th key={r} className="px-3 py-3 font-semibold">{ROLE_LABELS[r]}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {PERMISSIONS.map((p) => (
                    <tr key={p}>
                      <td className="px-4 py-2.5 font-medium">{PERM_LABELS[p]}</td>
                      {ROLES.map((r) => (
                        <td key={r} className="px-3 py-2.5 text-center">
                          {ROLE_PERMISSIONS[r].includes(p) ? <Check className="mx-auto size-4 text-emerald-500" /> : <X className="mx-auto size-4 text-ink/15" />}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="h-fit">
            <CardHeader title="Nouveau compte" description="Créez le compte d'un membre de l'équipe et communiquez-lui ses identifiants." />
            <CreateUserForm action={createUser}>
              <Field label="Nom complet"><input name="name" required className="field" /></Field>
              <Field label="E-mail"><input name="email" type="email" required className="field" /></Field>
              <Field label="Téléphone"><input name="phone" className="field" /></Field>
              <Field label="Rôle">
                <select name="role" defaultValue="SECRETARY" className="field">
                  {roles.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
              </Field>
              <PasswordField />
              <div>
                <p className="label">Couleur dans l&apos;agenda</p>
                <ColorPicker />
              </div>
            </CreateUserForm>
          </Card>
          <Card className="p-5">
            <p className="flex items-center gap-2 font-bold"><ShieldCheck className="size-4 text-brand-500" /> Rôles</p>
            <ul className="mt-3 space-y-3 text-sm">
              {ROLES.map((r) => (
                <li key={r}>
                  <RoleBadge role={r} />
                  <p className="mt-1 text-ink/55">{ROLE_DESCRIPTIONS[r]}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
