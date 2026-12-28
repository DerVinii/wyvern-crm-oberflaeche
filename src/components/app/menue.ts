import { ClipboardCheck, FileUp, KeyRound, LayoutDashboard, ListChecks, Package, Settings, Trash2, User, Users, type LucideIcon } from "lucide-react";
import type { Benutzer } from "@/daten/typen";
import { ADMIN_IMPORT_IM_MENUE } from "@/lib/funktionen";

export type Punkt = { href: string; titel: string; beschreibung: string; symbol: LucideIcon; nurAdmin?: boolean; marke?: number };
export type Gruppe = { titel: string; punkte: Punkt[]; nurAdmin?: boolean };

/** Was das Menü über die Person wissen muss. */
export type MenuePerson = Pick<Benutzer, "rolle" | "darfLoeschen" | "darfImportieren">;

export function menuFuer({ rolle, darfLoeschen, darfImportieren }: MenuePerson, marken: { freigabe?: number } = {}): Gruppe[] {
  const mitarbeiter = rolle !== "admin";
  const alle: Gruppe[] = [
    {
      titel: "Start",
      punkte: [
        {
          href: "/leads",
          titel: rolle === "admin" ? "Alle Leads" : "Meine Leads",
          beschreibung: rolle === "admin" ? "Alle Firmen im Überblick" : "Deine Firmen und was als Nächstes ansteht",
          symbol: ListChecks,
        },
        // Zusatzrechte einzelner Mitarbeiter. Der Admin hat Import und Papierkorb unter „Verwaltung“.
        ...(mitarbeiter && darfImportieren
          ? [{ href: "/import", titel: "Liste einfügen", beschreibung: "Eigene Firmenliste aus Excel oder CSV übernehmen", symbol: FileUp }]
          : []),
        ...(mitarbeiter && darfLoeschen
          ? [{ href: "/papierkorb", titel: "Papierkorb", beschreibung: "Gelöschte Firmen ansehen und zurückholen", symbol: Trash2 }]
          : []),
        { href: "/konto", titel: "Konto", beschreibung: "Passwort und Profil", symbol: User },
        {
          href: "/api-keys",
          titel: "API-Keys",
          beschreibung: rolle === "admin" ? "Keys für Claude Code erzeugen und löschen" : "Dein Key für Claude Code",
          symbol: KeyRound,
        },
        { href: "/skills", titel: "Skills", beschreibung: "Webseiten-Skill für dein Claude Code", symbol: Package },
      ],
    },
    {
      titel: "Verwaltung",
      nurAdmin: true,
      punkte: [
        { href: "/uebersicht", titel: "Übersicht", beschreibung: "Kennzahlen je Mitarbeiter", symbol: LayoutDashboard, nurAdmin: true },
        { href: "/freigabe", titel: "Freigabe", beschreibung: "Freigegebene Seiten prüfen", symbol: ClipboardCheck, nurAdmin: true, marke: marken.freigabe },
        ...(ADMIN_IMPORT_IM_MENUE
          ? [{ href: "/import", titel: "Import", beschreibung: "Leads einlesen und verteilen", symbol: FileUp, nurAdmin: true }]
          : []),
        { href: "/papierkorb", titel: "Papierkorb", beschreibung: "Archivierte und gelöschte Leads", symbol: Trash2, nurAdmin: true },
        { href: "/team", titel: "Team", beschreibung: "Mitarbeiter und Zugänge", symbol: Users, nurAdmin: true },
        { href: "/einstellungen", titel: "Einstellungen", beschreibung: "GitHub-Organisation", symbol: Settings, nurAdmin: true },
      ],
    },
  ];
  return alle.filter((g) => !g.nurAdmin || rolle === "admin");
}

export function alleSeitenTitel(person: MenuePerson): Record<string, { titel: string; beschreibung: string }> {
  const karte: Record<string, { titel: string; beschreibung: string }> = {};
  for (const g of menuFuer(person)) {
    for (const p of g.punkte) {
      const pfad = p.href.split("?")[0];
      if (!karte[pfad]) karte[pfad] = { titel: p.titel, beschreibung: p.beschreibung };
    }
  }
  karte["/leads/[id]"] = { titel: "Lead", beschreibung: "Firma, Kontakt, Website und Status" };
  karte["/bausteine"] = { titel: "Bausteine", beschreibung: "Alle Grundbausteine des Designs auf einen Blick" };
  return karte;
}
