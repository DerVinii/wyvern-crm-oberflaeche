"use client";

import { KeyRound, Trash2 } from "lucide-react";
import { useActionState, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Auswahl, Eingabe, Feld } from "@/components/ui/feld";
import { keyErzeugen, keyLoeschen } from "@/daten/api-keys-aktionen";
import type { KeyErgebnis } from "@/daten/typen";
import { KopierKnopf, VerbindenAnleitung } from "./verbinden";

const START: KeyErgebnis = { ok: false };

/** Zeigt den neuen Key genau einmal. Er wird nirgends gespeichert. */
function KeyKasten({ wert, fuer }: { wert: string; fuer: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-feld border border-warnung/40 bg-warnung/10 p-4">
      <p className="text-sm font-medium text-warnung">{fuer ? `API-Key für ${fuer}` : "Dein API-Key"}, wird nur jetzt angezeigt</p>
      <span className="select-all break-all rounded-feld bg-grund/60 px-3 py-2 font-mono text-sm" data-testid="neuer-key">
        {wert}
      </span>
      <KopierKnopf wert={wert} text="Key kopieren" />
      {fuer ? (
        <p className="text-xs text-nebentext">
          Gib den Key der Person persönlich weiter (nicht per Mail oder Chat-Gruppe). Sie trägt ihn auf ihrem Rechner als Umgebungsvariable{" "}
          <code className="font-mono">CRM_API_KEY</code> ein, so wie es in der Anleitung steht. Schließt du dieses Fenster, ist der Key weg. Dann einfach einen neuen erzeugen.
        </p>
      ) : (
        <p className="text-xs text-nebentext">
          Kopiere den Key jetzt und trag ihn auf deinem Rechner als Umgebungsvariable <code className="font-mono">CRM_API_KEY</code> ein, so wie es in der Anleitung
          steht. Gib ihn niemandem weiter und leg ihn nicht in ein Repo. Schließt du dieses Fenster, ist der Key weg. Dann einfach einen neuen erzeugen und den alten löschen.
        </p>
      )}
    </div>
  );
}

type Personen = { id: string; name: string }[];

/** Admin: mit Personen-Auswahl. Mitarbeiter: ohne Auswahl, der Key gehört immer ihm selbst. */
export function ErzeugenKnopf({ personen, gesperrt, darfListen = false }: { personen?: Personen; gesperrt?: string; darfListen?: boolean }) {
  const [offen, setOffen] = useState(false);
  const [lauf, setLauf] = useState(0);
  // Das Fenster bleibt offen, auch wenn die Seite nach dem Erzeugen auf "gesperrt" umschaltet (dritter Key):
  // sonst verschwände der neue Key, bevor er kopiert ist.
  return (
    <div className="flex max-w-xs flex-col items-end gap-1">
      <Button
        disabled={!!gesperrt}
        onClick={() => {
          setLauf((n) => n + 1);
          setOffen(true);
        }}
      >
        <KeyRound size={16} /> Key erzeugen
      </Button>
      {gesperrt && <p className="text-right text-xs text-nebentext">{gesperrt}</p>}
      {offen && <ErzeugenDialog key={lauf} personen={personen} darfListen={darfListen} onSchliessen={() => setOffen(false)} />}
    </div>
  );
}

function ErzeugenDialog({ personen, darfListen, onSchliessen }: { personen?: Personen; darfListen: boolean; onSchliessen: () => void }) {
  const [stand, aktion, laeuft] = useActionState(keyErzeugen, START);

  return (
    <Dialog offen onSchliessen={onSchliessen} titel={stand.ok ? "Key erzeugt" : personen ? "API-Key erzeugen" : "Eigenen API-Key erzeugen"}>
      {stand.ok && stand.key ? (
        <div className="flex flex-col gap-4">
          <KeyKasten wert={stand.key} fuer={stand.fuer ?? ""} />
          <div className="text-sm">
            <h3 className="mb-2 font-medium">Mit Claude verbinden</h3>
            <VerbindenAnleitung />
          </div>
          <div className="flex justify-end">
            <Button onClick={onSchliessen}>Fertig</Button>
          </div>
        </div>
      ) : (
        <form action={aktion} className="flex flex-col gap-4" noValidate>
          {personen && (
            <Feld etikett="Für wen" fuer="k-nutzer" fehler={stand.felder?.nutzer}>
              <Auswahl id="k-nutzer" name="nutzer" defaultValue={stand.werte?.nutzer ?? ""} required>
                <option value="" disabled>
                  Person wählen
                </option>
                {personen.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Auswahl>
            </Feld>
          )}
          <Feld etikett="Bezeichnung" fuer="k-name" fehler={stand.felder?.name} hinweis="Zum Wiedererkennen, zum Beispiel „Laptop“ oder „Claude Code“.">
            <Eingabe id="k-name" name="name" autoComplete="off" maxLength={80} defaultValue={stand.werte?.name ?? "Claude Code"} required />
          </Feld>
          {stand.meldung && !stand.ok && !stand.felder && (
            <p role="alert" className="text-sm text-fehler">
              {stand.meldung}
            </p>
          )}
          <p className="text-xs text-nebentext">
            {personen
              ? "Mit dem Key darf Claude Code genau das, was die Person auch im CRM darf: ihre eigenen Leads lesen, den Status ändern und Website- und Repo-Link eintragen."
              : "Der Key gehört dir. Claude Code darf damit genau das, was du im CRM darfst: deine Leads lesen, den Status ändern, Website- und Repo-Link eintragen" + (darfListen ? " und Firmenlisten einfügen." : ".")}
          </p>
          <div className="flex justify-end gap-2">
            <Button variante="still" onClick={onSchliessen}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={laeuft}>
              {laeuft ? "Erzeugt …" : "Erzeugen"}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

export function LoeschenKnopf({ id, name }: { id: number; name: string }) {
  const [offen, setOffen] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, start] = useTransition();
  const schliessen = () => {
    setOffen(false);
    setFehler(null);
  };

  return (
    <>
      <Button variante="gefahr" onClick={() => setOffen(true)} aria-label={`Key ${name} löschen`}>
        <Trash2 size={15} /> Löschen
      </Button>
      {offen && (
        <Dialog offen titel="Key löschen" onSchliessen={schliessen}>
          <div className="flex flex-col gap-4">
            <p className="break-words text-sm">
              Möchtest du den Key „{name}“ wirklich löschen? Er funktioniert dann sofort nicht mehr und verschwindet aus der Liste. Claude Code kann mit ihm nichts mehr
              ins CRM schreiben.
            </p>
            <p className="text-sm text-nebentext">Das lässt sich nicht rückgängig machen. Deine Leads bleiben unverändert.</p>
            {fehler && (
              <p role="alert" className="text-sm text-fehler">
                {fehler}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variante="still" onClick={schliessen}>
                Abbrechen
              </Button>
              <Button
                variante="gefahr"
                disabled={laeuft}
                onClick={() =>
                  start(async () => {
                    const r = await keyLoeschen(id);
                    if (!r.ok) {
                      setFehler(r.meldung ?? "Das hat nicht geklappt. Bitte versuche es noch einmal.");
                      return;
                    }
                    schliessen();
                  })
                }
              >
                <Trash2 size={15} /> {laeuft ? "Löscht …" : "Löschen"}
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
