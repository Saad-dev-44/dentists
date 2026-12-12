import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { default: "Espace cabinet", template: "%s · Espace cabinet" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f2f6f9" };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${fontVariables} h-full`}>
      <body className="h-full bg-mist">{children}</body>
    </html>
  );
}
