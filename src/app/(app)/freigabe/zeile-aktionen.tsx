"use client";

import { BadgeCheck, XCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Feld, Textbereich } from "@/components/ui/feld";
import { cn } from "@/lib/cn";
import { ablehnen, bestaetigen } from "@/daten/freigabe-aktionen";
import type { Ergebnis } from "@/daten/typen";

export function ZeilenAktionen({ id, firma }: { id: number; firma: string }) {
  const [dialog, setDialog] = useState(false);
  const [notiz, setNotiz] = useState("");
  const [meldung, setMeldung] = useState<Ergebnis | null>(null);
  const [laeuft, start] = useTransition();

  function ausfuehren(f: () => Promise<Ergebnis>) {
    setMeldung(null);
    start(async () => {
      const r = await f();
      setMeldung(r);
      if (r.ok) {
        setDialog(false);
        setNotiz("");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex gap-2">
        <Button disabled={laeuft} onClick={() => ausfuehren(() => bestaetigen(id))} aria-label={`${firma} bestätigen`}>
          <BadgeCheck size={16} /> Bestätigen
        </Button>
        <Button variante="neben" disabled={laeuft} onClick={() => setDialog(true)} aria-label={`${firma} ablehnen`}>
          <XCircle size={16} /> Ablehnen
        </Button>
      </div>
      {meldung && !dialog && (
        <p role={meldung.ok ? "status" : "alert"} className={cn("text-xs", meldung.ok ? "text-gut" : "text-fehler")}>
          {meldung.meldung}
        </p>
      )}

      <Dialog offen={dialog} onSchliessen={() => setDialog(false)} titel="Seite ablehnen">
        <div className="flex flex-col gap-4">
          <p className="text-sm">
            „{firma}“ bekommt den Status <strong>Abgelehnt</strong>. Deine Begründung steht danach in den Notizen, der Mitarbeiter sieht sie dort und kann nach der Nacharbeit wieder auf „Freigegeben“ stellen.
          </p>
          <Feld etikett="Begründung für den Mitarbeiter" fuer="zn-notiz" hinweis="Was soll noch geändert werden?">
            <Textbereich id="zn-notiz" value={notiz} onChange={(e) => setNotiz(e.target.value)} maxLength={2000} rows={4} />
          </Feld>
          {meldung && !meldung.ok && (
            <p role="alert" className="text-sm text-fehler">
              {meldung.meldung}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variante="still" onClick={() => setDialog(false)}>
              Abbrechen
            </Button>
            <Button disabled={laeuft || notiz.trim() === ""} onClick={() => ausfuehren(() => ablehnen(id, notiz))}>
              Ablehnen
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
