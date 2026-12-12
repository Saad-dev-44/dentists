import { getGallery } from "@/lib/content";
import { getDictionary, pick, type Locale } from "@/lib/i18n";
import { GalleryGrid, type GalleryItem } from "./gallery-grid";

export async function GallerySection({ locale, variant = "grid" }: { locale: Locale; variant?: "grid" | "rail" }) {
  const cases = await getGallery();
  const t = getDictionary(locale);
  const items: GalleryItem[] = cases.map((c) => ({
    id: c.id,
    image: c.image,
    title: pick(c, "title", locale),
    category: c.service?.slug ?? null,
    categoryLabel: c.service ? pick(c.service, "name", locale) : null,
  }));
  return <GalleryGrid items={items} labels={t.gallery} variant={variant} />;
}
