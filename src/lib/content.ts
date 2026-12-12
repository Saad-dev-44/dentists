import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

/**
 * Public website data. Cached with `use cache` so pages are served from the
 * static shell; admin actions call updateTag(<tag>) to refresh instantly.
 */
export const TAGS = {
  settings: "settings",
  services: "services",
  gallery: "gallery",
  reviews: "reviews",
  schedule: "schedule",
} as const;

export async function getSettings() {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  const s = await db.settings.findUnique({ where: { id: 1 } });
  return (
    s ?? {
      id: 1,
      clinicName: "Cabinet Dentaire Dr. Akram Lefrarni",
      doctorName: "Dr. Akram Lefrarni",
      phone: "05 36 68 89 39",
      whatsapp: null,
      email: null,
      instagram: "dr.akramlefrarni",
      facebook: null,
      addressFr: "Boulevard Abdelkhalek Torres, Immeuble N° 264, 1er étage, Oujda 60000",
      addressAr: "شارع عبد الخالق الطريس، عمارة رقم 264، الطابق الأول، وجدة 60000",
      addressEn: "Boulevard Abdelkhalek Torres, Building No. 264, 1st floor, Oujda 60000",
      mapsUrl: null,
      latitude: 34.6883309,
      longitude: -1.9070788,
      announcementFr: null,
      announcementAr: null,
      announcementEn: null,
      slotMinutes: 30,
      minNoticeHours: 2,
      maxDaysAhead: 45,
      slotCapacity: 1,
      bookingEnabled: true,
      updatedAt: new Date(0),
    }
  );
}
export type SiteSettings = Awaited<ReturnType<typeof getSettings>>;

export async function getServices() {
  "use cache";
  cacheTag(TAGS.services);
  cacheLife("days");
  return db.service.findMany({ where: { published: true }, orderBy: [{ position: "asc" }, { nameFr: "asc" }] });
}
export type PublicService = Awaited<ReturnType<typeof getServices>>[number];

export async function getGallery() {
  "use cache";
  cacheTag(TAGS.gallery);
  cacheLife("days");
  return db.galleryCase.findMany({
    where: { published: true },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    include: { service: { select: { slug: true, nameFr: true, nameAr: true, nameEn: true } } },
  });
}

export async function getReviews() {
  "use cache";
  cacheTag(TAGS.reviews);
  cacheLife("days");
  return db.review.findMany({ where: { published: true }, orderBy: [{ position: "asc" }, { createdAt: "desc" }] });
}

export async function getOpeningHours() {
  "use cache";
  cacheTag(TAGS.schedule);
  cacheLife("days");
  const rows = await db.openingHour.findMany({ orderBy: { dayOfWeek: "asc" } });
  if (rows.length) return rows;
  return [0, 1, 2, 3, 4, 5, 6].map((d) => ({
    dayOfWeek: d,
    isOpen: d !== 0,
    openTime: "09:00",
    closeTime: d === 6 ? "14:00" : "18:30",
    breakStart: null,
    breakEnd: null,
  }));
}
