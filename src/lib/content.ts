import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { GalleryCase, OpeningHour, Review, Service, Settings } from "@prisma/client";
import { db } from "@/lib/db";
import { databaseUrls } from "@/lib/db-url.mjs";
import { DEFAULT_GALLERY, DEFAULT_REVIEWS, DEFAULT_SERVICES, DEFAULT_SETTINGS } from "@/lib/setup/defaults";

/**
 * Public website data. Cached with `use cache` so pages are served from the
 * static shell; admin actions call updateTag(<tag>) to refresh instantly.
 *
 * Resilient by design: if the database is unreachable (not connected yet,
 * build without DB…) or not installed yet, the clinic's default content is
 * served with a short cache, so the website never goes down.
 */
export const TAGS = {
  settings: "settings",
  services: "services",
  gallery: "gallery",
  reviews: "reviews",
  schedule: "schedule",
} as const;

const EPOCH = new Date(0);

/** Runs a query; on failure logs once and returns null (caller falls back to defaults). */
async function attempt<T>(label: string, query: () => Promise<T>): Promise<T | null> {
  if (!databaseUrls().pooled) return null; // no database configured: defaults, silently
  try {
    return await query();
  } catch (e) {
    console.warn(`[content] ${label}: base de données indisponible, contenu par défaut utilisé (${(e as Error).message.split("\n").at(-1)})`);
    return null;
  }
}

/** Content not installed yet = no settings row (created by the setup screen). */
async function installed() {
  return (await attempt("settings", () => db.settings.count())) === 1;
}

const DEFAULT_SETTINGS_ROW: Settings = {
  id: 1,
  clinicName: "Cabinet Dentaire Dr. Akram Lefrarni",
  doctorName: "Dr. Akram Lefrarni",
  phone: "05 36 68 89 39",
  whatsapp: null,
  email: null,
  instagram: "dr.akramlefrarni",
  facebook: null,
  ...DEFAULT_SETTINGS,
  announcementFr: null,
  announcementAr: null,
  announcementEn: null,
  slotMinutes: 30,
  minNoticeHours: 2,
  maxDaysAhead: 45,
  slotCapacity: 1,
  bookingEnabled: true,
  updatedAt: EPOCH,
};

const DEFAULT_SERVICE_ROWS: Service[] = DEFAULT_SERVICES.map((s, i) => ({
  id: `default-${s.slug}`,
  image: null,
  bookable: true,
  published: true,
  position: i,
  createdAt: EPOCH,
  updatedAt: EPOCH,
  ...s,
}));

export async function getSettings() {
  "use cache";
  cacheTag(TAGS.settings);
  const row = await attempt("settings", () => db.settings.findUnique({ where: { id: 1 } }));
  if (row) cacheLife("days");
  else cacheLife("minutes");
  return row ?? DEFAULT_SETTINGS_ROW;
}
export type SiteSettings = Awaited<ReturnType<typeof getSettings>>;

export async function getServices() {
  "use cache";
  cacheTag(TAGS.services);
  const rows = await attempt("services", () =>
    db.service.findMany({ where: { published: true }, orderBy: [{ position: "asc" }, { nameFr: "asc" }] }),
  );
  const fallback = !rows || (rows.length === 0 && !(await installed()));
  if (fallback) cacheLife("minutes");
  else cacheLife("days");
  return fallback ? DEFAULT_SERVICE_ROWS : rows;
}
export type PublicService = Awaited<ReturnType<typeof getServices>>[number];

type PublicCase = GalleryCase & { service: Pick<Service, "slug" | "nameFr" | "nameAr" | "nameEn"> | null };

export async function getGallery(): Promise<PublicCase[]> {
  "use cache";
  cacheTag(TAGS.gallery);
  const rows = await attempt("gallery", () =>
    db.galleryCase.findMany({
      where: { published: true },
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
      include: { service: { select: { slug: true, nameFr: true, nameAr: true, nameEn: true } } },
    }),
  );
  const fallback = !rows || (rows.length === 0 && !(await installed()));
  if (fallback) cacheLife("minutes");
  else cacheLife("days");
  if (!fallback) return rows;
  return DEFAULT_GALLERY.map((g, i) => {
    const svc = DEFAULT_SERVICE_ROWS.find((s) => s.slug === g.service);
    return {
      id: `default-case-${i}`,
      image: g.image,
      titleFr: g.titleFr,
      titleAr: g.titleAr,
      titleEn: g.titleEn,
      serviceId: svc?.id ?? null,
      service: svc ? { slug: svc.slug, nameFr: svc.nameFr, nameAr: svc.nameAr, nameEn: svc.nameEn } : null,
      published: true,
      position: i,
      createdAt: EPOCH,
    };
  });
}

export async function getReviews(): Promise<Review[]> {
  "use cache";
  cacheTag(TAGS.reviews);
  const rows = await attempt("reviews", () =>
    db.review.findMany({ where: { published: true }, orderBy: [{ position: "asc" }, { createdAt: "desc" }] }),
  );
  const fallback = !rows || (rows.length === 0 && !(await installed()));
  if (fallback) cacheLife("minutes");
  else cacheLife("days");
  if (!fallback) return rows;
  return DEFAULT_REVIEWS.map((r, i) => ({
    id: `default-review-${i}`,
    author: r.author,
    body: r.body,
    rating: 5,
    source: "GOOGLE",
    published: true,
    position: i,
    createdAt: EPOCH,
  }));
}

export async function getOpeningHours(): Promise<OpeningHour[]> {
  "use cache";
  cacheTag(TAGS.schedule);
  const rows = await attempt("hours", () => db.openingHour.findMany({ orderBy: { dayOfWeek: "asc" } }));
  if (rows?.length) cacheLife("days");
  else cacheLife("minutes");
  if (rows?.length) return rows;
  return [0, 1, 2, 3, 4, 5, 6].map((d) => ({
    dayOfWeek: d,
    isOpen: d !== 0,
    openTime: "09:00",
    closeTime: d === 6 ? "14:00" : "18:30",
    breakStart: null,
    breakEnd: null,
  }));
}
