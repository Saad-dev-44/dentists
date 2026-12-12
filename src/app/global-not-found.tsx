import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";

export const metadata: Metadata = { title: "404 — Page introuvable", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="fr" className={fontVariables}>
      <body className="grid min-h-screen place-items-center bg-sand p-6 text-center">
        <div>
          <p className="font-serif text-9xl text-brand-500 italic">404</p>
          <h1 className="mt-4 text-2xl font-extrabold">Page introuvable · الصفحة غير موجودة · Page not found</h1>
          <Link href="/fr" className="mt-8 inline-block rounded-full bg-ink px-6 py-3 font-bold text-white">
            Retour à l&apos;accueil
          </Link>
        </div>
      </body>
    </html>
  );
}
