import type { MetadataRoute } from "next";
import { getServices } from "@/lib/content";
import { locales } from "@/lib/i18n/config";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const services = await getServices();
  const paths = ["", "/services", "/about", "/gallery", "/reviews", "/contact", "/booking", "/privacy", ...services.map((s) => `/services/${s.slug}`)];
  return paths.flatMap((p) =>
    locales.map((l) => ({
      url: `${base}/${l}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1 : p === "/booking" ? 0.9 : 0.7,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${base}/${x}${p}`])) },
    })),
  );
}
