import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[70vh] flex-col items-center justify-center pt-32 text-center">
      <p className="font-serif text-9xl text-brand-500 italic">404</p>
      <h1 className="mt-4 text-3xl font-extrabold">Page introuvable · الصفحة غير موجودة · Not found</h1>
      <Link href="/" className="mt-8 rounded-full bg-ink px-6 py-3 font-bold text-white">
        Accueil
      </Link>
    </section>
  );
}
