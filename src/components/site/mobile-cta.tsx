import Link from "next/link";
import { CalendarCheck, Phone } from "lucide-react";
import { telHref } from "@/lib/utils";

export function MobileCta({ locale, phone, labels }: { locale: string; phone: string; labels: { call: string; book: string } }) {
  return (
    <div className="fixed inset-x-3 bottom-3 z-40 flex gap-2 rounded-full border border-white/60 bg-white/80 p-1.5 shadow-lift backdrop-blur-xl lg:hidden">
      <a href={telHref(phone)} className="flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-sm font-bold text-ink">
        <Phone className="size-4" /> {labels.call}
      </a>
      <Link href={`/${locale}/booking`} className="flex flex-[1.6] items-center justify-center gap-2 rounded-full bg-brand-500 py-3 text-sm font-bold text-white shadow-glow">
        <CalendarCheck className="size-4" /> {labels.book}
      </Link>
    </div>
  );
}
