/** Wer gerade angemeldet ist. Hier ohne Anmeldung: ohne Auswahl auf /vorschau ist es der Admin. */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Benutzer } from "@/daten/typen";
import { PERSON_COOKIE } from "./beispiel/personen";
import { speicher } from "./beispiel/speicher";

export type { Benutzer, Rolle } from "@/daten/typen";

export async function benutzerOderAnmeldung(): Promise<Benutzer> {
  const id = (await cookies()).get(PERSON_COOKIE)?.value;
  const alle = speicher().personen;
  const p = alle.find((x) => x.id === id) ?? alle[0];
  if (!p.aktiv) redirect("/kein-zugang");
  const admin = p.rolle === "admin";
  return {
    id: p.id,
    email: p.email,
    name: p.name,
    rolle: admin ? "admin" : "mitarbeiter",
    farbe: p.farbe,
    passwortAendern: p.passwort_aendern,
    darfLoeschen: admin || p.darf_loeschen,
    darfImportieren: admin || p.darf_importieren,
  };
}

/** Arbeitsseiten: Wer noch das Startpasswort hat, muss zuerst ein eigenes setzen. */
export async function arbeitsBenutzer(): Promise<Benutzer> {
  const b = await benutzerOderAnmeldung();
  if (b.passwortAendern) redirect("/konto?pflicht=1");
  return b;
}

/** Admin-Seiten: Mitarbeiter gehen zurück auf „Meine Leads“. */
export async function adminOderLeads(): Promise<Benutzer> {
  const b = await benutzerOderAnmeldung();
  if (b.rolle !== "admin") redirect("/leads");
  return b;
}
