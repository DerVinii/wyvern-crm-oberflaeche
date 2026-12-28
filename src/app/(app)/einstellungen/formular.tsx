"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Eingabe, Feld } from "@/components/ui/feld";
import { cn } from "@/lib/cn";
import { einstellungenSpeichern } from "@/daten/einstellungen-aktionen";
import type { EinstellungenErgebnis } from "@/daten/typen";

const START: EinstellungenErgebnis = { ok: false };

export function EinstellungenFormular({ organisation }: { organisation: string }) {
  const [stand, aktion, laeuft] = useActionState(einstellungenSpeichern, START);
  return (
    <form action={aktion} className="flex flex-col gap-5" noValidate>
      <Feld
        etikett="GitHub-Organisation"
        fuer="e-org"
        hinweis="Sobald hier ein Name steht, akzeptiert die Datenbank nur Repo-Links dieser Organisation. Leer = jede Organisation."
        fehler={stand.felder?.github_organisation}
      >
        <Eingabe id="e-org" name="github_organisation" defaultValue={stand.werte?.org ?? organisation} autoComplete="off" maxLength={39} placeholder="z. B. mein-team" />
      </Feld>
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={laeuft}>
          {laeuft ? "Speichert …" : "Speichern"}
        </Button>
        {stand.meldung && (
          <p role={stand.ok ? "status" : "alert"} className={cn("text-sm", stand.ok ? "text-gut" : "text-fehler")}>
            {stand.meldung}
          </p>
        )}
      </div>
    </form>
  );
}
