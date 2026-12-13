// Applies pending database migrations during the build (Vercel or any host).
//
// Never blocks the deployment: without a reachable database the website still
// builds and serves the clinic's default content, and /admin explains what to
// fix. Set STRICT_MIGRATIONS=1 to make a migration failure fail the build.
import { spawnSync } from "node:child_process";
import { databaseUrls } from "../src/lib/db-url.mjs";

const strict = process.env.STRICT_MIGRATIONS === "1";
const line = "─".repeat(64);
const warn = (...msg) => console.warn(`\n${line}\n${msg.join("\n")}\n${line}\n`);

const { direct } = databaseUrls();

if (!direct) {
  warn(
    "⚠  Aucune base de données PostgreSQL trouvée — migrations ignorées.",
    "   Le site sera déployé avec son contenu par défaut.",
    "   Pour activer l'admin : Vercel → Storage → Neon (Postgres) → Connect",
    "   (cocher Production + Preview), puis Redeploy.",
  );
  process.exit(0);
}

const host = (() => {
  try {
    return new URL(direct).host;
  } catch {
    return "?";
  }
})();
console.log(`→ Migrations sur ${host}`);

const res = spawnSync("npx", ["prisma", "migrate", "deploy"], {
  encoding: "utf8",
  env: { ...process.env, DATABASE_URL: direct },
  shell: process.platform === "win32",
});
process.stdout.write(res.stdout ?? "");
process.stderr.write(res.stderr ?? "");

if (res.status === 0) process.exit(0);

const out = `${res.stdout}\n${res.stderr}`;
const hints = {
  P1000: "Identifiants refusés : l'URL de connexion (utilisateur / mot de passe) est incorrecte.",
  P1001: "Serveur injoignable : vérifiez l'URL, ou que la base n'est pas en pause.",
  P1003: "La base indiquée dans l'URL n'existe pas.",
  P3005: "La base contient déjà d'autres tables : utilisez une base vide dédiée à ce site.",
  P3009: "Une migration précédente a échoué : voir `prisma migrate resolve`.",
};
const code = Object.keys(hints).find((c) => out.includes(c));
warn(
  `⚠  Les migrations ont échoué${code ? ` (${code})` : ""}.`,
  `   ${code ? hints[code] : "Voir le message ci-dessus."}`,
  "   Le site est tout de même déployé ; /admin affichera l'état de la base.",
);
process.exit(strict ? 1 : 0);
