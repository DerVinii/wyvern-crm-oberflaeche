import Papa from "papaparse";

/** Felder, die der Import befüllen kann (die Spalten aus dem Plan, Abschnitt 5.6). */
export const ZIELFELDER = [
  { id: "firma", titel: "Firma", pflicht: true, hinweis: "Pflicht. Zeilen ohne Firma werden abgelehnt." },
  { id: "ort", titel: "Ort", hinweis: "Zusammen mit der Firma erkennt die App Dubletten." },
  { id: "mitarbeiterzahl", titel: "Mitarbeiterzahl", hinweis: "Zahlen wie 1.200 oder „50 bis 100“ werden zur ersten Zahl." },
  { id: "ansprechpartner", titel: "Ansprechpartner", hinweis: "Name und Funktion." },
  { id: "alte_website", titel: "Alte Website", hinweis: "Fehlt https://, ergänzt die App es." },
] as const;

export type ZielId = (typeof ZIELFELDER)[number]["id"];

/** Zuordnung: Zielfeld → Spaltennummer (oder keine). Kontaktweg darf aus mehreren Spalten bestehen. */
export type Zuordnung = {
  felder: Record<ZielId, number | null>;
  kontaktweg: number[];
};

export type Zeile = {
  firma: string;
  ort: string;
  mitarbeiterzahl: string;
  ansprechpartner: string;
  kontaktweg: string;
  alte_website: string;
};

export const MAX_ZEILEN = 10000;
/** Eigene Listen von Mitarbeitern mit dem Zusatzrecht (dieselbe Grenze steht in der Datenbank). */
export const MAX_ZEILEN_EIGENE = 2000;
/** Server-Aktionen nehmen höchstens 4 MB an (Vercel: 4,5 MB). Etwas Luft für den Rest der Anfrage. */
export const MAX_BYTES = 3_800_000;

export type Gelesen = { kopf: string[]; zeilen: string[][]; trennzeichen: string; zeichensatz: string; /** Nur bei Excel: das gelesene Tabellenblatt. */ blatt?: string };

/** Excel speichert CSV oft als Windows-1252. Erst streng als UTF-8 versuchen, sonst Windows-1252. */
export function dekodieren(bytes: ArrayBuffer): { text: string; zeichensatz: string } {
  let daten = new Uint8Array(bytes);
  let zeichensatz = "UTF-8";
  // UTF-16 mit Byte-Reihenfolge-Marke (Excel „Unicode-Text“)
  if (daten.length >= 2 && daten[0] === 0xff && daten[1] === 0xfe) {
    return { text: new TextDecoder("utf-16le").decode(daten.subarray(2)), zeichensatz: "UTF-16" };
  }
  if (daten.length >= 2 && daten[0] === 0xfe && daten[1] === 0xff) {
    return { text: new TextDecoder("utf-16be").decode(daten.subarray(2)), zeichensatz: "UTF-16" };
  }
  if (daten.length >= 3 && daten[0] === 0xef && daten[1] === 0xbb && daten[2] === 0xbf) daten = daten.subarray(3);
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(daten), zeichensatz };
  } catch {
    zeichensatz = "Windows-1252";
    return { text: new TextDecoder("windows-1252").decode(daten), zeichensatz };
  }
}

/** Liest CSV-Text. Trennzeichen (Komma, Strichpunkt, Tabulator, senkrechter Strich) erkennt Papa Parse selbst. */
export function csvLesen(text: string, zeichensatz = "UTF-8"): Gelesen {
  const r = Papa.parse<string[]>(text.replace(/^﻿/, ""), {
    delimitersToGuess: [";", ",", "\t", "|"],
    skipEmptyLines: "greedy",
  });
  const alle = r.data.filter((z) => Array.isArray(z));
  const breite = alle.reduce((m, z) => Math.max(m, z.length), 0);
  const kopfRoh = alle[0] ?? [];
  const kopf = Array.from({ length: breite }, (_, i) => (kopfRoh[i] ?? "").trim() || `Spalte ${i + 1}`);
  const zeilen = alle.slice(1).map((z) => Array.from({ length: breite }, (_, i) => (z[i] ?? "").trim()));
  const t = r.meta.delimiter;
  const trenn = t === "\t" ? "Tabulator" : t === ";" ? "Strichpunkt" : t === "," ? "Komma" : t === "|" ? "senkrechter Strich" : t || "Komma";
  return { kopf, zeilen, trennzeichen: trenn, zeichensatz };
}

