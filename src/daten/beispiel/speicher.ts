/**
 * Beispielspeicher im Arbeitsspeicher des Servers: ersetzt hier die Datenbank des echten CRM.
 * Alles ist erfunden. Änderungen (Status, Notizen, Import …) bleiben bis zum Neustart oder bis „Beispieldaten zurücksetzen“ auf /vorschau.
 */
import { cookies } from "next/headers";
import { plusTage, heute } from "@/lib/leads";
import { ADMIN_STATUS, GRUPPEN, type AlleStatusName } from "@/lib/status";
import type { ApiKeyZeile, Benutzer, ImportZeile, KennzahlenZeile, Lead, VerlaufZeile } from "@/daten/typen";
import { PERSONEN, ZUSTAND_COOKIE, type BeispielPerson, type Zustand } from "./personen";

export type SpeicherLead = Lead & { freigegeben_seit: string | null; geloescht_am: string | null; geloescht_von: string | null };
type Speicher = {
  leads: SpeicherLead[];
  personen: BeispielPerson[];
  verlauf: (VerlaufZeile & { lead_id: number })[];
  importe: Omit<ImportZeile, "nicht_verteilt">[];
  keys: ApiKeyZeile[];
  github_organisation: string;
  zaehler: number;
};

export const vorTagen = (tage: number, stunde = 10, minute = 15) => {
  const d = new Date(Date.now() - tage * 86_400_000);
  d.setHours(stunde, minute, 0, 0);
  return d.toISOString();
};

const NAMEN = ["Muster", "Beispiel", "Probe", "Exempel", "Vorlage", "Platzhalter", "Erdacht", "Testfall"];
const GEWERKE = [
  ["Dachbau GmbH", "dachbau"],
  ["& Söhne Elektrotechnik", "elektrotechnik"],
  ["Metallbau GmbH & Co. KG", "metallbau"],
  ["Gartenbau", "gartenbau"],
  ["Haustechnik GmbH", "haustechnik"],
  ["Malerbetrieb", "malerbetrieb"],
  ["Tischlerei e. K.", "tischlerei"],
  ["Autohaus GmbH", "autohaus"],
] as const;
const ORTE = ["Musterstadt", "Beispielhausen", "Probeheim", "Neu Testingen", "Vorlagenberg", "Bad Exempel", "Platzhalter an der Probe"];
const KONTAKTE = ["Karin Muster, Geschäftsführung", "Bernd Beispiel, Inhaber", "Sabine Probe, Assistenz", "Dr. Uwe Exempel, Geschäftsführung", "Petra Vorlage, Marketing", "Olaf Erdacht, Prokurist"];
const NOTIZEN = [
  "Wünscht sich mehr Fotos von eigenen Baustellen.",
  "Logo liegt nur als Bild vor. Farben sind Blau und Grau.",
  "Startseite fertig, es fehlen noch die Leistungen und das Kontaktformular. Referenzen kommen nächste Woche, danach geht die Seite in die Prüfung.",
];
/** Welcher Status wie oft vorkommt. Alles, was übrig bleibt, ist unberührt. */
const VERTEILUNG: [AlleStatusName, number][] = [
  ["Im Bau", 9], ["Freigegeben", 6], ["Abgelehnt", 3], ["Bestätigt", 5], ["Versendet 1", 3], ["Versendet 2", 2], ["Versendet 3", 1],
  ["Kein Interesse", 2], ["Im Gespräch", 3], ["Termin gebucht", 2], ["Gekauft", 3], ["Wiedervorlage", 2],
];

