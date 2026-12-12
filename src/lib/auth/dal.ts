import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { readSession } from "./session";
import { can, type Permission } from "./permissions";

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof readSession>>>["user"];

/** Data Access Layer: every admin page and server action goes through these. */
export const getCurrentUser = cache(async () => {
  const session = await readSession();
  return session?.user ?? null;
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requirePermission(permission: Permission): Promise<CurrentUser> {
  const user = await requireUser();
  if (!can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}

export class ForbiddenError extends Error {}

/** For server actions: throws instead of redirecting. */
export async function assertPermission(permission: Permission): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new ForbiddenError("Session expirée. Veuillez vous reconnecter.");
  if (!can(user.role, permission)) throw new ForbiddenError("Vous n'avez pas l'autorisation pour cette action.");
  return user;
}
