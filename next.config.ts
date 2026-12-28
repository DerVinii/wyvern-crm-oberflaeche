import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Unten links läge das Entwickler-Symbol über „Abmelden“.
  devIndicators: { position: "bottom-right" },
  // Der Import schickt bis zu 10000 Zeilen auf einmal.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  // Video und Paket der Seite „Skills“: Im echten CRM liegen sie geschützt hinter der Anmeldung, hier sind es Beispieldateien.
  async rewrites() {
    return [
      { source: "/skills-datei/video", destination: "/beispiel/anleitung.mp4" },
      { source: "/skills-datei/untertitel", destination: "/beispiel/anleitung.vtt" },
      { source: "/skills-datei/vorschau", destination: "/beispiel/anleitung.jpg" },
      { source: "/skills-datei/paket", destination: "/beispiel/paket.zip" },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
