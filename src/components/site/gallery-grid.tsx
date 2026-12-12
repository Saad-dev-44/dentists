"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type GalleryItem = { id: string; image: string; title: string; category: string | null; categoryLabel: string | null };

export function GalleryGrid({
  items,
  labels,
  variant = "grid",
}: {
  items: GalleryItem[];
  labels: { all: string; close: string; prev: string; nextImage: string };
  variant?: "grid" | "rail";
}) {
  const [filter, setFilter] = useState<string | null>(null);
  const [active, setActive] = useState<number | null>(null);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    items.forEach((i) => i.category && i.categoryLabel && map.set(i.category, i.categoryLabel));
    return [...map.entries()];
  }, [items]);
  const visible = filter ? items.filter((i) => i.category === filter) : items;

  const go = useCallback(
    (dir: 1 | -1) => setActive((a) => (a === null ? a : (a + dir + visible.length) % visible.length)),
    [visible.length],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") go(document.dir === "rtl" ? -1 : 1);
      if (e.key === "ArrowLeft") go(document.dir === "rtl" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [active, go]);

  return (
    <>
      {variant === "grid" && categories.length > 1 && (
        <div className="scrollbar-none -mx-5 mb-8 flex gap-2 overflow-x-auto px-5">
          {[[null, labels.all] as const, ...categories].map(([key, label]) => (
            <button
              key={key ?? "all"}
              onClick={() => setFilter(key)}
              className={cn(
                "shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition",
                filter === key ? "bg-ink text-white" : "bg-white text-ink/70 shadow-soft hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <motion.div
        layout
        className={cn(
          variant === "grid"
            ? "columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4"
            : "scrollbar-none -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8",
        )}
      >
        <AnimatePresence mode="popLayout">
          {visible.map((item, i) => (
            <motion.button
              layout
              key={item.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
              onClick={() => setActive(i)}
              className={cn(
                "group relative block w-full overflow-hidden rounded-4xl bg-ink/5 text-start",
                variant === "rail" && "w-[78vw] shrink-0 snap-start sm:w-[22rem]",
              )}
            >
              <Image
                src={item.image}
                alt={item.title}
                width={900}
                height={1100}
                sizes={variant === "rail" ? "(min-width: 640px) 352px, 78vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
                className={cn("h-auto w-full object-cover transition duration-700 group-hover:scale-105", variant === "rail" && "aspect-[4/5]")}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                <div>
                  {item.categoryLabel && <p className="text-xs font-semibold text-white/70">{item.categoryLabel}</p>}
                  <p className="mt-0.5 text-base font-bold">{item.title}</p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur transition group-hover:bg-white group-hover:text-ink">
                  <Expand className="size-4" />
                </span>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {active !== null && visible[active] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/95 p-4 backdrop-blur"
            onClick={() => setActive(null)}
            role="dialog"
            aria-modal="true"
          >
            <button className="absolute top-5 end-5 flex size-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label={labels.close}>
              <X className="size-5" />
            </button>
            <button
              onClick={(e) => (e.stopPropagation(), go(-1))}
              className="absolute start-4 z-10 flex size-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label={labels.prev}
            >
              <ChevronLeft className="size-5 rtl:-scale-x-100" />
            </button>
            <button
              onClick={(e) => (e.stopPropagation(), go(1))}
              className="absolute end-4 z-10 flex size-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label={labels.nextImage}
            >
              <ChevronRight className="size-5 rtl:-scale-x-100" />
            </button>
            <motion.figure
              key={visible[active].id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={visible[active].image}
                alt={visible[active].title}
                width={1200}
                height={1400}
                sizes="90vw"
                className="max-h-[82vh] w-auto rounded-3xl object-contain"
              />
              <figcaption className="mt-4 text-center text-sm font-semibold text-white/80">
                {visible[active].title} · {active + 1}/{visible.length}
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
