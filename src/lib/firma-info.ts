/**
 * Infos zur Firma aus der Leadliste (Import). Wichtig, nicht verwechseln:
 *  - `alte_website` = die AKTUELLE Webseite der Firma (aus der Leadliste importiert).
 *  - `website_url`  = die selbstgebaute NEUE Webseite des Mitarbeiters (zusammen mit `repo_url`).
 * Telefon und Webseiten-Zustand stehen als Zeilen "Name: Wert" im Feld `kontaktweg`.
 */

export type KontaktZeile = { name: string; wert: string };

/** Zerlegt das Feld Kontaktweg in Zeilen "Name: Wert". Zeilen ohne Namen (Adresse) bekommen name = "". */
export function kontaktZeilen(kontaktweg: string | null | undefined): KontaktZeile[] {
  return (kontaktweg ?? "")
    .split("\n")
    .map((z) => z.trim())
    .filter(Boolean)
    .map((z) => {
      const m = z.match(/^([^:\n]{2,40}):\s*(.+)$/);
      return m && !/^https?$/i.test(m[1]) ? { name: m[1].trim(), wert: m[2].trim() } : { name: "", wert: z };
    });
}

function finde(zeilen: KontaktZeile[], muster: RegExp): string | null {
  return zeilen.find((z) => muster.test(z.name))?.wert ?? null;
}

export type FirmaInfo = {
  telefon: string | null;
  zustand: string | null;
  quelle: string | null;
  /** Übrige Zeilen (Adresse, Mail, LinkedIn …), die keiner der drei Gruppen oben zugeordnet sind. */
  sonstige: KontaktZeile[];
};

export function firmaInfo(kontaktweg: string | null | undefined): FirmaInfo {
  const z = kontaktZeilen(kontaktweg);
  const telefon = finde(z, /^(telefon|tel|telefonnummer|phone|mobil|handy)$/i);
  const zustand = finde(z, /webseiten?[- ]?zustand|website[- ]?zustand/i);
  const quelle = finde(z, /^quelle$/i);
  const belegt = (x: KontaktZeile) =>
    /^(telefon|tel|telefonnummer|phone|mobil|handy|quelle)$/i.test(x.name) || /(webseiten?|website)[- ]?zustand/i.test(x.name);
  return { telefon, zustand, quelle, sonstige: z.filter((x) => !belegt(x)) };
}

export type WebseitenStatus = "ok" | "veraltet" | "fehlt" | "defekt";

/** Wie die Firmen-Webseite einzustufen ist: kein Link oder Zustand "fehlt"/"defekt" = Hinweis nötig. */
export function webseitenStatus(url: string | null | undefined, zustand: string | null): WebseitenStatus {
  const z = (zustand ?? "").toLowerCase();
  if (/(defekt|nicht erreichbar|fehler|offline|kaputt|abgeschaltet)/.test(z)) return "defekt";
  if (!url) return "fehlt";
  if (/^fehlt/.test(z)) return "fehlt";
  if (/veraltet/.test(z)) return "veraltet";
  return "ok";
}

export const WEBSEITEN_HINWEIS: Record<WebseitenStatus, string> = {
  ok: "",
  veraltet: "Die Webseite ist veraltet",
  fehlt: "Keine Webseite vorhanden",
  defekt: "Webseite defekt oder nicht erreichbar",
};

/** Nur echte http(s)-Adressen werden zum Link (sonst null). */
export function sichererLink(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

/** Adresse für die Google-Suche: Firmenname plus Ort. */
export function googleLink(firma: string, ort: string | null | undefined): string {
  return `https://www.google.com/search?q=${encodeURIComponent([firma, ort].filter(Boolean).join(" ").trim())}`;
}

/** Adresse ohne Protokoll und Schrägstrich am Ende, für die Anzeige. */
export function kurzeAdresse(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}
