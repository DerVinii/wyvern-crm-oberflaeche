import type { Profil } from "@/daten/typen";

/** Erfundene Personen. Jede zeigt einen anderen Zustand der Oberfläche. */
export type BeispielPerson = Profil & { email: string; letzte: number | null; zeigt: string };

const nr = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export const PERSONEN: BeispielPerson[] = [
  { id: nr(1), name: "Alex Muster", kuerzel: "AM", rolle: "admin", farbe: "#2fc7ff", aktiv: true, verteilung: false, passwort_aendern: false, darf_loeschen: false, darf_importieren: false, email: "alex@beispiel.example", letzte: 0, zeigt: "Admin, sieht alles" },
  { id: nr(2), name: "Mira Beispiel", kuerzel: "MB", rolle: "mitarbeiter", farbe: "#34d399", aktiv: true, verteilung: true, passwort_aendern: false, darf_loeschen: true, darf_importieren: true, email: "mira@beispiel.example", letzte: 0, zeigt: "Mitarbeiter mit Zusatzrechten (Papierkorb, Liste einfügen)" },
  { id: nr(3), name: "Jonas Probe", kuerzel: "JP", rolle: "mitarbeiter", farbe: "#fbbf24", aktiv: true, verteilung: true, passwort_aendern: false, darf_loeschen: false, darf_importieren: false, email: "jonas@beispiel.example", letzte: 1, zeigt: "Mitarbeiter ohne Zusatzrechte" },
  { id: nr(4), name: "Lena Exempel", kuerzel: "LE", rolle: "mitarbeiter", farbe: "#a78bfa", aktiv: true, verteilung: true, passwort_aendern: false, darf_loeschen: false, darf_importieren: true, email: "lena@beispiel.example", letzte: 3, zeigt: "Mitarbeiter mit einem Zusatzrecht" },
  { id: nr(5), name: "Tarek Vorlage", kuerzel: "TV", rolle: "mitarbeiter", farbe: "#f472b6", aktiv: true, verteilung: true, passwort_aendern: true, darf_loeschen: false, darf_importieren: false, email: "tarek@beispiel.example", letzte: null, zeigt: "Neu im Team, muss zuerst sein Startpasswort ändern" },
  { id: nr(6), name: "Ida Platzhalter", kuerzel: "IP", rolle: "mitarbeiter", farbe: "#fb923c", aktiv: false, verteilung: false, passwort_aendern: false, darf_loeschen: false, darf_importieren: false, email: "ida@beispiel.example", letzte: 41, zeigt: "Gesperrt" },
];

/** Diese Merker im Browser steuern, wen und welchen Zustand die Vorschau zeigt (Seite /vorschau). */
export const PERSON_COOKIE = "vorschau-person";
export const ZUSTAND_COOKIE = "vorschau-zustand";
export type Zustand = "normal" | "leer" | "fehler";
