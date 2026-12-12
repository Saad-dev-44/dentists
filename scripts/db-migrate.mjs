// Applies pending database migrations during the build (Vercel or any host).
// Uses the direct (non-pooled) connection, whatever the provider named it.
import { spawnSync } from "node:child_process";
import { databaseUrls } from "../src/lib/db-url.mjs";

const { direct } = databaseUrls();

if (!direct) {
  console.error(`
  ✖ Aucune base de données PostgreSQL trouvée.

  Sur Vercel : Project → Storage → Create Database → Neon (Postgres) → Connect,
  cochez Production + Preview, puis relancez le déploiement (Redeploy).
  Ailleurs : définissez DATABASE_URL (postgresql://…).
`);
  process.exit(1);
}

const res = spawnSync("npx", ["prisma", "migrate", "deploy"], {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: direct },
  shell: process.platform === "win32",
});
process.exit(res.status ?? 1);