function neuerSpeicher(): Speicher {
  const [admin, ...team] = PERSONEN;
  const bearbeiter = team.filter((p) => p.aktiv && !p.passwort_aendern);
  const stufen = VERTEILUNG.flatMap(([s, n]) => Array<AlleStatusName>(n).fill(s));
  const leads: SpeicherLead[] = [];
  const verlauf: Speicher["verlauf"] = [];
  let v = 0;
  const merke = (lead_id: number, wer: string | null, tage: number, feld: string, alt: string | null, neu: string | null) =>
    verlauf.push({ id: ++v, lead_id, wer, am: vorTagen(tage, 9 + (v % 8), (v * 7) % 60), feld, alt, neu });

  for (let i = 0; i < NAMEN.length * GEWERKE.length; i++) {
    const [gewerk, kurz] = GEWERKE[i % GEWERKE.length];
    const name = NAMEN[(i + Math.floor(i / GEWERKE.length)) % NAMEN.length];
    const id = i + 1;
    // 37 ist teilerfremd zu 64: So mischen sich die Status über die ganze Liste, bei jedem Start gleich.
    const platz = (i * 37) % 64;
    const status: AlleStatusName = stufen[platz] ?? "Unberührt";
    const wer = (i + Math.floor(i / 3) + Math.floor(i / 8)) % bearbeiter.length;
    const b = status === "Unberührt" && i % 4 < 2 ? null : bearbeiter[wer].id;
    const domain = `${name.toLowerCase()}-${kurz}.example`;
    const zustand = i % 9 === 4 ? "fehlt" : i % 11 === 5 ? "nicht erreichbar" : Math.floor(i / 2) % 4 === 1 ? "veraltet" : "in Ordnung";
    const gebaut = status !== "Unberührt" && !(status === "Im Bau" && i % 2 === 0);
    const fertig = !["Unberührt", "Im Bau", "Freigegeben", "Abgelehnt"].includes(status);
    const wieder = status === "Wiedervorlage" ? plusTage(heute(), 12 + (i % 20)) : null;
    leads.push({
      id,
      firma: i === 21 ? "Erste Musterstädter Genossenschaft für Heizungs-, Sanitär- und Klimatechnik eG" : `${name} ${gewerk}`,
      ort: i % 17 === 9 ? null : ORTE[i % ORTE.length],
      mitarbeiterzahl: i % 13 === 7 ? null : 6 + ((i * 11) % 140),
      ansprechpartner: i % 10 === 6 ? null : KONTAKTE[(i + Math.floor(i / 6)) % KONTAKTE.length],
      kontaktweg: [`Telefon: 030 23125 ${String(100 + i)}`, `Webseiten-Zustand: ${zustand}`, `Musterstraße ${id}, 00${String(100 + i)} ${ORTE[i % ORTE.length]}`, `E-Mail: info@${domain}`, "Quelle: Beispielliste"].join("\n"),
      bearbeiter: b,
      status,
      alte_website: zustand === "fehlt" ? null : `https://www.${domain}`,
      website_url: gebaut ? `https://neu.${domain}` : null,
      repo_url: gebaut ? `https://github.com/beispiel-team-vorschau/${name.toLowerCase()}-${kurz}` : null,
      notizen: status === "Abgelehnt" ? "Bitte die Bilder auf der Startseite austauschen und die Telefonnummer größer zeigen." : status === "Unberührt" ? null : i % 4 === 3 ? null : NOTIZEN[i % NOTIZEN.length],
      wiedervorlage_am: wieder,
      admin_notizen: wieder ? `${heute().split("-").reverse().join(".")} Wiedervorlage am ${wieder.split("-").reverse().join(".")}` : null,
      punkte: status === "Unberührt" ? null : (i * 5) % 17,
      stunden_bau: gebaut ? 2 + (i % 9) * 0.5 : null,
      archiviert: false,
      freigegeben_am: fertig ? vorTagen(3 + (i % 20)) : null,
      freigegeben_von: fertig ? admin.id : null,
      freigegeben_seit: status === "Freigegeben" ? vorTagen(i % 6, 8 + (i % 9)) : null,
      geloescht_am: null,
      geloescht_von: null,
    });
    if (b) merke(id, admin.id, 30, "bearbeiter", null, b);
    if (status !== "Unberührt") merke(id, b, 24, "status", "Unberührt", "Im Bau");
    if (status === "Abgelehnt" || status === "Freigegeben" || fertig) merke(id, b, 21, "status", "Im Bau", "Freigegeben");
    if (status === "Abgelehnt") merke(id, admin.id, 19, "status", "Freigegeben", "Abgelehnt");
    if (fertig) merke(id, admin.id, 18, "status", "Freigegeben", "Bestätigt");
    if (fertig && status !== "Bestätigt") merke(id, admin.id, 9, "status", "Bestätigt", status);
    if (wieder) merke(id, admin.id, 9, "wiedervorlage_am", null, wieder);
  }

  // Vier weitere Firmen liegen im Papierkorb, zwei davon hat Mira selbst gelöscht.
  for (let i = 0; i < 4; i++) {
    const id = leads.length + 1;
    const vorbild = leads[i * 3];
    leads.push({ ...vorbild, id, firma: `${NAMEN[i]} Reinigungsservice`, status: i === 1 ? "Im Bau" : "Unberührt", bearbeiter: i < 2 ? PERSONEN[1].id : i === 2 ? PERSONEN[2].id : null, wiedervorlage_am: null, admin_notizen: null, freigegeben_am: null, freigegeben_von: null, freigegeben_seit: null, website_url: null, repo_url: null, archiviert: true, geloescht_am: vorTagen(2 + i * 4), geloescht_von: i < 2 ? PERSONEN[1].id : admin.id });
  }

  return {
    leads,
    verlauf,
    personen: PERSONEN.map((p) => ({ ...p })),
    importe: [
      { id: 3, dateiname: "beispielliste-handwerk.xlsx", von_name: admin.name, am: vorTagen(4, 14), anzahl_neu: 28, anzahl_dubletten: 3, anzahl_fehlerhaft: 1 },
      { id: 2, dateiname: "musterfirmen-region-nord.csv", von_name: PERSONEN[1].name, am: vorTagen(16, 11), anzahl_neu: 16, anzahl_dubletten: 0, anzahl_fehlerhaft: 0 },
      { id: 1, dateiname: "eingefügter Text", von_name: null, am: vorTagen(33, 9), anzahl_neu: 24, anzahl_dubletten: 7, anzahl_fehlerhaft: 2 },
    ],
    keys: [
      { id: 3, nutzer: PERSONEN[0].id, name: "Büro-Rechner", anfang: "bsp_AAAA11", angelegt_am: vorTagen(6), zuletzt_benutzt_am: vorTagen(0, 8) },
      { id: 2, nutzer: PERSONEN[1].id, name: "Claude Code", anfang: "bsp_BBBB22", angelegt_am: vorTagen(12), zuletzt_benutzt_am: vorTagen(1, 16) },
      { id: 1, nutzer: PERSONEN[2].id, name: "Laptop", anfang: "bsp_CCCC33", angelegt_am: vorTagen(20), zuletzt_benutzt_am: null },
    ],
    github_organisation: "beispiel-team-vorschau",
    zaehler: 1000,
  };
}

