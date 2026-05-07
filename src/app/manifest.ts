import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Octa Martial Arts Academy",
    short_name: "OCTA MMA",
    description: "Octa MMA клубын удирдлагын систем",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    orientation: "portrait",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
    screenshots: [
      { src: "/icons/screenshot.png", sizes: "1080x1920", type: "image/png", form_factor: "narrow" },
    ],
  };
}
