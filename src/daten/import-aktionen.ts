"use server";

import { revalidatePath } from "next/cache";
import type { Zeile } from "@/lib/import";
import type { Fehlerzeile, ImportErgebnis, NeueFirma, PruefErgebnis, VerteilErgebnis, VerteilPerson, VorschauErgebnis } from "@/daten/typen";
import { arbeitsBenutzer } from "./benutzer";
import { neueNummer, speicher } from "./beispiel/speicher";

/** Dubletten: gleiche Firma im gleichen Ort, in der Liste selbst oder schon im CRM. */
function pruefe(zeilen: Zeile[]) {
  const schluessel = (firma: string, ort: string | null) => `${firma} ${ort ?? ""}`.toLowerCase().replace(/[^a-z0-9äöüß]+/g, " ").trim();
  const da = new Set(speicher().leads.map((l) => schluessel(l.firma, l.ort)));
  const gesehen = new Set<string>();
  const bericht: Fehlerzeile[] = [];
  const liste: NeueFirma[] = [];
  let dublettenDatei = 0, dublettenVorhanden = 0, fehlerhaft = 0;
  zeilen.forEach((z, i) => {
    const s = schluessel(z.firma, z.ort);
    const melde = (grund: string) => bericht.push({ zeile: i + 1, firma: z.firma || null, grund });
    if (!z.firma) { fehlerhaft++; melde("Firma fehlt"); }
    else if (gesehen.has(s)) { dublettenDatei++; melde("Kommt in der Liste mehrfach vor"); }
    else if (da.has(s)) { dublettenVorhanden++; melde("Gibt es schon im CRM"); }
    else { gesehen.add(s); liste.push({ zeile: i + 1, firma: z.firma, ort: z.ort || null, hinweis: z.ort ? null : "Ohne Ort, bitte prüfen" }); }
  });
  return { neu: liste.length, dublettenDatei, dublettenVorhanden, fehlerhaft, bericht, liste };
}

function anlegen(dateiname: string, zeilen: Zeile[], wer: string, bearbeiter: string | null): ImportErgebnis {
  const { neu, dublettenDatei, dublettenVorhanden, fehlerhaft, bericht, liste } = pruefe(zeilen);
  const s = speicher();
  for (const n of liste) {
    const z = zeilen[n.zeile - 1];
    s.leads.push({
      id: neueNummer(), firma: z.firma, ort: z.ort || null, mitarbeiterzahl: z.mitarbeiterzahl ? Number(z.mitarbeiterzahl) : null, ansprechpartner: z.ansprechpartner || null,
      kontaktweg: z.kontaktweg || null, bearbeiter, status: "Unberührt", alte_website: z.alte_website || null, website_url: null, repo_url: null, notizen: null, wiedervorlage_am: null,
      admin_notizen: null, punkte: null, stunden_bau: null, archiviert: false, freigegeben_am: null, freigegeben_von: null, freigegeben_seit: null, geloescht_am: null, geloescht_von: null,
    });
  }
  const importId = neueNummer();
  s.importe.unshift({ id: importId, dateiname, von_name: wer, am: new Date().toISOString(), anzahl_neu: neu, anzahl_dubletten: dublettenDatei + dublettenVorhanden, anzahl_fehlerhaft: fehlerhaft });
  for (const p of ["/import", "/leads", "/uebersicht"]) revalidatePath(p);
  return { ok: true, importId, neu, dubletten: dublettenDatei + dublettenVorhanden, fehlerhaft, bericht };
}

export async function importPruefen(zeilen: Zeile[]): Promise<PruefErgebnis> {
  const { neu, dublettenDatei, dublettenVorhanden, fehlerhaft, bericht } = pruefe(zeilen);
  return { ok: true, neu, dublettenDatei, dublettenVorhanden, fehlerhaft, bericht };
}

export async function importAusfuehren(dateiname: string, zeilen: Zeile[]): Promise<ImportErgebnis> {
  return anlegen(dateiname, zeilen, (await arbeitsBenutzer()).name, null);
}

/** Eigene Liste eines Mitarbeiters: Die neuen Leads gehören der Person selbst. */
export async function eigeneListePruefen(zeilen: Zeile[]): Promise<PruefErgebnis> {
  return { ok: true, ...pruefe(zeilen) };
}

export async function eigeneListeImportieren(dateiname: string, zeilen: Zeile[]): Promise<ImportErgebnis> {
  const b = await arbeitsBenutzer();
  return anlegen(dateiname, zeilen, b.name, b.id);
}

/** Jeder offene Lead geht an die Person, die gerade am wenigsten hat. */
function plan(auswahl: string[], mischen: boolean) {
  const { leads, personen } = speicher();
  const aktive = leads.filter((l) => !l.archiviert);
  const offen = aktive.filter((l) => !l.bearbeiter || (mischen && l.status === "Unberührt"));
  const wahl: VerteilPerson[] = personen
    .filter((p) => auswahl.includes(p.id))
    .map((p) => {
      const bisher = aktive.filter((l) => l.bearbeiter === p.id && !offen.includes(l)).length;
      return { id: p.id, name: p.name, kuerzel: p.kuerzel, bisher, neu: 0, danach: bisher };
    });
  const ziele = wahl.length === 0 ? [] : offen.map((lead) => {
    const p = wahl.reduce((a, b) => (b.danach < a.danach ? b : a));
    p.neu++;
    p.danach++;
    return { lead, an: p.id };
  });
  return { offen, wahl, ziele };
}

export async function verteilVorschau(auswahl: string[], mischen: boolean): Promise<VorschauErgebnis> {
  const { offen, wahl } = plan(auswahl, mischen);
  return { ok: true, offen: offen.length, personen: wahl };
}

export async function verteilen(auswahl: string[], mischen: boolean): Promise<VerteilErgebnis> {
  if (auswahl.length === 0) return { ok: false, meldung: "Bitte mindestens eine Person wählen." };
  const { offen, wahl, ziele } = plan(auswahl, mischen);
  const zurueck = offen.filter((l) => l.bearbeiter).length;
  for (const z of ziele) z.lead.bearbeiter = z.an;
  for (const p of ["/import", "/leads", "/uebersicht"]) revalidatePath(p);
  return { ok: true, verteilt: ziele.length, zurueck, stand: Object.fromEntries(wahl.map((p) => [p.id, p.danach])) };
}
