import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PERSON_COOKIE, ZUSTAND_COOKIE } from "@/daten/beispiel/personen";
import { zuruecksetzen } from "@/daten/beispiel/speicher";

/** Merkt sich die Wahl von der Seite /vorschau und geht dorthin zurück. */
export async function GET(anfrage: Request) {
  const p = new URL(anfrage.url).searchParams;
  const c = await cookies();
  const person = p.get("person");
  const zustand = p.get("zustand");
  if (person) c.set(PERSON_COOKIE, person);
  if (zustand) c.set(ZUSTAND_COOKIE, zustand);
  if (p.has("zuruecksetzen")) {
    zuruecksetzen();
    c.delete(PERSON_COOKIE);
    c.delete(ZUSTAND_COOKIE);
  }
  redirect("/vorschau");
}
