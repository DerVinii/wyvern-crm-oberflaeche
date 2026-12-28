/** Die fünf Statuswerte und ihre Töne. Nur diese kennen und sehen die Mitarbeiter. */
export type Ton = "neutral" | "cyan" | "gelb" | "gruen" | "rot";

export const STATUS = [
  { name: "Unberührt", ton: "neutral" },
  { name: "Im Bau", ton: "cyan" },
  { name: "Freigegeben", ton: "gelb" },
  { name: "Abgelehnt", ton: "rot" },
  { name: "Bestätigt", ton: "gruen", kraeftig: true },
] as const satisfies readonly { name: string; ton: Ton; kraeftig?: boolean }[];

export type StatusName = (typeof STATUS)[number]["name"];

/**
 * Acht weitere Status nur für den Admin (Vertrieb nach der Bestätigung). Für Mitarbeiter bleibt so ein Lead „Bestätigt“.
 */
export const ADMIN_STATUS = [
  { name: "Versendet 1", ton: "cyan" },
  { name: "Versendet 2", ton: "cyan" },
  { name: "Versendet 3", ton: "cyan" },
  { name: "Kein Interesse", ton: "rot" },
  { name: "Im Gespräch", ton: "gelb" },
  { name: "Termin gebucht", ton: "gelb" },
  { name: "Gekauft", ton: "gruen", kraeftig: true },
  { name: "Wiedervorlage", ton: "neutral" },
] as const satisfies readonly { name: string; ton: Ton; kraeftig?: boolean }[];

export type AdminStatusName = (typeof ADMIN_STATUS)[number]["name"];
export type AlleStatusName = StatusName | AdminStatusName;

/** Alle dreizehn, in der Reihenfolge der Auswahl. */
export const ALLE_STATUS: readonly { name: AlleStatusName; ton: Ton; kraeftig?: boolean }[] = [...STATUS, ...ADMIN_STATUS];

/** Welche Status zu den Kacheln in der Kopfzeile des Admins zählen. */
export const GRUPPEN = {
  versendet: ADMIN_STATUS.map((s) => s.name),
  gespraeche: ["Im Gespräch", "Termin gebucht", "Wiedervorlage", "Gekauft"],
  abschluesse: ["Gekauft"],
} as const satisfies Record<string, readonly AdminStatusName[]>;

export type GruppeId = keyof typeof GRUPPEN;
