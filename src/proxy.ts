import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["fr", "ar", "en"];
const DEFAULT_LOCALE = "fr";
const SESSION_COOKIE = "cab_session";

function preferredLocale(req: NextRequest) {
  const saved = req.cookies.get("NEXT_LOCALE")?.value;
  if (saved && LOCALES.includes(saved)) return saved;
  const header = req.headers.get("accept-language") ?? "";
  const langs = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag!.toLowerCase().slice(0, 2), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return langs.find((l) => LOCALES.includes(l.tag))?.tag ?? DEFAULT_LOCALE;
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ── Staff area: optimistic check only (real authorization happens server-side in the DAL)
  if (pathname.startsWith("/admin")) {
    const hasSession = req.cookies.has(SESSION_COOKIE);
    if (!hasSession && pathname !== "/admin/login" && pathname !== "/admin/setup") {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = pathname === "/admin" ? "" : `?next=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // ── Public site: ensure a locale prefix
  const hasLocale = LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = `/${preferredLocale(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    // Only where the proxy has work to do: /admin and paths WITHOUT a locale.
    // Localized pages (/fr, /ar/…, /en/…) are served straight from the CDN
    // without invoking a function — the biggest win for page load time.
    "/((?!(?:fr|ar|en)(?:/|$)|api|_next/static|_next/image|images|uploads|favicon.ico|icon.png|apple-icon.png|sitemap.xml|robots.txt|manifest.webmanifest|opengraph-image|.*\\..*).*)",
  ],
};
