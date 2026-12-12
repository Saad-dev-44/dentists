import type { AppointmentSource, AppointmentStatus } from "@prisma/client";

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmé",
  COMPLETED: "Terminé",
  CANCELLED: "Annulé",
  NO_SHOW: "Absent",
};

export const SOURCE_LABELS: Record<AppointmentSource, string> = {
  WEBSITE: "Site web",
  PHONE: "Téléphone",
  WALK_IN: "Sur place",
  STAFF: "Équipe",
};
