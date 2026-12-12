import type { Metadata } from "next";
import { LogOut, MonitorSmartphone } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { readSession } from "@/lib/auth/session";
import { changePassword, revokeOtherSessions, signOutEverywhere, updateProfile } from "@/lib/actions/admin/auth";
import { formatClinicDateTime } from "@/lib/time";
import { ActionButton, ActionForm, SubmitButton } from "@/components/admin/action-form";
import { Badge, Card, CardHeader, Field, PageHeader, RoleBadge, buttonClass } from "@/components/admin/ui";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Mon profil" };

function device(ua: string | null) {
  if (!ua) return "Appareil inconnu";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
  const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Navigateur";
  return `${br}${os ? ` · ${os}` : ""}`;
}

export default async function ProfilePage() {
  const user = await requireUser();
  const current = await readSession();
  const [me, sessions] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: user.id } }),
    db.session.findMany({ where: { userId: user.id, expiresAt: { gt: new Date() } }, orderBy: { lastSeen: "desc" } }),
  ]);

  return (
    <div className="max-w-4xl">
      <PageHeader title="Mon profil" description={<span className="flex items-center gap-2">{me.email} <RoleBadge role={me.role} /></span>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Informations" />
          <ActionForm action={updateProfile} className="space-y-4 p-5">
            <Field label="Nom affiché"><input name="name" required defaultValue={me.name} className="field" /></Field>
            <Field label="Téléphone"><input name="phone" defaultValue={me.phone ?? ""} className="field" /></Field>
            <Field label="Couleur dans l'agenda"><input type="color" name="color" defaultValue={me.color} className="h-11 w-20 cursor-pointer rounded-xl border border-ink/10" /></Field>
            <SubmitButton>Enregistrer</SubmitButton>
          </ActionForm>
        </Card>
        <Card>
          <CardHeader title="Mot de passe" />
          <ActionForm action={changePassword} resetOnSuccess className="space-y-4 p-5">
            <Field label="Mot de passe actuel"><input name="current" type="password" required className="field" autoComplete="current-password" /></Field>
            <Field label="Nouveau mot de passe" hint="10 caractères min., majuscules, minuscules et chiffres"><input name="next" type="password" required minLength={10} className="field" autoComplete="new-password" /></Field>
            <Field label="Confirmer"><input name="confirm" type="password" required minLength={10} className="field" autoComplete="new-password" /></Field>
            <SubmitButton>Changer le mot de passe</SubmitButton>
          </ActionForm>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader
            title="Sessions actives"
            description="Appareils connectés à votre compte"
            action={sessions.length > 1 && <ActionButton action={revokeOtherSessions} variant="secondary">Déconnecter les autres appareils</ActionButton>}
          />
          <ul className="divide-y divide-ink/5">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-4 px-5 py-3 text-sm">
                <MonitorSmartphone className="size-5 text-ink/30" />
                <div className="flex-1">
                  <p className="font-semibold">{device(s.userAgent)} {s.id === current?.id && <Badge tone="green">Cet appareil</Badge>}</p>
                  <p className="text-xs text-ink/45">{s.ip ?? "IP inconnue"} · actif le {formatClinicDateTime(s.lastSeen)}</p>
                </div>
              </li>
            ))}
          </ul>
          <form action={signOutEverywhere} className="border-t border-ink/5 p-4">
            <button className={buttonClass("danger", "sm")}><LogOut className="size-3.5" /> Se déconnecter partout</button>
          </form>
        </Card>
      </div>
    </div>
  );
}
