import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Karte } from "@/components/ui/karte";
import { cn } from "@/lib/cn";
import { PERSON_COOKIE, ZUSTAND_COOKIE } from "@/daten/beispiel/personen";
import { speicher } from "@/daten/beispiel/speicher";

export const metadata: Metadata = { title: "Vorschau" };

/** Hilfsseite für die Arbeit am Design: alle Seiten, Personen und Zustände auf einen Blick. Gehört nicht zum CRM und fällt beim Rückbau weg. */
const SEITEN: { titel: string; seiten: [string, string][] }[] = [
  {
    titel: "Für alle",
    seiten: [
      ["/leads", "Leadliste"],
      ["/leads/1", "Lead-Seite"],
      ["/konto", "Konto"],
      ["/api-keys", "API-Keys"],
      ["/skills", "Skills"],
      ["/import", "Import / Liste einfügen (mit Zusatzrecht)"],
      ["/papierkorb", "Papierkorb (mit Zusatzrecht)"],
    ],
  },
  {
    titel: "Nur Admin",
    seiten: [
      ["/uebersicht", "Übersicht"],
      ["/freigabe", "Freigabe"],
      ["/team", "Team"],
      ["/einstellungen", "Einstellungen"],
      ["/bausteine", "Bausteine (Knöpfe, Felder, Farben …)"],
    ],
  },
  {
    titel: "Ohne Anmeldung",
    seiten: [
      ["/anmeldung", "Anmelden"],
      ["/kein-zugang", "Kein Zugang"],
      ["/gibt-es-nicht", "Seite nicht gefunden"],
    ],
  },
];
const ZUSTAENDE = [
  ["normal", "Gefüllt"],
  ["leer", "Leere Listen"],
  ["fehler", "Fehlermeldungen"],
] as const;

const wahl = (an: boolean) =>
  cn("rounded-feld border px-3 py-2 text-sm transition", an ? "border-akzent bg-akzent-dunkel" : "border-rahmen-stark text-nebentext hover:bg-flaeche-hover hover:text-inhalt");

export default async function Vorschau() {
  const c = await cookies();
  const { personen } = speicher();
  const person = personen.find((p) => p.id === c.get(PERSON_COOKIE)?.value) ?? personen[0];
  const zustand = c.get(ZUSTAND_COOKIE)?.value ?? "normal";
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 md:p-8">
      <header>
        <h1 className="font-display text-2xl font-medium">Vorschau</h1>
        <p className="mt-1 text-sm text-nebentext">Such dir aus, wer du bist und wie die Seiten gefüllt sind, dann öffne eine Seite. Alle Daten sind erfunden.</p>
      </header>
      <Karte className="p-5">
        <h2 className="mb-3 text-sm font-semibold">Ansehen als</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {personen.map((p) => (
            <a key={p.id} href={`/vorschau/als?person=${p.id}`} aria-current={p.id === person.id ? "true" : undefined} className={wahl(p.id === person.id)}>
              <span className="block font-medium text-inhalt">{p.name}</span>
              <span className="text-xs text-nebentext">{p.zeigt}</span>
            </a>
          ))}
        </div>
        <h2 className="mb-3 mt-5 text-sm font-semibold">Zustand</h2>
        <div className="flex flex-wrap gap-2">
          {ZUSTAENDE.map(([id, titel]) => (
            <a key={id} href={`/vorschau/als?zustand=${id}`} aria-current={zustand === id ? "true" : undefined} className={wahl(zustand === id)}>
              {titel}
            </a>
          ))}
          <a href="/vorschau/als?zuruecksetzen=1" className={wahl(false)}>
            Beispieldaten zurücksetzen
          </a>
        </div>
      </Karte>
      <div className="grid gap-5 md:grid-cols-3">
        {SEITEN.map((g) => (
          <Karte key={g.titel} className="p-5">
            <h2 className="mb-3 text-sm font-semibold">{g.titel}</h2>
            <ul className="flex flex-col gap-2 text-sm">
              {g.seiten.map(([href, titel]) => (
                <li key={href}>
                  <a href={href} className="text-akzent hover:text-akzent-hell">
                    {titel}
                  </a>
                </li>
              ))}
            </ul>
          </Karte>
        ))}
      </div>
    </main>
  );
}
