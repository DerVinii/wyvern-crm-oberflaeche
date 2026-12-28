"use server";

import { revalidatePath } from "next/cache";
import type { TeamErgebnis } from "@/daten/typen";
import { neueNummer, speicher } from "./beispiel/speicher";

const BEISPIEL_PASSWORT = "Beispiel-Passwort";
const finde = (id: string) => speicher().personen.find((p) => p.id === id);
const FEHLT: TeamErgebnis = { ok: false, meldung: "Mitarbeiter nicht gefunden." };

function neuZeigen() {
  for (const p of ["/team", "/uebersicht", "/import"]) revalidatePath(p);
}

export async function mitarbeiterAnlegen(_vorher: TeamErgebnis, f: FormData): Promise<TeamErgebnis> {
  const werte = {
    name: String(f.get("name") ?? "").trim(),
    email: String(f.get("email") ?? "").trim().toLowerCase(),
    rolle: f.get("rolle") === "admin" ? "admin" : "mitarbeiter",
    verteilung: f.get("verteilung") === "on",
  };
  const felder: Record<string, string> = {};
  if (!werte.name) felder.name = "Bitte einen Namen mit höchstens 80 Zeichen eintragen.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(werte.email)) felder.email = "Bitte eine gültige E-Mail-Adresse eintragen.";
  else if (speicher().personen.some((p) => p.email === werte.email)) felder.email = "Zu dieser E-Mail-Adresse gibt es schon ein Konto.";
  if (Object.keys(felder).length > 0) return { ok: false, meldung: "Bitte die markierten Felder prüfen.", felder, werte };
  speicher().personen.push({
    ...werte, id: `00000000-0000-4000-8000-${String(neueNummer()).padStart(12, "0")}`, kuerzel: werte.name.slice(0, 2).toUpperCase(), farbe: String(f.get("farbe") ?? "#34d399"),
    aktiv: true, passwort_aendern: true, darf_loeschen: false, darf_importieren: false, letzte: null, zeigt: "Selbst angelegt",
  });
  neuZeigen();
  return { ok: true, meldung: `${werte.name} ist angelegt.`, zugang: { email: werte.email, passwort: BEISPIEL_PASSWORT } };
}

export async function mitarbeiterSperren(id: string, sperren: boolean, leadsZurueck: boolean): Promise<TeamErgebnis> {
  const p = finde(id);
  if (!p) return FEHLT;
  p.aktiv = !sperren;
  const frei = sperren && leadsZurueck ? speicher().leads.filter((l) => l.bearbeiter === id && l.status === "Unberührt") : [];
  for (const l of frei) l.bearbeiter = null;
  neuZeigen();
  if (!sperren) return { ok: true, meldung: `${p.name} ist wieder freigeschaltet.` };
  return { ok: true, meldung: `${p.name} ist gesperrt.${leadsZurueck ? ` ${frei.length} ${frei.length === 1 ? "neuer Lead liegt" : "neue Leads liegen"} wieder im Topf.` : ""}` };
}

export async function passwortSetzen(id: string): Promise<TeamErgebnis> {
  const p = finde(id);
  if (!p) return FEHLT;
  p.passwort_aendern = true;
  neuZeigen();
  return { ok: true, meldung: `Neues Startpasswort für ${p.name}.`, zugang: { email: p.email, passwort: BEISPIEL_PASSWORT } };
}

export async function rechteSetzen(id: string, rechte: { loeschen?: boolean; importieren?: boolean }): Promise<TeamErgebnis> {
  const p = finde(id);
  if (!p) return FEHLT;
  p.darf_loeschen = rechte.loeschen ?? p.darf_loeschen;
  p.darf_importieren = rechte.importieren ?? p.darf_importieren;
  neuZeigen();
  return { ok: true, meldung: "Gespeichert." };
}

export async function mitarbeiterAendern(id: string, aenderung: { verteilung?: boolean; rolle?: "admin" | "mitarbeiter" }): Promise<TeamErgebnis> {
  const p = finde(id);
  if (!p) return FEHLT;
  p.verteilung = aenderung.verteilung ?? p.verteilung;
  p.rolle = aenderung.rolle ?? p.rolle;
  neuZeigen();
  return { ok: true, meldung: "Gespeichert." };
}
