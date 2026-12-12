import type { Role } from "@prisma/client";

export const PERMISSIONS = [
  "dashboard.view",
  "stats.view",
  "appointments.view",
  "appointments.manage",
  "patients.view",
  "patients.manage",
  "patients.medical",
  "patients.delete",
  "messages.manage",
  "content.manage", // soins, galerie, avis
  "schedule.manage",
  "settings.manage",
  "users.manage",
  "activity.view",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const ALL = [...PERMISSIONS];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  OWNER: ALL,
  // Everything except accounts: only the owner creates and manages staff accounts.
  ADMIN: ALL.filter((p) => p !== "users.manage"),
  DENTIST: [
    "dashboard.view",
    "stats.view",
    "appointments.view",
    "appointments.manage",
    "patients.view",
    "patients.manage",
    "patients.medical",
    "messages.manage",
    "schedule.manage",
  ],
  SECRETARY: [
    "dashboard.view",
    "appointments.view",
    "appointments.manage",
    "patients.view",
    "patients.manage",
    "messages.manage",
  ],
  ASSISTANT: ["dashboard.view", "appointments.view", "patients.view"],
};

export function can(role: Role, permission: Permission) {
  return ROLE_PERMISSIONS[role].includes(permission);
}

/** Only the owner creates, edits and disables staff accounts. */
export function canManageUser(actor: Role) {
  return actor === "OWNER";
}

export function assignableRoles(actor: Role): Role[] {
  return actor === "OWNER" ? ["OWNER", "ADMIN", "DENTIST", "SECRETARY", "ASSISTANT"] : [];
}

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: "Propriétaire",
  ADMIN: "Administrateur",
  DENTIST: "Praticien",
  SECRETARY: "Secrétaire",
  ASSISTANT: "Assistant(e)",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  OWNER: "Accès total, gestion de tous les comptes et paramètres.",
  ADMIN: "Gère le cabinet, l'agenda, le contenu et les paramètres (les comptes restent réservés au propriétaire).",
  DENTIST: "Agenda, dossiers patients complets et informations médicales.",
  SECRETARY: "Agenda, rendez-vous, fiches patients et messages.",
  ASSISTANT: "Consultation du planning et des fiches patients.",
};
