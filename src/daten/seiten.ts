/** Liefert jeder Seite ihre Daten: eine Funktion je Seite. Im echten CRM fragen dieselben Funktionen die Datenbank. */
import { ANSICHT_STATUS, istAlleStatus, istStatus } from "@/lib/leads";
import { ADMIN_FILTER_MITARBEITER } from "@/lib/funktionen";
import { ALLE_STATUS, GRUPPEN, type AlleStatusName, type GruppeId } from "@/lib/status";
import type { ApiKeyZeile, Benutzer, FreigabeZeile, ImportZeile, KennzahlenZeile, Lead, LeadZeile, ListenAbfrage, ListenFilter, PapierkorbZeile, Profil, VerlaufZeile } from "@/daten/typen";
import { adminOderLeads, arbeitsBenutzer, benutzerOderAnmeldung } from "./benutzer";
import { kennzahlen, sichtbareLeads, speicher, vorTagen, zustand } from "./beispiel/speicher";

const nachName = <T extends { name: string }>(x: T[]) => [...x].sort((a, b) => a.name.localeCompare(b.name, "de"));
const team = () => nachName(speicher().personen);
const nameVon = (id: string | null) => speicher().personen.find((p) => p.id === id)?.name ?? null;

/** Seitenleiste: die Person und die Marke am Menüpunkt „Freigabe“. */
export async function ladeRahmen(): Promise<{ benutzer: Benutzer; freigabeAnzahl: number }> {
  const benutzer = await benutzerOderAnmeldung();
  const wartend = sichtbareLeads(benutzer).filter((l) => l.status === "Freigegeben" && !l.archiviert).length;
  return { benutzer, freigabeAnzahl: benutzer.rolle === "admin" && (await zustand()) === "normal" ? wartend : 0 };
}

export async function ladeUebersicht(): Promise<{ kennzahlen: KennzahlenZeile[]; profile: Profil[]; fehler: boolean }> {
  const b = await adminOderLeads();
  const z = await zustand();
  return { kennzahlen: z === "normal" ? kennzahlen(b) : [], profile: z === "normal" ? team() : [], fehler: z === "fehler" };
}

export async function ladeLeadliste(a: ListenAbfrage): Promise<{
  benutzer: Benutzer;
  filter: ListenFilter;
  leads: LeadZeile[];
  gesamt: number;
  kennzahlen: KennzahlenZeile[];
  profile: Profil[];
  fehler: boolean;
}> {
  const benutzer = await arbeitsBenutzer();
  const admin = benutzer.rolle === "admin";
  const z = await zustand();
  const filter: ListenFilter = {
    statusFilter: (admin ? istAlleStatus(a.status) : istStatus(a.status)) ? (a.status as AlleStatusName) : "",
    gruppe: admin && Object.hasOwn(GRUPPEN, a.gruppe) ? (a.gruppe as GruppeId) : "",
    bearbeiterFilter: admin && ADMIN_FILTER_MITARBEITER ? a.bearbeiter : "",
  };
  let liste: LeadZeile[] = z === "normal" ? sichtbareLeads(benutzer).filter((l) => !l.archiviert) : [];
  if (a.ansicht !== "alle") {
    const s = ANSICHT_STATUS[a.ansicht];
    liste = liste.filter((l) => l.status === s);
  }
  if (filter.statusFilter) liste = liste.filter((l) => l.status === filter.statusFilter);
  if (filter.gruppe) {
    const erlaubt: readonly string[] = GRUPPEN[filter.gruppe];
    liste = liste.filter((l) => erlaubt.includes(l.status));
  }
  if (filter.bearbeiterFilter) liste = liste.filter((l) => (l.bearbeiter ?? "offen") === filter.bearbeiterFilter);
  if (a.suche) {
    const wort = a.suche.toLowerCase();
    liste = liste.filter((l) => [l.firma, l.ort, l.ansprechpartner].some((t) => t?.toLowerCase().includes(wort)));
  }
  const rang = new Map(ALLE_STATUS.map((s, i) => [s.name, i]));
  const richtung = a.absteigend ? -1 : 1;
  liste = [...liste].sort(
    (x, y) =>
      (a.sortierung === "status" ? richtung * ((rang.get(x.status) ?? 0) - (rang.get(y.status) ?? 0)) : richtung * x.firma.localeCompare(y.firma, "de")) ||
      x.firma.localeCompare(y.firma, "de") ||
      x.id - y.id,
  );
  const von = (a.seite - 1) * a.proSeite;
  return {
    benutzer,
    filter,
    leads: liste.slice(von, von + a.proSeite),
    gesamt: liste.length,
    kennzahlen: z === "normal" ? kennzahlen(benutzer) : [],
    profile: team(),
    fehler: z === "fehler",
  };
}

