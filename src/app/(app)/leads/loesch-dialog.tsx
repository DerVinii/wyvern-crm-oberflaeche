"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

/** Rückfrage vor dem Löschen, für die Leadliste und die Lead-Seite. */
export function LoeschDialog({
  offen,
  was,
  mehrere = false,
  laeuft,
  onSchliessen,
  onLoeschen,
}: {
  offen: boolean;
  /** Satzanfang, zum Beispiel „Die 3 markierten Firmen“. */
  was: string;
  mehrere?: boolean;
  laeuft: boolean;
  onSchliessen: () => void;
  onLoeschen: () => void;
}) {
  return (
    <Dialog offen={offen} onSchliessen={onSchliessen} titel={mehrere ? "Firmen löschen" : "Firma löschen"}>
      <div className="flex flex-col gap-4">
        <p className="text-sm">
          {was} {mehrere ? "verschwinden" : "verschwindet"} aus deinen Leads und {mehrere ? "liegen" : "liegt"} danach im Papierkorb. Dort kannst du {mehrere ? "sie" : "die Firma"} jederzeit zurückholen.
        </p>
        <div className="flex justify-end gap-2">
          <Button variante="still" onClick={onSchliessen}>
            Abbrechen
          </Button>
          <Button variante="gefahr" disabled={laeuft} onClick={onLoeschen}>
            <Trash2 size={16} /> {laeuft ? "Löscht …" : "Löschen"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
