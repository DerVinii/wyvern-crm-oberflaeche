"use client";

import { ArchiveRestore } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { leadsWiederherstellen } from "@/daten/leads-aktionen";

export function ZurueckholenKnopf({ id, firma }: { id: number; firma: string }) {
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, start] = useTransition();
  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variante="neben"
        disabled={laeuft}
        aria-label={`${firma} zurückholen`}
        onClick={() =>
          start(async () => {
            const r = await leadsWiederherstellen([id]);
            setFehler(r.ok ? null : (r.meldung ?? "Das hat nicht geklappt."));
          })
        }
      >
        <ArchiveRestore size={16} /> {laeuft ? "Holt zurück …" : "Zurückholen"}
      </Button>
      {fehler && (
        <p role="alert" className="text-xs text-fehler">
          {fehler}
        </p>
      )}
    </div>
  );
}
