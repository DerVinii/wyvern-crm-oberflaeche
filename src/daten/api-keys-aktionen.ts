"use server";

import { revalidatePath } from "next/cache";
import type { KeyErgebnis } from "@/daten/typen";
import { arbeitsBenutzer } from "./benutzer";
import { neueNummer, speicher } from "./beispiel/speicher";

/** Erzeugt nur einen Beispieltext, keinen echten Key. */
export async function keyErzeugen(_vorher: KeyErgebnis, f: FormData): Promise<KeyErgebnis> {
  const ich = await arbeitsBenutzer();
  const nutzer = ich.rolle === "admin" ? String(f.get("nutzer") ?? "") : ich.id;
  const name = String(f.get("name") ?? "").trim();
  const werte = { nutzer, name };
  const { keys, personen } = speicher();
  const person = personen.find((p) => p.id === nutzer);
  const felder: Record<string, string> = {};
  if (!person) felder.nutzer = "Bitte eine Person wählen.";
  if (!name || name.length > 80) felder.name = "Bitte eine Bezeichnung mit höchstens 80 Zeichen eintragen.";
  if (!person || Object.keys(felder).length) return { ok: false, felder, werte };
  if (keys.filter((k) => k.nutzer === nutzer).length >= 3) return { ok: false, meldung: "Höchstens 3 Keys pro Person. Bitte zuerst einen alten Key löschen.", werte };
  const id = neueNummer();
  const anfang = `bsp_${String(id).padStart(6, "0")}`;
  keys.unshift({ id, nutzer, name, anfang, angelegt_am: new Date().toISOString(), zuletzt_benutzt_am: null });
  revalidatePath("/api-keys");
  const fuer = nutzer === ich.id ? "" : person.name;
  return { ok: true, key: `${anfang}-das-ist-kein-echter-key-nur-ein-beispiel`, fuer, meldung: fuer ? `Key für ${fuer} erzeugt.` : "Dein Key ist erzeugt." };
}

export async function keyLoeschen(id: number): Promise<KeyErgebnis> {
  const s = speicher();
  s.keys = s.keys.filter((k) => k.id !== id);
  revalidatePath("/api-keys");
  return { ok: true, meldung: "Key gelöscht." };
}
