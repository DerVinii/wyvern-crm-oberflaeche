import { ADMIN_STATUS, ALLE_STATUS, STATUS, type AdminStatusName, type AlleStatusName, type StatusName } from "@/lib/status";

/** Status, die nur der Admin setzt. Mitarbeiter sehen Abgelehnt und Bestätigt nur, die acht weiteren nie. */
export const NUR_ADMIN: readonly AlleStatusName[] = ["Abgelehnt", "Bestätigt", ...ADMIN_STATUS.map((s) => s.name)];

/** Schnellansichten der Leadliste: eine je Status (Datenbank-Regeln gelten unabhängig davon). */
export const ANSICHTEN = [
  { id: "alle", titel: "Alle" },
  { id: "unberuehrt", titel: "Unberührt" },
  { id: "im-bau", titel: "Im Bau" },
  { id: "freigegeben", titel: "Freigegeben" },
  { id: "abgelehnt", titel: "Abgelehnt" },
  { id: "bestaetigt", titel: "Bestätigt" },
] as const;

export type AnsichtId = (typeof ANSICHTEN)[number]["id"];

/** Welcher Status zu welcher Schnellansicht gehört. */
export const ANSICHT_STATUS: Record<Exclude<AnsichtId, "alle">, StatusName> = {
  unberuehrt: "Unberührt",
  "im-bau": "Im Bau",
  freigegeben: "Freigegeben",
  abgelehnt: "Abgelehnt",
  bestaetigt: "Bestätigt",
};

/** Einer der fünf Status der Mitarbeiter. */
export function istStatus(x: unknown): x is StatusName {
  return typeof x === "string" && STATUS.some((s) => s.name === x);
}

/** Einer der acht Status nur für den Admin. */
export function istAdminStatus(x: unknown): x is AdminStatusName {
  return typeof x === "string" && ADMIN_STATUS.some((s) => s.name === x);
}

/** Einer der dreizehn Status (nur für den Admin zulässig, wenn es einer der acht ist). */
export function istAlleStatus(x: unknown): x is AlleStatusName {
  return typeof x === "string" && ALLE_STATUS.some((s) => s.name === x);
}

/** Anzeige-Nummer: L-0042 */
export function leadNummer(id: number) {
  return `L-${String(id).padStart(4, "0")}`;
}

// ---------- Datum (immer deutsche Zeit, Format JJJJ-MM-TT wie in der Datenbank) ----------

export function heute(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
}

/** Datum plus n Tage, als JJJJ-MM-TT. Rechnet in UTC, damit keine Sommerzeit stört. */
export function plusTage(datum: string, tage: number): string {
  const [j, m, t] = datum.split("-").map(Number);
  const d = new Date(Date.UTC(j, m - 1, t + tage));
  return d.toISOString().slice(0, 10);
}

export function datumDe(datum: string | null | undefined): string {
  if (!datum) return "";
  const [j, m, t] = datum.slice(0, 10).split("-");
  return `${t}.${m}.${j}`;
}

export function gueltigesDatum(x: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(x)) return false;
  const [j, m, t] = x.split("-").map(Number);
  const d = new Date(Date.UTC(j, m - 1, t));
  return d.getUTCFullYear() === j && d.getUTCMonth() === m - 1 && d.getUTCDate() === t;
}

/** Wege, die ein Mitarbeiter gehen darf (die Datenbank erzwingt dasselbe). */
const MITARBEITER_WEGE: Record<StatusName, readonly StatusName[]> = {
  Unberührt: ["Im Bau"],
  "Im Bau": ["Freigegeben"],
  Freigegeben: ["Im Bau"],
  Abgelehnt: ["Freigegeben"],
  Bestätigt: [],
};

/**
 * Warum der Wechsel von `von` auf `nach` für diese Person gesperrt ist (leer = erlaubt).
 * `links` = Website-Link und GitHub-Repo sind eingetragen. `von` ist der wirksame Status (beim Admin kann das einer der acht Vertriebs-Status sein).
 */
export function statusSperre(von: AlleStatusName, nach: AlleStatusName, opts: { admin: boolean; links: boolean }): string {
  if (von === nach) return "";
  if (nach === "Freigegeben" && !opts.links) return "braucht Website und Repo";
  const vonVertrieb = istAdminStatus(von);
  const nachVertrieb = istAdminStatus(nach);
  // Ein Lead mit Vertriebs-Status ist für die Regeln der Datenbank ein bestätigter Lead.
  const vonBasis: StatusName = vonVertrieb ? "Bestätigt" : (von as StatusName);
  if (opts.admin) {
    if (nachVertrieb && vonBasis !== "Bestätigt") return "erst nach Bestätigt";
    if ((nach === "Abgelehnt" || nach === "Bestätigt") && !["Freigegeben", "Abgelehnt", "Bestätigt"].includes(vonBasis)) return "erst nach Freigegeben";
    return "";
  }
  if (nachVertrieb) return "setzt nur der Admin";
  if (vonBasis === "Bestätigt") return "bestätigt, nicht mehr änderbar";
  if ((NUR_ADMIN as readonly string[]).includes(nach)) return "setzt nur der Admin";
  if (!MITARBEITER_WEGE[vonBasis].includes(nach as StatusName)) return "von hier nicht möglich";
  return "";
}

/** Sucheingabe so säubern, dass sie sicher in einer PostgREST-Abfrage steht. */
export function sucheSaeubern(roh: string): string {
  return roh.replace(/["\\*%,()]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}
