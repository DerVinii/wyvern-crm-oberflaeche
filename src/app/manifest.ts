import type { MetadataRoute } from "next";
import { CRM_ADRESSE } from "@/daten/angaben";

/**
 * Macht das CRM installierbar (Handy und Rechner). Bewusst ohne Service Worker: Es wird nichts offline abgelegt,
 * also liegen auch keine Lead-Daten im Zwischenspeicher des Geräts.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "WyvernAI CRM",
    short_name: "Wyvern CRM",
    description: "Internes Werkzeug für das Website-Team von WyvernAI.",
    lang: "de",
    dir: "ltr",
    start_url: "/leads",
    scope: "/",
    display: "standalone",
    background_color: "#01050b",
    theme_color: "#01050b",
    icons: [
      { src: "/brand/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/app-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/brand/app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Verweis auf sich selbst: Nur so kann der Browser der Seite sagen, dass die App schon installiert ist (getInstalledRelatedApps).
    related_applications: [
      {
        platform: "webapp",
        url: `${CRM_ADRESSE}/manifest.webmanifest`,
        id: `${CRM_ADRESSE}/`,
      },
    ],
    prefer_related_applications: false,
  };
}
