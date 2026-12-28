"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Eingabe, Feld } from "@/components/ui/feld";
import { PasswortEingabe } from "@/components/ui/passwort-eingabe";
import { anmelden } from "@/daten/anmelden";

export function AnmeldeFormular() {
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  async function absenden(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const passwort = String(f.get("passwort") ?? "");
    if (!email || !passwort) {
      setFehler("Bitte E-Mail und Passwort eintragen.");
      return;
    }
    setLaeuft(true);
    setFehler(null);
    try {
      const r = await anmelden(email, passwort);
      if (!r.ok) {
        setLaeuft(false);
        setFehler(r.meldung ?? "E-Mail oder Passwort stimmt nicht.");
        return;
      }
      // Ganze Seite neu laden, damit der Server die frische Sitzung liest und nichts aus dem Zwischenspeicher kommt.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- bewusst kein Router-Wechsel
      window.location.assign("/leads");
    } catch {
      setLaeuft(false);
      setFehler("Keine Verbindung. Bitte versuche es noch einmal.");
    }
  }

  return (
    <form onSubmit={absenden} className="flex flex-col gap-4" noValidate>
      <Feld etikett="E-Mail" fuer="email">
        <Eingabe id="email" name="email" type="email" autoComplete="username" required placeholder="name@firma.de" />
      </Feld>
      <Feld etikett="Passwort" fuer="passwort">
        <PasswortEingabe id="passwort" name="passwort" autoComplete="current-password" required />
      </Feld>
      {fehler && (
        <p role="alert" className="rounded-feld border border-fehler/40 bg-fehler/10 px-3 py-2 text-sm text-fehler">
          {fehler}
        </p>
      )}
      <Button type="submit" breit disabled={laeuft}>
        {laeuft ? "Einen Moment …" : "Anmelden"}
      </Button>
    </form>
  );
}
