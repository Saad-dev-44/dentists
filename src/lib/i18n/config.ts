export const locales = ["fr", "ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function hasLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}

export function dirOf(locale: Locale) {
  return locale === "ar" ? "rtl" : "ltr";
}

export const localeNames: Record<Locale, string> = { fr: "Français", ar: "العربية", en: "English" };

/** Pick the localized column of a record: pick(service, "name", "ar") → service.nameAr */
export function pick<T extends Record<string, unknown>>(obj: T, field: string, locale: Locale): string {
  const key = field + locale[0]!.toUpperCase() + locale.slice(1);
  const v = obj[key] ?? obj[field + "Fr"];
  return typeof v === "string" ? v : "";
}
