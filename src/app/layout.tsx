import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { INSTALL_AUFFANGEN } from "@/lib/app-installation";
import "./globals.css";

// Die vier Schriften liegen als Dateien in src/app/schriften, mit ihren Lizenzen. Welche Schrift wofür steht, regelt globals.css.
const sora = localFont({ variable: "--font-sora", src: "./schriften/Sora.woff2", weight: "100 800" });
const unbounded = localFont({ variable: "--font-unbounded", src: "./schriften/Unbounded.woff2", weight: "200 900" });
const jetbrains = localFont({ variable: "--font-jetbrains", src: "./schriften/JetBrainsMono.woff2", weight: "100 800" });
const syncopate = localFont({ variable: "--font-syncopate", src: "./schriften/Syncopate-Bold.woff2", weight: "700" }); // nur das Logo

export const metadata: Metadata = {
  title: { default: "WyvernAI CRM", template: "%s · WyvernAI CRM" },
  description: "Internes Werkzeug für das Website-Team von WyvernAI.",
  robots: { index: false, follow: false },
  // iPhone: eigenes Fenster ohne Browserleiste und kurzer Name unter dem Symbol.
  appleWebApp: { capable: true, title: "Wyvern CRM", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  themeColor: "#01050b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${sora.variable} ${unbounded.variable} ${jetbrains.variable} ${syncopate.variable} antialiased`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: INSTALL_AUFFANGEN }} />
        {children}
      </body>
    </html>
  );
}