const ort = globalThis as typeof globalThis & { crmBeispiel?: Speicher };
export const speicher = (): Speicher => (ort.crmBeispiel ??= neuerSpeicher());
export const zuruecksetzen = () => {
  ort.crmBeispiel = undefined;
};
export const neueNummer = () => ++speicher().zaehler;

/** Auf /vorschau lässt sich umschalten, ob die Seiten gefüllt, leer oder mit Fehlermeldung erscheinen. */
export async function zustand(): Promise<Zustand> {
  const z = (await cookies()).get(ZUSTAND_COOKIE)?.value;
  return z === "leer" || z === "fehler" ? z : "normal";
}

const VERTRIEB = ADMIN_STATUS.map((s) => s.name) as readonly string[];

/** Was diese Person sehen darf: der Admin alles, Mitarbeiter nur eigene Leads und nie die Vertriebs-Status. */
export function sichtbareLeads(b: Benutzer): SpeicherLead[] {
  const alle = speicher().leads;
  if (b.rolle === "admin") return alle;
  return alle
    .filter((l) => l.bearbeiter === b.id && !l.archiviert)
    .map((l) => ({ ...l, status: VERTRIEB.includes(l.status) ? "Bestätigt" : l.status, wiedervorlage_am: null, admin_notizen: null }));
}

export function kennzahlen(b: Benutzer): KennzahlenZeile[] {
  const zeilen = new Map<string | null, KennzahlenZeile>();
  for (const l of sichtbareLeads(b)) {
    if (l.archiviert) continue;
    const z = zeilen.get(l.bearbeiter) ?? { bearbeiter: l.bearbeiter, zugeteilt: 0, unberuehrt: 0, im_bau: 0, freigegeben: 0, abgelehnt: 0, bestaetigt: 0, versendet: 0, gespraeche: 0, abschluesse: 0 };
    z.zugeteilt++;
    if (l.status === "Unberührt") z.unberuehrt++;
    if (l.status === "Im Bau") z.im_bau++;
    if (l.status === "Freigegeben") z.freigegeben++;
    if (l.status === "Abgelehnt") z.abgelehnt++;
    if (l.status === "Bestätigt") z.bestaetigt++;
    if (VERTRIEB.includes(l.status)) z.versendet++;
    if ((GRUPPEN.gespraeche as readonly string[]).includes(l.status)) z.gespraeche++;
    if (l.status === "Gekauft") z.abschluesse++;
    zeilen.set(l.bearbeiter, z);
  }
  return [...zeilen.values()];
}

export function verlaufEintragen(lead_id: number, wer: string, feld: string, alt: string | null, neu: string | null) {
  speicher().verlauf.push({ id: neueNummer(), lead_id, wer, am: new Date().toISOString(), feld, alt, neu });
}
