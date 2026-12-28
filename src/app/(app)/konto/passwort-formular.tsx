"use client";

import { startTransition, useActionState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Feld } from "@/components/ui/feld";
import { PasswortEingabe } from "@/components/ui/passwort-eingabe";
import { cn } from "@/lib/cn";
import { passwortAendern } from "@/daten/konto-aktionen";
import type { PasswortZustand } from "@/daten/typen";

export function PasswortFormular() {
  const [zustand, aktion, laeuft] = useActionState<PasswortZustand, FormData>(passwortAendern, { ok: false });
  const form = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={form}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const daten = new FormData(e.currentTarget);
        startTransition(async () => {
          await aktion(daten);
        });
      }}
    >
      <Feld etikett="Aktuelles Passwort" fuer="p-alt">
        <PasswortEingabe id="p-alt" name="alt" autoComplete="current-password" required />
      </Feld>
      <Feld etikett="Neues Passwort" fuer="p-neu" hinweis="Beliebig, mindestens 6 Zeichen.">
        <PasswortEingabe id="p-neu" name="neu" autoComplete="new-password" required />
      </Feld>
      <Feld etikett="Neues Passwort wiederholen" fuer="p-wiederholt">
        <PasswortEingabe id="p-wiederholt" name="wiederholt" autoComplete="new-password" required />
      </Feld>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={laeuft}>
          {laeuft ? "Speichert …" : "Passwort ändern"}
        </Button>
        {zustand.meldung && (
          <p role={zustand.ok ? "status" : "alert"} className={cn("text-sm", zustand.ok ? "text-gut" : "text-fehler")}>
            {zustand.meldung}
          </p>
        )}
      </div>
    </form>
  );
}
