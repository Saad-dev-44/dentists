import { getOpeningHours, getReviews, getSettings } from "@/lib/content";
import { pick, type Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";

const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** schema.org Dentist structured data for Google rich results. */
export async function JsonLd({ locale }: { locale: Locale }) {
  const [s, hours, reviews] = await Promise.all([getSettings(), getOpeningHours(), getReviews()]);
  const url = siteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    "@id": `${url}/#dentist`,
    name: s.clinicName,
    url: `${url}/${locale}`,
    image: `${url}/images/team.jpg`,
    logo: `${url}/images/logo.png`,
    telephone: s.phone,
    email: s.email ?? undefined,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: pick(s, "address", locale),
      addressLocality: "Oujda",
      postalCode: "60000",
      addressCountry: "MA",
    },
    geo: s.latitude && s.longitude ? { "@type": "GeoCoordinates", latitude: s.latitude, longitude: s.longitude } : undefined,
    openingHoursSpecification: hours
      .filter((h) => h.isOpen)
      .map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: DAY[h.dayOfWeek], opens: h.openTime, closes: h.closeTime })),
    sameAs: [s.instagram ? `https://www.instagram.com/${s.instagram}/` : null, s.facebook].filter(Boolean),
    aggregateRating: reviews.length
      ? {
          "@type": "AggregateRating",
          ratingValue: (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1),
          reviewCount: reviews.length,
        }
      : undefined,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
