import { DatabaseZap } from "lucide-react";
import type { DbHealth } from "@/lib/setup/status";

const CONTENT: Record<Exclude<DbHealth, { ok: true }>["reason"], { title: string; text: string; steps: string[] }> = {
  missing: {
    title: "Base de données non connectée",
    text: "Le site public fonctionne avec son contenu par défaut, mais l'espace admin a besoin d'une base PostgreSQL.",
    steps: [
      "Vercel → votre projet → onglet Storage",
      "Create Database → Neon (Postgres) → Continue",
      "Connect Project : cocher Production et Preview",
      "Deployments → ⋯ sur le dernier déploiement → Redeploy",
    ],
  },
  tables: {
    title: "Tables non installées",
    text: "La base est bien connectée, mais les tables n'ont pas été créées pendant le déploiement.",
    steps: [
      "Vercel → Deployments → ⋯ sur le dernier déploiement → Redeploy",
      "Si cela persiste : ouvrir le log du build et chercher « Les migrations ont échoué »",
      "Utiliser une base vide dédiée à ce site (pas celle d'un autre projet)",
    ],
  },
  unreachable: {
    title: "Base de données injoignable",
    text: "Une URL de connexion est configurée, mais la base ne répond pas.",
    steps: [
      "Vercel → Settings → Environment Variables : vérifier DATABASE_URL (postgresql://…)",
      "Neon : vérifier que le projet existe et n'est pas suspendu",
      "Après toute modification : Deployments → Redeploy",
    ],
  },
};

export function DbProblem({ health }: { health: Exclude<DbHealth, { ok: true }> }) {
  const c = CONTENT[health.reason];
  return (
    <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <p className="flex items-center gap-2 font-bold text-amber-800">
        <DatabaseZap className="size-5" /> {c.title}
      </p>
      <p className="mt-2 text-sm text-amber-900/70">{c.text}</p>
      <ol className="mt-4 space-y-2 text-sm text-amber-950">
        {c.steps.map((s, i) => (
          <li key={s} className="flex gap-2.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-200 text-xs font-bold">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      {health.detail && <p className="mt-4 rounded-lg bg-white/70 p-2.5 font-mono text-[11px] break-words text-amber-900/60">{health.detail}</p>}
    </div>
  );
}
