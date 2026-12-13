import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";
import { dirOf, getDictionary, hasLocale, locales, pick } from "@/lib/i18n";
import { getSettings } from "@/lib/content";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { MobileCta } from "@/components/site/mobile-cta";
import { JsonLd } from "@/components/site/json-ld";
import { siteUrl } from "@/lib/seo";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#f7f5f0",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t.meta.title, template: `%s · Dr. Akram Lefrarni` },
    description: t.meta.description,
    applicationName: "Cabinet Dentaire Dr. Akram Lefrarni",
    alternates: {
      canonical: `/${lang}`,
      languages: { fr: "/fr", ar: "/ar", en: "/en", "x-default": "/fr" },
    },
    openGraph: {
      type: "website",
      siteName: "Cabinet Dentaire Dr. Akram Lefrarni",
      title: t.meta.title,
      description: t.meta.description,
      locale: lang === "ar" ? "ar_MA" : lang === "en" ? "en_GB" : "fr_MA",
      images: [{ url: "/images/team.jpg", width: 1280, height: 711 }],
    },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: true },
  };
}

export default async function PublicLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const settings = await getSettings();

  if (lang === "ar") {
    // Arabic pages: fetch the Arabic font right away (regular + bold cover most text).
    for (const w of [400, 700]) preload(`/fonts/plex-arabic-${w}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }

  return (
    <html lang={lang} dir={dirOf(lang)} className={`${fontVariables} h-full`}>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        <Header locale={lang} nav={t.nav} phone={settings.phone} announcement={pick(settings, "announcement", lang) || null} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer locale={lang} />
        <MobileCta locale={lang} phone={settings.phone} labels={{ call: t.nav.call, book: t.nav.book }} />
        <JsonLd locale={lang} />
      </body>
    </html>
  );
}
