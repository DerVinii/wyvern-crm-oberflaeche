"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Auswahl, Feld } from "@/components/ui/feld";
import { Dialog } from "@/components/ui/dialog";

export function BeispielDialog() {
  const [offen, setOffen] = useState(false);
  return (
    <>
      <div>
        <Button variante="neben" onClick={() => setOffen(true)}>
          Dialog öffnen
        </Button>
      </div>
      <Dialog offen={offen} onSchliessen={() => setOffen(false)} titel="Lead weitergeben">
        <div className="flex flex-col gap-4">
          <Feld etikett="Weitergeben an" fuer="d-an">
            <Auswahl id="d-an">
              <option>M1</option>
              <option>M2</option>
            </Auswahl>
          </Feld>
          <div className="flex justify-end gap-2">
            <Button variante="still" onClick={() => setOffen(false)}>
              Abbrechen
            </Button>
            <Button onClick={() => setOffen(false)}>Weitergeben</Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
