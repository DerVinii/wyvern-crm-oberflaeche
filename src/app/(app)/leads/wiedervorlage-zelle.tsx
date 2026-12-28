"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { wiedervorlageSetzen } from "@/daten/leads-aktionen";

/**
 * Spalte „Wiedervorlage am“ (nur Admin). Zeigt das Datum nur bei Status Wiedervorlage und lässt es dort ändern.
 * Beim Ändern trägt die Datenbank selbst einen Eintrag „Wiedervorlage am …“ in die Admin-Notizen ein.
 */
export function WiedervorlageZelle({ leadId, firma, status, datum }: { leadId: number; firma: string; status: string; datum: string | null }) {
  const [wert, setWert] = useState(datum ?? "");
  const [gesehen, setGesehen] = useState(datum ?? "");
  const [meldung, setMeldung] = useState<{ ok: boolean; text: string } | null>(null);
  const [laeuft, start] = useTransition();

  // Wenn der Server nach dem Neuladen ein anderes Datum liefert, übernehmen.
  if (gesehen !== (datum ?? "")) {
    setGesehen(datum ?? "");
    setWert(datum ?? "");
  }

  if (status !== "Wiedervorlage") return <span className="text-nebentext/50" aria-label="Keine Wiedervorlage">–</span>;

  return (
    <div className="min-w-0">
      <input
        type="date"
        aria-label={`Wiedervorlage am für ${firma}`}
        value={wert}
        disabled={laeuft}
        onChange={(e) => {
          const neu = e.target.value;
          const vorher = wert;
          setWert(neu);
          setMeldung(null);
          if (!neu) return;
          start(async () => {
            const r = await wiedervorlageSetzen(leadId, neu);
            if (!r.ok) {
              setWert(vorher);
              setMeldung({ ok: false, text: r.meldung ?? "Das hat nicht geklappt." });
            }
          });
        }}
        className={cn(
          "h-8 w-36 rounded-feld border border-rahmen-stark bg-transparent px-2 text-xs text-inhalt outline-none transition",
          "focus-visible:border-akzent focus-visible:ring-2 focus-visible:ring-akzent/40 disabled:opacity-60 [color-scheme:dark]",
        )}
      />
      {meldung && (
        <p role="alert" className="mt-1 max-w-40 text-xs text-fehler">
          {meldung.text}
        </p>
      )}
    </div>
  );
}