/** `lead = null`: gibt es nicht oder gehört jemand anderem. Den Verlauf bekommt nur der Admin. */
export async function ladeLead(id: number): Promise<{ benutzer: Benutzer; lead: Lead | null; profile: Profil[]; verlauf: VerlaufZeile[] }> {
  const benutzer = await arbeitsBenutzer();
  const verlauf = benutzer.rolle === "admin" ? speicher().verlauf.filter((v) => v.lead_id === id) : [];
  return {
    benutzer,
    lead: sichtbareLeads(benutzer).find((l) => l.id === id) ?? null,
    profile: team(),
    verlauf: verlauf.sort((a, b) => b.am.localeCompare(a.am) || b.id - a.id),
  };
}

/** Älteste zuerst. */
export async function ladeFreigabe(): Promise<{ liste: FreigabeZeile[]; profile: Profil[]; fehler: boolean }> {
  const b = await adminOderLeads();
  const z = await zustand();
  const liste = sichtbareLeads(b)
    .filter((l) => l.status === "Freigegeben" && !l.archiviert)
    .map((l) => ({ id: l.id, firma: l.firma, ort: l.ort, bearbeiter: l.bearbeiter, website_url: l.website_url, repo_url: l.repo_url, notizen: l.notizen, seit: l.freigegeben_seit ?? vorTagen(0) }))
    .sort((x, y) => x.seit.localeCompare(y.seit));
  return { liste: z === "normal" ? liste : [], profile: team(), fehler: z === "fehler" };
}

/** Der Admin sieht alles Gelöschte, Mitarbeiter nur, was sie selbst gelöscht haben. */
export async function ladePapierkorb(): Promise<{ benutzer: Benutzer; liste: PapierkorbZeile[]; fehler: boolean }> {
  const benutzer = await arbeitsBenutzer();
  const z = await zustand();
  const liste = speicher()
    .leads.filter((l) => l.archiviert && (benutzer.rolle === "admin" || l.geloescht_von === benutzer.id))
    .map((l) => ({ id: l.id, firma: l.firma, ort: l.ort, status: l.status, bearbeiter_name: nameVon(l.bearbeiter), geloescht_am: l.geloescht_am, geloescht_von_name: nameVon(l.geloescht_von) }))
    .sort((x, y) => (y.geloescht_am ?? "").localeCompare(x.geloescht_am ?? ""));
  return { benutzer, liste: z === "normal" ? liste : [], fehler: z === "fehler" };
}

/** `konten`: E-Mail und letzte Anmeldung je Person. */
export async function ladeTeam(): Promise<{
  ich: Benutzer;
  keinAdmin: boolean;
  profile: Profil[];
  kennzahlen: KennzahlenZeile[];
  konten: Map<string, { email: string; letzte: string | null }>;
  fehler: boolean;
  kontenFehler: boolean;
}> {
  const ich = await adminOderLeads();
  const z = await zustand();
  return {
    ich,
    keinAdmin: false,
    profile: z === "normal" ? team() : [],
    kennzahlen: kennzahlen(ich),
    konten: new Map(speicher().personen.map((p) => [p.id, { email: p.email, letzte: p.letzte === null ? null : vorTagen(p.letzte, 8, 42) }])),
    fehler: z === "fehler",
    kontenFehler: false,
  };
}

/** Mitarbeiter mit dem Recht „Listen einfügen“ bekommen dieselbe Seite, sie zeigt dann nur den Assistenten. */
export async function ladeImport(): Promise<{ benutzer: Benutzer; profile: Profil[]; kennzahlen: KennzahlenZeile[]; importe: ImportZeile[] }> {
  const benutzer = await arbeitsBenutzer();
  const z = await zustand();
  if (benutzer.rolle !== "admin") return { benutzer, profile: [], kennzahlen: [], importe: [] };
  const offen = speicher().leads.filter((l) => !l.bearbeiter && !l.archiviert).length;
  return {
    benutzer,
    profile: team().filter((p) => p.aktiv),
    kennzahlen: z === "normal" ? kennzahlen(benutzer) : [],
    importe: z === "normal" ? speicher().importe.map((i, n) => ({ ...i, nicht_verteilt: n === 0 ? offen : 0 })) : [],
  };
}

export async function ladeEinstellungen(): Promise<{ github_organisation: string }> {
  await adminOderLeads();
  return { github_organisation: speicher().github_organisation };
}

export async function ladeApiKeys(): Promise<{ ich: Benutzer; keys: ApiKeyZeile[]; profile: Profil[]; fehler: boolean }> {
  const ich = await arbeitsBenutzer();
  const z = await zustand();
  const keys = speicher().keys.filter((k) => ich.rolle === "admin" || k.nutzer === ich.id);
  return { ich, keys: z === "normal" ? keys : [], profile: team(), fehler: z === "fehler" };
}

/** Wer schon angemeldet ist, überspringt im echten CRM die Anmeldeseite. Hier bleibt sie immer sichtbar. */
export async function istAngemeldet(): Promise<boolean> {
  return false;
}
