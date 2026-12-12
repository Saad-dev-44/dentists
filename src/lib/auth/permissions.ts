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
  ADMIN: ALL, // users.manage limité : ne peut pas toucher aux comptes OWNER (voir canManageUser)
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

/** Who can create / edit / disable which account. */
export function canManageUser(actor: Role, target: Role) {
  if (actor === "OWNER") return true;
  if (actor === "ADMIN") return target !== "OWNER" && target !== "ADMIN";
  return false;
}

export function assignableRoles(actor: Role): Role[] {
  if (actor === "OWNER") return ["OWNER", "ADMIN", "DENTIST", "SECRETARY", "ASSISTANT"];
  if (actor === "ADMIN") return ["DENTIST", "SECRETARY", "ASSISTANT"];
  return [];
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
  ADMIN: "Gère le cabinet, le contenu et les comptes du personnel.",
  DENTIST: "Agenda, dossiers patients complets et informations médicales.",
  SECRETARY: "Agenda, rendez-vous, fiches patients et messages.",
  ASSISTANT: "Consultation du planning et des fiches patients.",
};
