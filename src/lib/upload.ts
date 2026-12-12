import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX = 5 * 1024 * 1024;

/**
 * Stores an uploaded image. Uses Vercel Blob in production (BLOB_READ_WRITE_TOKEN),
 * falls back to /public/uploads for local development.
 */
export async function saveImage(file: File, folder = "gallery") {
  if (!ALLOWED.includes(file.type)) throw new Error("Format non supporté (JPG, PNG, WEBP ou AVIF).");
  if (file.size > MAX) throw new Error("Image trop lourde (5 Mo maximum).");
  const ext = file.type.split("/")[1]!.replace("jpeg", "jpg");
  const name = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(name, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  if (process.env.VERCEL) throw new Error("Stockage d'images non configuré : ajoutez Vercel Blob au projet.");
  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(process.cwd(), "public", "uploads", name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
