"use server";

import type { Ergebnis } from "@/daten/typen";
import { heute, datumDe } from "@/lib/leads";
import { statusAendern } from "./leads-aktionen";
import { speicher } from "./beispiel/speicher";

export async function bestaetigen(id: number): Promise<Ergebnis> {
  const r = await statusAendern(id, "Bestätigt");
  return r.ok ? { ok: true, meldung: "Bestätigt. Der Lead ist für den Mitarbeiter abgehakt." } : r;
}

/** Die Begründung landet in den Notizen des Leads. */
export async function ablehnen(id: number, notiz: string): Promise<Ergebnis> {
  const text = notiz.trim();
  if (!text || text.length > 2000) return { ok: false, meldung: "Bitte eine Notiz mit 1 bis 2000 Zeichen schreiben." };
  const r = await statusAendern(id, "Abgelehnt");
  if (!r.ok) return r;
  const lead = speicher().leads.find((l) => l.id === id);
  if (lead) lead.notizen = [lead.notizen, `[${datumDe(heute())} · Abgelehnt] ${text}`].filter(Boolean).join("\n\n");
  return { ok: true, meldung: "Abgelehnt. Die Begründung steht in den Notizen des Leads." };
}
