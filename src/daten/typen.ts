/**
 * Die Formen aller Daten, die die Oberfläche bekommt. Feldnamen und Typen sind dieselben wie in der Datenbank des echten CRM.
 * Diese Datei ist die Abmachung zwischen Darstellung und Daten: bitte keine Felder umbenennen oder entfernen.
 * Zeitpunkte sind ISO-Texte ("2026-01-31T09:30:00Z"), Tage sind "JJJJ-MM-TT".
 */
import type { AlleStatusName, GruppeId } from "@/lib/status";
import type { AnsichtId } from "@/lib/leads";

export type Rolle = "admin" | "mitarbeiter";

/** Die angemeldete Person. */
export type Benutzer = {
  id: string;
  email: string;
  name: string;
  rolle: Rolle;
  farbe: string;
  passwortAendern: boolean;
  /** Zusatzrechte, der Admin schaltet sie je Person auf der Seite Team. Admins dürfen beides. */
  darfLoeschen: boolean;
  darfImportieren: boolean;
};

/** Tabelle `profile`: eine Zeile je Person im Team. */
export type Profil = {
  id: string;
  name: string;
  kuerzel: string;
  rolle: string;
  farbe: string;
  aktiv: boolean;
  verteilung: boolean;
  passwort_aendern: boolean;
  darf_loeschen: boolean;
  darf_importieren: boolean;
};

/** Ansicht `leads_sicht`: ein Lead, wie ihn die Lead-Seite bekommt. */
export type Lead = {
  id: number;
  firma: string;
  ort: string | null;
  mitarbeiterzahl: number | null;
  ansprechpartner: string | null;
  /** Mehrere Zeilen „Name: Wert“ (Telefon, Webseiten-Zustand, Quelle …). Zerlegt wird das in src/lib/firma-info.ts. */
  kontaktweg: string | null;
  bearbeiter: string | null;
  status: AlleStatusName;
  /** Heutige Webseite der Firma. */
  alte_website: string | null;
  /** Neu gebaute Webseite und ihr Repo. */
  website_url: string | null;
  repo_url: string | null;
  notizen: string | null;
  /** Nur beim Admin gefüllt. */
  wiedervorlage_am: string | null;
  admin_notizen: string | null;
  punkte: number | null;
  stunden_bau: number | null;
  archiviert: boolean;
  freigegeben_am: string | null;
  freigegeben_von: string | null;
};

/** Eine Zeile der Leadliste. */
export type LeadZeile = Pick<
  Lead,
  | "id"
  | "firma"
  | "ort"
  | "mitarbeiterzahl"
  | "ansprechpartner"
  | "kontaktweg"
  | "bearbeiter"
  | "status"
  | "alte_website"
  | "website_url"
  | "repo_url"
  | "notizen"
  | "wiedervorlage_am"
  | "admin_notizen"
>;

/** Kennzahlen: eine Zeile je Bearbeiter. `bearbeiter = null` sind die noch nicht verteilten Leads. */
export type KennzahlenZeile = {
  bearbeiter: string | null;
  zugeteilt: number;
  unberuehrt: number;
  im_bau: number;
  freigegeben: number;
  abgelehnt: number;
  bestaetigt: number;
  versendet: number;
  gespraeche: number;
  abschluesse: number;
};

export type VerlaufZeile = { id: number; wer: string | null; am: string; feld: string; alt: string | null; neu: string | null };

export type FreigabeZeile = {
  id: number;
  firma: string;
  ort: string | null;
  bearbeiter: string | null;
  website_url: string | null;
  repo_url: string | null;
  notizen: string | null;
  seit: string;
};

export type PapierkorbZeile = {
  id: number;
  firma: string;
  ort: string | null;
  status: string;
  bearbeiter_name: string | null;
  geloescht_am: string | null;
  geloescht_von_name: string | null;
};

export type ImportZeile = {
  id: number;
  dateiname: string;
  von_name: string | null;
  am: string;
  anzahl_neu: number;
  anzahl_dubletten: number;
  anzahl_fehlerhaft: number;
  nicht_verteilt: number;
};

export type ApiKeyZeile = { id: number; nutzer: string; name: string; anfang: string; angelegt_am: string; zuletzt_benutzt_am: string | null };

/** Was die Leadliste aus der Adresse liest und an die Daten weitergibt. */
export type ListenAbfrage = {
  ansicht: AnsichtId;
  suche: string;
  /** Rohwerte aus der Adresse. Admin-Filter gelten nur für den Admin, das entscheidet die Datenseite. */
  status: string;
  gruppe: string;
  bearbeiter: string;
  sortierung: "status" | "firma";
  absteigend: boolean;
  seite: number;
  proSeite: number;
};

/** Die Filter, die wirklich gelten. */
export type ListenFilter = { statusFilter: AlleStatusName | ""; gruppe: GruppeId | ""; bearbeiterFilter: string };

// ---------- Antworten der Aktionen (Speichern, Löschen, Anlegen …) ----------

export type Ergebnis = { ok: boolean; meldung?: string; felder?: Record<string, string> };

export type Fehlerzeile = { zeile: number; firma: string | null; grund: string };
export type NeueFirma = { zeile: number; firma: string; ort: string | null; hinweis: string | null };
export type PruefErgebnis = {
  ok: boolean;
  meldung?: string;
  neu?: number;
  dublettenDatei?: number;
  dublettenVorhanden?: number;
  fehlerhaft?: number;
  bericht?: Fehlerzeile[];
  /** Nur bei eigenen Listen: die Firmen, die angelegt würden. */
  liste?: NeueFirma[];
};
export type ImportErgebnis = {
  ok: boolean;
  meldung?: string;
  importId?: number;
  neu?: number;
  dubletten?: number;
  fehlerhaft?: number;
  bericht?: Fehlerzeile[];
};
export type VerteilPerson = { id: string; name: string; kuerzel: string; bisher: number; neu: number; danach: number };
export type VorschauErgebnis = { ok: boolean; meldung?: string; offen?: number; personen?: VerteilPerson[] };
export type VerteilErgebnis = { ok: boolean; meldung?: string; verteilt?: number; zurueck?: number; stand?: Record<string, number> };

export type TeamErgebnis = {
  ok: boolean;
  meldung?: string;
  felder?: Record<string, string>;
  /** Die eingegebenen Werte kommen bei einem Fehler zurück, damit das Formular nicht leer wird. */
  werte?: { name: string; email: string; rolle: string; verteilung: boolean };
  /** Startpasswort: wird einmal angezeigt. */
  zugang?: { email: string; passwort: string };
};
export type KeyErgebnis = {
  ok: boolean;
  meldung?: string;
  felder?: Record<string, string>;
  werte?: { nutzer: string; name: string };
  /** Der Key im Klartext: wird genau einmal angezeigt. */
  key?: string;
  fuer?: string;
};
export type EinstellungenErgebnis = { ok: boolean; meldung?: string; felder?: Record<string, string>; werte?: { org: string } };
export type PasswortZustand = { ok: boolean; meldung?: string };
