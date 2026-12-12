import { formatClinicDate, clinicTime } from "@/lib/time";

type A = { reference: string; startsAt: Date; patient: { firstName: string; locale?: string | null } };

/** Pre-filled WhatsApp/SMS text for patients, in their language. */
export function confirmationText(a: A, clinic = "Dr. Akram Lefrarni") {
  const loc = (a.patient.locale ?? "fr") as "fr" | "ar" | "en";
  const date = formatClinicDate(a.startsAt, loc);
  const time = clinicTime(a.startsAt);
  if (loc === "ar")
    return `مرحباً ${a.patient.firstName}، تؤكد عيادة ${clinic} موعدكم يوم ${date} على الساعة ${time}. المرجع: ${a.reference}. للتعديل أو الإلغاء يرجى الاتصال بنا.`;
  if (loc === "en")
    return `Hello ${a.patient.firstName}, ${clinic}'s clinic confirms your appointment on ${date} at ${time}. Ref: ${a.reference}. To change or cancel, please call us.`;
  return `Bonjour ${a.patient.firstName}, le cabinet ${clinic} confirme votre rendez-vous le ${date} à ${time}. Réf. ${a.reference}. Pour modifier ou annuler, merci de nous appeler.`;
}

export function reminderText(a: A, clinic = "Dr. Akram Lefrarni") {
  const loc = (a.patient.locale ?? "fr") as "fr" | "ar" | "en";
  const time = clinicTime(a.startsAt);
  const date = formatClinicDate(a.startsAt, loc);
  if (loc === "ar") return `تذكير: لديكم موعد في عيادة ${clinic} يوم ${date} على الساعة ${time}. نتطلع لرؤيتكم!`;
  if (loc === "en") return `Reminder: you have an appointment at ${clinic}'s clinic on ${date} at ${time}. See you soon!`;
  return `Rappel : vous avez rendez-vous au cabinet ${clinic} le ${date} à ${time}. À bientôt !`;
}
