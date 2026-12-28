"use server";

import { revalidatePath } from "next/cache";
import type { PasswortZustand } from "@/daten/typen";
import { benutzerOderAnmeldung } from "./benutzer";
import { speicher } from "./beispiel/speicher";

/** Zum Ansehen der Fehlermeldung als aktuelles Passwort „falsch“ eintippen. Gespeichert wird kein Passwort. */
export async function passwortAendern(_vorher: PasswortZustand, f: FormData): Promise<PasswortZustand> {
  const b = await benutzerOderAnmeldung();
  const [alt, neu, wiederholt] = ["alt", "neu", "wiederholt"].map((n) => String(f.get(n) ?? ""));
  if (!alt || !neu || !wiederholt) return { ok: false, meldung: "Bitte alle drei Felder ausfüllen." };
  if (neu !== wiederholt) return { ok: false, meldung: "Die beiden neuen Passwörter sind nicht gleich." };
  if (neu === alt) return { ok: false, meldung: "Das neue Passwort muss ein anderes sein." };
  if (neu.length < 6) return { ok: false, meldung: "Das neue Passwort braucht mindestens 6 Zeichen (technische Untergrenze)." };
  if (alt === "falsch") return { ok: false, meldung: "Das aktuelle Passwort stimmt nicht." };
  const p = speicher().personen.find((x) => x.id === b.id);
  if (p) p.passwort_aendern = false;
  revalidatePath("/konto");
  return { ok: true, meldung: "Dein Passwort ist geändert." };
}
