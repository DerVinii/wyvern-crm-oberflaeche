"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { leadsLoeschen } from "@/daten/leads-aktionen";
import { LoeschDialog } from "../loesch-dialog";

/** Für Mitarbeiter mit dem Zusatzrecht „Leads löschen“ (die Datenbank prüft es noch einmal). */
export function LoeschenKnopf({ leadId, firma }: { leadId: number; firma: string }) {
  const router = useRouter();
  const [offen, setOffen] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, start] = useTransition();
  return (
    <div>
      <Button variante="gefahr" onClick={() => setOffen(true)}>
        <Trash2 size={16} /> Löschen
      </Button>
      {fehler && (
        <p role="alert" className="mt-2 text-sm text-fehler">
          {fehler}
        </p>
      )}
      <LoeschDialog
        offen={offen}
        was={`„${firma}“`}
        laeuft={laeuft}
        onSchliessen={() => setOffen(false)}
        onLoeschen={() => {
          setFehler(null);
          start(async () => {
            const r = await leadsLoeschen([leadId]);
            if (r.ok) router.push("/leads");
            else {
              setOffen(false);
              setFehler(r.meldung ?? "Das hat nicht geklappt.");
            }
          });
        }}
      />
    </div>
  );
}
