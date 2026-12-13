import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthShell } from "@/components/admin/auth-shell";
import { DbProblem } from "@/components/admin/db-problem";
import { dbHealth, setupKeyRequired } from "@/lib/setup/status";
import { SetupForm } from "./setup-form";

export const instant = false;

export const metadata: Metadata = { title: "Installation" };

async function SetupGate() {
  const health = await dbHealth();
  if (!health.ok) return <DbProblem health={health} />;
  if (!health.empty) redirect("/admin/login");
  return <SetupForm keyRequired={setupKeyRequired()} />;
}

export default function SetupPage() {
  return (
    <AuthShell
      title="Bienvenue 👋"
      intro={
        <>
          Première mise en route de l&apos;espace cabinet. Créez le <strong className="text-ink/80">compte propriétaire</strong> :
          c&apos;est lui qui créera ensuite les comptes de l&apos;équipe (administrateurs, secrétaires, assistant(e)s…).
        </>
      }
      footer="Cet écran n'est disponible qu'une seule fois : il se ferme dès que le compte propriétaire existe."
      quote="“Tout commence ici.”"
    >
      <Suspense
        fallback={
          <div className="mt-10 flex items-center gap-2 text-sm text-ink/40">
            <Loader2 className="size-4 animate-spin" /> Chargement…
          </div>
        }
      >
        <SetupGate />
      </Suspense>
    </AuthShell>
  );
}
