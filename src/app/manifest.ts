import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cabinet Dentaire Dr. Akram Lefrarni",
    short_name: "Dr. Lefrarni",
    description: "Cabinet dentaire spécialisé à Oujda — rendez-vous en ligne.",
    start_url: "/fr",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#1e9bd7",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
