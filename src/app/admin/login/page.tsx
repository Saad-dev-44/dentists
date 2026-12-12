import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/admin/auth-shell";
import { setupOpen } from "@/lib/setup/status";
import { LoginForm } from "./login-form";

/** Staff pages render per request (session + live data). */
export const instant = false;

export const metadata: Metadata = { title: "Connexion" };

/** Fresh installation (no account yet) → go to the setup screen. */
async function SetupRedirect() {
  if (await setupOpen()) redirect("/admin/setup");
  return null;
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Espace cabinet"
      intro="Connectez-vous avec votre compte personnel pour accéder à l'agenda, aux patients et à la gestion du site."
      footer="Accès réservé au personnel du cabinet. Les comptes sont créés par le propriétaire. Toutes les connexions sont enregistrées."
    >
      <Suspense fallback={null}>
        <SetupRedirect />
      </Suspense>
      <LoginForm />
    </AuthShell>
  );
}
