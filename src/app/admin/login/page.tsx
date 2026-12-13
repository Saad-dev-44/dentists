import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/admin/auth-shell";
import { Loader2 } from "lucide-react";
import { DbProblem } from "@/components/admin/db-problem";
import { dbHealth } from "@/lib/setup/status";
import { LoginForm } from "./login-form";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Connexion" };

/** Database problem → explain how to fix it. Fresh installation → setup screen. */
async function LoginGate() {
  const health = await dbHealth();
  if (!health.ok) return <DbProblem health={health} />;
  if (health.empty) redirect("/admin/setup");
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Espace cabinet"
      intro="Connectez-vous avec votre compte personnel pour accéder à l'agenda, aux patients et à la gestion du site."
      footer="Accès réservé au personnel du cabinet. Les comptes sont créés par le propriétaire. Toutes les connexions sont enregistrées."
    >
      <Suspense
        fallback={
          <div className="mt-10 flex items-center gap-2 text-sm text-ink/40">
            <Loader2 className="size-4 animate-spin" /> Chargement…
          </div>
        }
      >
        <LoginGate />
      </Suspense>
    </AuthShell>
  );
}