const zellText = (w: unknown): string => {
  if (w === null || w === undefined) return "";
  if (w instanceof Date) return w.toLocaleDateString("de-DE", { timeZone: "UTC" });
  return String(w).trim();
};

/** Liest eine Excel-Datei (.xlsx) im Browser: das erste Blatt, das Überschriften und mindestens eine Datenzeile hat. */
export async function excelLesen(bytes: ArrayBuffer): Promise<Gelesen> {
  // Erst laden, wenn wirklich eine Excel-Datei kommt.
  const { default: lesen } = await import("read-excel-file/universal-single-thread");
  const blaetter = (await lesen(bytes)).map((b) => ({
    name: b.sheet,
    zeilen: b.data.map((z) => z.map(zellText)).filter((z) => z.some(Boolean)),
  }));
  const blatt = blaetter.find((b) => b.zeilen.length > 1) ?? blaetter[0];
  const alle = blatt?.zeilen ?? [];
  const breite = alle.reduce((m, z) => Math.max(m, z.length), 0);
  const fuellen = (z: string[]) => Array.from({ length: breite }, (_, i) => z[i] ?? "");
  return {
    kopf: fuellen(alle[0] ?? []).map((k, i) => k || `Spalte ${i + 1}`),
    zeilen: alle.slice(1).map(fuellen),
    trennzeichen: "",
    zeichensatz: "",
    blatt: blatt?.name,
  };
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const SYNONYME: Record<ZielId, string[]> = {
  firma: ["firma", "firmenname", "unternehmen", "unternehmensname", "company", "company name", "betrieb", "name", "organisation", "name der firma"],
  ort: ["ort", "stadt", "city", "standort", "gemeinde", "sitz", "wohnort"],
  mitarbeiterzahl: ["mitarbeiter", "mitarbeiterzahl", "anzahl mitarbeiter", "mitarbeiteranzahl", "employees", "beschaeftigte", "anzahl beschaeftigte", "ma", "mitarbeitende"],
  ansprechpartner: ["ansprechpartner", "ansprechperson", "kontakt", "kontaktperson", "inhaber", "geschaeftsfuehrer", "geschaeftsfuehrung", "contact", "contact name", "kontaktname", "entscheider"],
  alte_website: ["website", "webseite", "web", "url", "homepage", "domain", "internet", "internetseite", "website url", "alte website", "alte webseite"],
};

const KONTAKT_WOERTER = ["strasse", "adresse", "anschrift", "plz", "postleitzahl", "telefon", "tel", "telefonnummer", "phone", "mobil", "handy", "fax", "email", "e mail", "mail", "linkedin", "xing", "kontaktweg", "hausnummer"];

/** Schlägt vor, welche Spalte zu welchem Feld gehört (genau passend zuerst, dann enthaltene Wörter). */
export function zuordnungVorschlag(kopf: string[]): Zuordnung {
  const felder = { firma: null, ort: null, mitarbeiterzahl: null, ansprechpartner: null, alte_website: null } as Record<ZielId, number | null>;
  const belegt = new Set<number>();
  const n = kopf.map(norm);
  // 1. genau passend
  for (const z of ZIELFELDER) {
    let i = -1;
    for (const syn of SYNONYME[z.id]) {
      i = n.findIndex((h, idx) => !belegt.has(idx) && h === syn);
      if (i >= 0) break;
    }
    if (i >= 0) {
      felder[z.id] = i;
      belegt.add(i);
    }
  }
  // 2. Überschrift enthält ein Stichwort (nur für noch offene Felder)
  for (const z of ZIELFELDER) {
    if (felder[z.id] !== null) continue;
    const i = n.findIndex((h, idx) => !belegt.has(idx) && SYNONYME[z.id].some((s) => s.length > 3 && h.split(" ").includes(s)));
    if (i >= 0) {
      felder[z.id] = i;
      belegt.add(i);
    }
  }
  const kontaktweg = n
    .map((h, i) => ({ h, i }))
    .filter(({ h, i }) => !belegt.has(i) && KONTAKT_WOERTER.some((w) => h === w || h.split(" ").includes(w)))
    .map(({ i }) => i);
  return { felder, kontaktweg };
}

const ADRESSNAH = ["strasse", "adresse", "anschrift", "plz", "postleitzahl", "hausnummer"];

/** Eine Zeile Kontaktweg: Adressteile ohne Beschriftung, Telefon, Mail und Co. mit der Spaltenüberschrift davor. */
function kontaktZeile(kopf: string, wert: string) {
  const h = norm(kopf);
  if (ADRESSNAH.some((w) => h.split(" ").includes(w)) || /^spalte \d+$/.test(h)) return wert;
  return `${kopf}: ${wert}`;
}

function zahlAus(roh: string): string {
  const s = roh.trim();
  if (!s) return "";
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) return s.replace(/\./g, "");
  const m = s.replace(/\s+/g, "").match(/\d+/);
  return m ? m[0] : "";
}

