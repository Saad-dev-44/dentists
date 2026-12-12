import { KeyRound } from "lucide-react";
import { changePassword } from "@/lib/actions/admin/auth";
import { ActionForm, SubmitButton } from "./action-form";
import { Card, Field } from "./ui";

export function ForcePasswordChange() {
  return (
    <div className="mx-auto max-w-md pt-10">
      <Card className="p-8">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <KeyRound className="size-6" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold">Choisissez votre mot de passe</h1>
        <p className="mt-2 text-sm text-ink/50">
          Pour sécuriser votre compte, remplacez le mot de passe temporaire par un mot de passe personnel (10 caractères minimum, avec majuscules, minuscules et chiffres).
        </p>
        <ActionForm action={changePassword} className="mt-6 space-y-4">
          <Field label="Mot de passe temporaire">
            <input name="current" type="password" required className="field" autoComplete="current-password" />
          </Field>
          <Field label="Nouveau mot de passe">
            <input name="next" type="password" required minLength={10} className="field" autoComplete="new-password" />
          </Field>
          <Field label="Confirmer">
            <input name="confirm" type="password" required minLength={10} className="field" autoComplete="new-password" />
          </Field>
          <SubmitButton className="w-full">Enregistrer et continuer</SubmitButton>
        </ActionForm>
      </Card>
    </div>
  );
}
