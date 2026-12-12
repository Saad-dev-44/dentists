import { getReviews } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/i18n";
import { initials } from "@/lib/utils";
import { GoogleIcon, Stars } from "./icons";

type R = Awaited<ReturnType<typeof getReviews>>[number];

function ReviewCard({ r, sourceLabel }: { r: R; sourceLabel: string }) {
  return (
    <figure className="flex h-full w-[22rem] shrink-0 flex-col rounded-4xl border border-ink/5 bg-white p-7 shadow-soft sm:w-[26rem]">
      <div className="flex items-center justify-between">
        <Stars rating={r.rating} />
        {r.source === "GOOGLE" && <GoogleIcon className="size-5" />}
      </div>
      <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-ink/80" dir="auto">
        “{r.body}”
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white">
          {initials(r.author)}
        </span>
        <span>
          <span className="block text-sm font-bold">{r.author}</span>
          <span className="block text-xs text-ink/50">{sourceLabel}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export async function ReviewsMarquee({ locale }: { locale: Locale }) {
  const reviews = await getReviews();
  const t = getDictionary(locale);
  if (!reviews.length) return null;
  const half = Math.ceil(reviews.length / 2);
  const rows = [reviews.slice(0, half), reviews.slice(half).length ? reviews.slice(half) : reviews];
  return (
    <div className="mask-fade-x space-y-4 overflow-hidden" dir="ltr">
      {rows.map((row, idx) => {
        const items = [...row, ...row, ...row];
        return (
          <div key={idx} className={`flex w-max gap-4 hover:[animation-play-state:paused] ${idx ? "animate-marquee-rev" : "animate-marquee"}`}>
            {items.map((r, i) => (
              <ReviewCard key={`${r.id}-${i}`} r={r} sourceLabel={t.reviews.source[r.source]} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

export async function ReviewsGrid({ locale }: { locale: Locale }) {
  const reviews = await getReviews();
  const t = getDictionary(locale);
  return (
    <div className="columns-1 gap-4 md:columns-2 lg:columns-3 [&>*]:mb-4 [&>*]:w-full">
      {reviews.map((r) => (
        <div key={r.id} className="break-inside-avoid [&>figure]:w-full">
          <ReviewCard r={r} sourceLabel={t.reviews.source[r.source]} />
        </div>
      ))}
    </div>
  );
}