function adresseAus(roh: string): string {
  const s = roh.trim();
  if (!s || /\s/.test(s)) return "";
  if (/^https?:\/\//i.test(s)) return s.slice(0, 500);
  if (!/^[^/\s.]+\.[^\s]+$/.test(s)) return "";
  return `https://${s}`.slice(0, 500);
}

const kuerzen = (s: string, max: number) => s.trim().slice(0, max);

/** Baut aus den Datei-Zeilen und der Zuordnung die Zeilen für die Datenbank (mit den Längen, die sie erlaubt). */
export function zeilenBauen(zeilen: string[][], kopf: string[], z: Zuordnung): Zeile[] {
  const wert = (r: string[], i: number | null) => (i === null ? "" : (r[i] ?? "").trim());
  return zeilen.map((r) => ({
    firma: kuerzen(wert(r, z.felder.firma), 300),
    ort: kuerzen(wert(r, z.felder.ort), 120),
    mitarbeiterzahl: zahlAus(wert(r, z.felder.mitarbeiterzahl)),
    ansprechpartner: kuerzen(wert(r, z.felder.ansprechpartner), 300),
    kontaktweg: kuerzen(
      z.kontaktweg
        .map((i) => ({ k: kopf[i] ?? "", w: wert(r, i) }))
        .filter((x) => x.w)
        .map((x) => kontaktZeile(x.k, x.w))
        .join("\n"),
      2000,
    ),
    alte_website: adresseAus(wert(r, z.felder.alte_website)),
  }));
}

export function groesseBytes(zeilen: Zeile[]): number {
  return new TextEncoder().encode(JSON.stringify(zeilen)).length;
}

/** Bericht als CSV (Excel-freundlich: Strichpunkt, Byte-Reihenfolge-Marke). */
export function berichtAlsCsv(eintraege: { zeile: number; firma: string | null; grund: string }[]): string {
  const maskiert = (s: string) => {
    // Schutz vor Formeln in Excel: führendes =, +, -, @ entschärfen
    const t = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return `"${t.replace(/"/g, '""')}"`;
  };
  const kopf = "Zeile;Firma;Grund";
  const rest = eintraege.map((e) => [String(e.zeile), maskiert(e.firma ?? ""), maskiert(e.grund)].join(";"));
  return "﻿" + [kopf, ...rest].join("\r\n");
}
