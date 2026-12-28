"use server";

import { revalidatePath } from "next/cache";
import { datumDe, gueltigesDatum, heute, istAdminStatus, istAlleStatus, istStatus, plusTage, statusSperre } from "@/lib/leads";
import type { AlleStatusName } from "@/lib/status";
import type { Benutzer, Ergebnis } from "@/daten/typen";
import { arbeitsBenutzer } from "./benutzer";
import { sichtbareLeads, speicher, verlaufEintragen, type SpeicherLead } from "./beispiel/speicher";

const NICHT_GEFUNDEN: Ergebnis = { ok: false, meldung: "Lead nicht gefunden." };
const NUR_ADMIN: Ergebnis = { ok: false, meldung: "Das darf nur der Admin." };

/** Der Lead im Speicher (zum Ändern) und der Status, den diese Person sieht. */
async function hole(id: number): Promise<{ b: Benutzer; admin: boolean; lead?: SpeicherLead; sicht?: SpeicherLead }> {
  const b = await arbeitsBenutzer();
  const sicht = sichtbareLeads(b).find((l) => l.id === id);
  return { b, admin: b.rolle === "admin", sicht, lead: sicht && speicher().leads.find((l) => l.id === id) };
}

function neuZeigen() {
  for (const p of ["/leads", "/freigabe", "/uebersicht", "/papierkorb"]) revalidatePath(p);
  revalidatePath("/leads/[id]", "page");
}

function wiedervorlage(l: SpeicherLead, datum: string | null, wer: string) {
  if (datum && datum !== l.wiedervorlage_am) {
    const zeile = `${datumDe(heute())} Wiedervorlage am ${datumDe(datum)}`;
    l.admin_notizen = l.admin_notizen ? `${l.admin_notizen}\n${zeile}` : zeile;
    verlaufEintragen(l.id, wer, "wiedervorlage_am", l.wiedervorlage_am, datum);
  }
  l.wiedervorlage_am = datum;
}

function setzeStatus(l: SpeicherLead, status: AlleStatusName, wer: string) {
  if (l.status === status) return;
  verlaufEintragen(l.id, wer, "status", l.status, status);
  l.status = status;
  l.freigegeben_seit = status === "Freigegeben" ? new Date().toISOString() : null;
  if (status === "Bestätigt") {
    l.freigegeben_am = new Date().toISOString();
    l.freigegeben_von = wer;
  } else if (!istAdminStatus(status)) {
    l.freigegeben_am = null;
    l.freigegeben_von = null;
  }
  wiedervorlage(l, status === "Wiedervorlage" ? (l.wiedervorlage_am ?? plusTage(heute(), 30)) : null, wer);
}

export async function statusAendern(leadId: number, status: string): Promise<Ergebnis> {
  const { b, admin, lead, sicht } = await hole(leadId);
  if (!lead || !sicht) return NICHT_GEFUNDEN;
  if (!(admin ? istAlleStatus(status) : istStatus(status))) return { ok: false, meldung: "Diesen Status gibt es nicht." };
  const sperre = statusSperre(sicht.status, status as AlleStatusName, { admin, links: !!lead.website_url && !!lead.repo_url });
  if (sperre) return { ok: false, meldung: `${status}: ${sperre}.` };
  setzeStatus(lead, status as AlleStatusName, b.id);
  neuZeigen();
  return { ok: true, meldung: lead.wiedervorlage_am ? `Wiedervorlage am ${datumDe(lead.wiedervorlage_am)} (Datum in der Spalte änderbar).` : undefined };
}

export async function wiedervorlageSetzen(leadId: number, datum: string): Promise<Ergebnis> {
  const { b, admin, lead } = await hole(leadId);
  if (!admin) return NUR_ADMIN;
  if (!lead) return NICHT_GEFUNDEN;
  if (!gueltigesDatum(datum)) return { ok: false, meldung: "Bitte ein gültiges Datum wählen." };
  wiedervorlage(lead, datum, b.id);
  neuZeigen();
  return { ok: true, meldung: `Wiedervorlage am ${datumDe(datum)}.` };
}

