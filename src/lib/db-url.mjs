// Finds the PostgreSQL connection strings whatever the hosting provider named them:
// Neon on Vercel (DATABASE_URL / DATABASE_URL_UNPOOLED, optionally with a custom
// prefix such as STORAGE_DATABASE_URL), Vercel/Supabase (POSTGRES_URL /
// POSTGRES_URL_NON_POOLING / POSTGRES_PRISMA_URL) or a manual DIRECT_URL.
// Plain JS so the build script (scripts/db-migrate.mjs) can share it.

const isPg = (v) => typeof v === "string" && /^postgres(ql)?:\/\//.test(v.trim());
// Prisma Postgres / Accelerate URL: usable by Prisma Client, not by migrations.
const isAccelerate = (v) => typeof v === "string" && /^prisma(\+postgres)?:\/\//.test(v.trim());

/** @param {NodeJS.ProcessEnv} env @param {string[]} names @param {string[]} suffixes */
function find(env, names, suffixes) {
  for (const n of names) if (isPg(env[n])) return env[n].trim();
  for (const s of suffixes)
    for (const [k, v] of Object.entries(env)) if (k.endsWith(`_${s}`) && isPg(v)) return v.trim();
  return undefined;
}

/**
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {{ pooled: string | undefined, direct: string | undefined }}
 */
export function databaseUrls(env = process.env) {
  const pooled = find(env, ["DATABASE_URL", "POSTGRES_PRISMA_URL", "POSTGRES_URL"], ["DATABASE_URL", "POSTGRES_PRISMA_URL", "POSTGRES_URL"]);
  let direct = find(
    env,
    ["DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING", "DIRECT_URL"],
    ["DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING", "DIRECT_URL"],
  );
  // Neon: the direct host is the pooled host without "-pooler".
  if (!direct && pooled) direct = pooled.replace("-pooler.", ".");
  const accelerate = Object.values(env).find(isAccelerate)?.trim();
  return { pooled: pooled ?? direct ?? accelerate, direct };
}
