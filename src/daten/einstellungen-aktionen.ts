"use server";

import { revalidatePath } from "next/cache";
import type { EinstellungenErgebnis } from "@/daten/typen";
import { speicher } from "./beispiel/speicher";

export async function einstellungenSpeichern(_vorher: EinstellungenErgebnis, f: FormData): Promise<EinstellungenErgebnis> {
  const org = String(f.get("github_organisation") ?? "").trim();
  if (!/^[A-Za-z0-9-]{0,39}$/.test(org))
    return { ok: false, meldung: "Bitte die markierten Felder prüfen.", felder: { github_organisation: "Nur Buchstaben, Ziffern und Bindestriche, höchstens 39 Zeichen." }, werte: { org } };
  speicher().github_organisation = org;
  revalidatePath("/einstellungen");
  return { ok: true, meldung: "Gespeichert.", werte: { org } };
}
