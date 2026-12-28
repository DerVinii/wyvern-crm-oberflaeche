import Papa from "papaparse";
import { leadNummer } from "@/lib/leads";
import { speicher } from "@/daten/beispiel/speicher";

export const dynamic = "force-dynamic";

/** Beispiel für den Knopf „CSV-Export“ auf der Übersicht. Das echte CRM hat dafür eine eigene Fassung. */
export async function GET() {
  const { leads, personen } = speicher();
  const zeilen = leads.map((l) => ({
    Nummer: leadNummer(l.id),
    Firma: l.firma,
    Ort: l.ort ?? "",
    Bearbeiter: personen.find((p) => p.id === l.bearbeiter)?.name ?? "",
    Status: l.status,
  }));
  return new Response("﻿" + Papa.unparse(zeilen, { delimiter: ";" }), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="beispiel-leads.csv"' },
  });
}
