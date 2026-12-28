import type { Ergebnis } from "@/daten/typen";
import { PERSONEN, PERSON_COOKIE } from "./beispiel/personen";

/**
 * Läuft im Browser. Hier geht jede E-Mail mit jedem Passwort. Mit der Adresse einer Beispielperson bist du diese Person, sonst der Admin.
 * Zum Ansehen der Fehlermeldung als Passwort „falsch“ eintippen.
 */
export async function anmelden(email: string, passwort: string): Promise<Ergebnis> {
  if (passwort === "falsch") return { ok: false, meldung: "E-Mail oder Passwort stimmt nicht." };
  const p = PERSONEN.find((x) => x.email === email.toLowerCase()) ?? PERSONEN[0];
  document.cookie = `${PERSON_COOKIE}=${p.id}; path=/`;
  return { ok: true };
}