/** Macht aus "firma.example" oder "Org/Name" einen vollständigen Link. */
function adresse(roh: string | null, host = ""): string | null {
  if (!roh) return null;
  if (/^https:\/\//i.test(roh)) return roh;
  const ohne = roh.replace(/^http:\/\//i, "").replace(/^\/+/, "");
  return !host || ohne.toLowerCase().includes(`${host}/`) ? `https://${ohne}` : `https://${host}/${ohne}`;
}
const WEBSITE = /^https:\/\/[^\s]+$/;
const REPO = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/;

export async function feldAendern(leadId: number, feld: string, wert: string): Promise<Ergebnis & { wert?: string | null }> {
  const { admin, lead } = await hole(leadId);
  if (!lead) return NICHT_GEFUNDEN;
  if (feld !== "website_url" && feld !== "repo_url" && feld !== "notizen") return { ok: false, meldung: "Dieses Feld gibt es nicht." };
  if (!admin && lead.freigegeben_am) return { ok: false, meldung: "Bestätigte Leads sind gesperrt." };
  const roh = wert.trim() || null;
  const neu = feld === "notizen" ? roh : adresse(roh, feld === "repo_url" ? "github.com" : "");
  if (feld === "website_url" && neu && !WEBSITE.test(neu)) return { ok: false, meldung: "Link zur Website: muss mit https:// beginnen." };
  if (feld === "repo_url" && neu && !REPO.test(neu)) return { ok: false, meldung: "Link zum Repo: Form https://github.com/Organisation/Name." };
  lead[feld] = neu;
  neuZeigen();
  return { ok: true, meldung: "gespeichert", wert: neu };
}

/** Speichert das ganze Formular der Lead-Seite. Die Feldnamen im Formular sind die `name`-Attribute. */
export async function leadSpeichern(leadId: number, _vorher: Ergebnis, f: FormData): Promise<Ergebnis> {
  const { b, admin, lead, sicht } = await hole(leadId);
  if (!lead || !sicht) return NICHT_GEFUNDEN;
  const text = (n: string) => String(f.get(n) ?? "").trim() || null;
  const felder: Record<string, string> = {};
  const zahl = (n: string, max: number, ganz: boolean, name: string) => {
    const roh = text(n);
    if (roh === null) return null;
    const z = Number(roh.replace(",", "."));
    if (!Number.isFinite(z) || z < 0 || z > max || (ganz && !Number.isInteger(z))) felder[n] = `${name}: ${ganz ? "ganze " : ""}Zahl von 0 bis ${max}.`;
    return z;
  };
  const neu = {
    mitarbeiterzahl: zahl("mitarbeiterzahl", 1000000, true, "Mitarbeiterzahl"),
    ansprechpartner: text("ansprechpartner"),
    kontaktweg: text("kontaktweg"),
    website_url: adresse(text("website_url")),
    repo_url: adresse(text("repo_url"), "github.com"),
    notizen: text("notizen"),
    punkte: zahl("punkte", 16, true, "Punkte"),
    stunden_bau: zahl("stunden_bau", 999.99, false, "Stunden Bau"),
  };
  if (neu.website_url && !WEBSITE.test(neu.website_url)) felder.website_url = "Link zur Website: muss mit https:// beginnen.";
  if (neu.repo_url && !REPO.test(neu.repo_url)) felder.repo_url = "Link zum Repo: Form https://github.com/Organisation/Name.";
  if (Object.keys(felder).length > 0) return { ok: false, meldung: "Bitte die markierten Felder prüfen.", felder };

  const status = (text("status") ?? sicht.status) as AlleStatusName;
  const sperre = statusSperre(sicht.status, status, { admin, links: !!neu.website_url && !!neu.repo_url });
  if (sperre) return { ok: false, meldung: `${status}: ${sperre}.` };
  Object.assign(lead, neu);
  if (status !== sicht.status) setzeStatus(lead, status, b.id);
  const datum = text("wiedervorlage_am");
  if (admin && status === "Wiedervorlage" && datum) wiedervorlage(lead, datum, b.id);
  neuZeigen();
  return { ok: true, meldung: "Gespeichert." };
}

const firmen = (n: number) => `${n} ${n === 1 ? "Firma" : "Firmen"}`;

/** Legt Leads in den Papierkorb. */
export async function leadsLoeschen(ids: number[]): Promise<Ergebnis> {
  const b = await arbeitsBenutzer();
  if (!b.darfLoeschen) return { ok: false, meldung: "Du darfst keine Leads löschen." };
  const treffer = speicher().leads.filter((l) => ids.includes(l.id));
  for (const l of treffer) Object.assign(l, { archiviert: true, geloescht_am: new Date().toISOString(), geloescht_von: b.id });
  neuZeigen();
  return { ok: true, meldung: `${firmen(treffer.length)} in den Papierkorb gelegt.` };
}

export async function leadsWiederherstellen(ids: number[]): Promise<Ergebnis> {
  const b = await arbeitsBenutzer();
  if (!b.darfLoeschen) return { ok: false, meldung: "Du darfst keine Leads wiederherstellen." };
  const treffer = speicher().leads.filter((l) => ids.includes(l.id));
  for (const l of treffer) Object.assign(l, { archiviert: false, geloescht_am: null, geloescht_von: null });
  neuZeigen();
  return { ok: true, meldung: `${firmen(treffer.length)} zurückgeholt.` };
}

// ---------- Nur Admin ----------

export async function leadWeitergeben(leadId: number, an: string): Promise<Ergebnis> {
  const r = await leadsWeitergeben([leadId], an);
  return r.ok ? { ok: true, meldung: "Weitergegeben." } : r;
}

/** Ohne Ziel (an = null) gehen die Leads zurück in den Topf (nicht verteilt). */
export async function leadsWeitergeben(leadIds: number[], an: string | null): Promise<Ergebnis & { anzahl?: number }> {
  const b = await arbeitsBenutzer();
  if (b.rolle !== "admin") return NUR_ADMIN;
  const treffer = speicher().leads.filter((l) => leadIds.includes(l.id));
  for (const l of treffer) {
    verlaufEintragen(l.id, b.id, "bearbeiter", l.bearbeiter, an);
    l.bearbeiter = an;
  }
  neuZeigen();
  const n = treffer.length;
  return { ok: true, anzahl: n, meldung: `${n} ${n === 1 ? "Lead" : "Leads"} ${an === null ? "zurück in den Topf gelegt" : "weitergegeben"}.` };
}

export async function leadArchivieren(leadId: number, archiviert: boolean): Promise<Ergebnis> {
  const { b, admin, lead } = await hole(leadId);
  if (!admin) return NUR_ADMIN;
  if (!lead) return NICHT_GEFUNDEN;
  Object.assign(lead, { archiviert, geloescht_am: archiviert ? new Date().toISOString() : null, geloescht_von: archiviert ? b.id : null });
  verlaufEintragen(lead.id, b.id, "archiviert", String(!archiviert), String(archiviert));
  neuZeigen();
  return { ok: true, meldung: archiviert ? "Archiviert." : "Wiederhergestellt." };
}

export async function stammdatenAendern(leadId: number, _vorher: Ergebnis, f: FormData): Promise<Ergebnis> {
  const { admin, lead } = await hole(leadId);
  if (!admin) return NUR_ADMIN;
  if (!lead) return NICHT_GEFUNDEN;
  const text = (n: string) => String(f.get(n) ?? "").trim() || null;
  const firma = text("firma");
  if (!firma) return { ok: false, meldung: "Die Firma darf nicht leer sein." };
  Object.assign(lead, { firma, ort: text("ort"), alte_website: adresse(text("alte_website")) });
  neuZeigen();
  return { ok: true, meldung: "Stammdaten gespeichert." };
}
