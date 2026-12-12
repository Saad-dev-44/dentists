"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { assertPermission } from "@/lib/auth/dal";
import { logActivity } from "@/lib/activity";
import { TAGS } from "@/lib/content";
import { saveImage } from "@/lib/upload";
import { slugify } from "@/lib/utils";
import { bool, guard, optStr, revalidateAdmin, str, type ActionResult } from "./helpers";

// ───────────────────────── Services ─────────────────────────

const serviceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, "lettres minuscules, chiffres et tirets").min(2),
  icon: z.string().min(1),
  nameFr: z.string().trim().min(2),
  nameAr: z.string().trim().min(2),
  nameEn: z.string().trim().min(2),
  summaryFr: z.string().trim().min(5).max(300),
  summaryAr: z.string().trim().min(5).max(300),
  summaryEn: z.string().trim().min(5).max(300),
  bodyFr: z.string().max(6000),
  bodyAr: z.string().max(6000),
  bodyEn: z.string().max(6000),
  durationMin: z.coerce.number().int().min(5).max(480),
  position: z.coerce.number().int().min(0).max(999),
  bookable: z.boolean(),
  featured: z.boolean(),
  published: z.boolean(),
});

function readService(form: FormData) {
  const fr = (k: string) => str(form.get(k + "Fr"));
  const or = (k: string, l: "Ar" | "En") => str(form.get(k + l)) || fr(k);
  return serviceSchema.parse({
    slug: slugify(str(form.get("slug")) || str(form.get("nameFr"))),
    icon: str(form.get("icon")) || "sparkles",
    nameFr: str(form.get("nameFr")),
    nameAr: or("name", "Ar"),
    nameEn: or("name", "En"),
    summaryFr: str(form.get("summaryFr")),
    summaryAr: or("summary", "Ar"),
    summaryEn: or("summary", "En"),
    bodyFr: str(form.get("bodyFr")),
    bodyAr: or("body", "Ar"),
    bodyEn: or("body", "En"),
    durationMin: str(form.get("durationMin")) || "30",
    position: str(form.get("position")) || "0",
    bookable: bool(form.get("bookable")),
    featured: bool(form.get("featured")),
    published: bool(form.get("published")),
  });
}

export async function saveService(id: string | null, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("content.manage");
    const data = readService(form);
    const clash = await db.service.findFirst({ where: { slug: data.slug, id: id ? { not: id } : undefined } });
    if (clash) return { ok: false, error: "Cette adresse (slug) est déjà utilisée par un autre soin." };
    const s = id ? await db.service.update({ where: { id }, data }) : await db.service.create({ data });
    await logActivity(user.id, id ? "service.update" : "service.create", { entity: "Service", entityId: s.id, summary: `Soin « ${s.nameFr} »` });
    revalidateAdmin(TAGS.services, TAGS.gallery);
    if (!id) redirect(`/admin/services/${s.id}`);
    return { ok: true, message: "Soin enregistré et publié sur le site." };
  });
}

export async function toggleServicePublished(id: string, published: boolean): Promise<ActionResult> {
  return guard(async () => {
    await assertPermission("content.manage");
    await db.service.update({ where: { id }, data: { published } });
    revalidateAdmin(TAGS.services);
    return { ok: true };
  });
}

export async function deleteService(id: string): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("content.manage");
    const s = await db.service.delete({ where: { id } });
    await logActivity(user.id, "service.delete", { entity: "Service", entityId: id, summary: `Soin « ${s.nameFr} » supprimé` });
    revalidateAdmin(TAGS.services, TAGS.gallery);
    redirect("/admin/services");
  });
}

// ───────────────────────── Gallery ─────────────────────────

export async function addGalleryCase(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("content.manage");
    const file = form.get("image");
    if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choisissez une image." };
    const titleFr = str(form.get("titleFr"));
    if (titleFr.length < 2) return { ok: false, error: "Ajoutez au moins un titre en français." };
    let url: string;
    try {
      url = await saveImage(file);
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
    const count = await db.galleryCase.count();
    await db.galleryCase.create({
      data: {
        image: url,
        titleFr,
        titleAr: str(form.get("titleAr")) || titleFr,
        titleEn: str(form.get("titleEn")) || titleFr,
        serviceId: optStr(form.get("serviceId")),
        position: count,
      },
    });
    await logActivity(user.id, "gallery.create", { entity: "GalleryCase", summary: `Cas « ${titleFr} » ajouté` });
    revalidateAdmin(TAGS.gallery);
    return { ok: true, message: "Cas ajouté à la galerie." };
  });
}

export async function updateGalleryCase(id: string, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    await assertPermission("content.manage");
    await db.galleryCase.update({
      where: { id },
      data: {
        titleFr: str(form.get("titleFr")),
        titleAr: str(form.get("titleAr")),
        titleEn: str(form.get("titleEn")),
        serviceId: optStr(form.get("serviceId")),
        position: Number(str(form.get("position")) || 0),
        published: bool(form.get("published")),
      },
    });
    revalidateAdmin(TAGS.gallery);
    return { ok: true, message: "Enregistré." };
  });
}

export async function deleteGalleryCase(id: string): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("content.manage");
    const g = await db.galleryCase.delete({ where: { id } });
    if (g.image.includes("blob.vercel-storage.com") && process.env.BLOB_READ_WRITE_TOKEN) {
      const { del } = await import("@vercel/blob");
      await del(g.image).catch(() => {});
    }
    await logActivity(user.id, "gallery.delete", { entity: "GalleryCase", summary: `Cas « ${g.titleFr} » supprimé` });
    revalidateAdmin(TAGS.gallery);
    return { ok: true };
  });
}

// ───────────────────────── Reviews ─────────────────────────

const reviewSchema = z.object({
  author: z.string().trim().min(2).max(60),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(5).max(1500),
  source: z.enum(["GOOGLE", "WEBSITE", "INSTAGRAM"]),
  position: z.coerce.number().int().min(0).max(999),
  published: z.boolean(),
});

export async function saveReview(id: string | null, _prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const user = await assertPermission("content.manage");
    const data = reviewSchema.parse({
      author: str(form.get("author")),
      rating: str(form.get("rating")) || "5",
      body: str(form.get("body")),
      source: str(form.get("source")) || "GOOGLE",
      position: str(form.get("position")) || "0",
      published: bool(form.get("published")),
    });
    if (id) await db.review.update({ where: { id }, data });
    else await db.review.create({ data });
    await logActivity(user.id, id ? "review.update" : "review.create", { entity: "Review", summary: `Avis de ${data.author}` });
    revalidateAdmin(TAGS.reviews);
    return { ok: true, message: id ? "Avis enregistré." : "Avis ajouté." };
  });
}

export async function deleteReview(id: string): Promise<ActionResult> {
  return guard(async () => {
    await assertPermission("content.manage");
    await db.review.delete({ where: { id } });
    revalidateAdmin(TAGS.reviews);
    return { ok: true };
  });
}
