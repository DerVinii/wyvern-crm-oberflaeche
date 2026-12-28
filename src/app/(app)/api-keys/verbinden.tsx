"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CRM_ADRESSE, MCP_NAME } from "@/daten/angaben";

const MCP_ADRESSE = `${CRM_ADRESSE}/api/mcp`;
/** Platzhalter statt echtem Key: Der Befehl steht auf der Seite und darf nichts Geheimes enthalten. */
const BEFEHL = `claude mcp add --transport http --scope user ${MCP_NAME} ${MCP_ADRESSE} --header "Authorization: Bearer DEIN_KEY"`;

export function KopierKnopf({ wert, text }: { wert: string; text: string }) {
  const [kopiert, setKopiert] = useState(false);
  return (
    <Button
      variante="neben"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(wert);
          setKopiert(true);
        } catch {
          setKopiert(false);
        }
      }}
    >
      {kopiert ? <Check size={16} /> : <Copy size={16} />} {kopiert ? "Kopiert" : text}
    </Button>
  );
}

/** Anleitung "Mit Claude verbinden": Befehl zum Kopieren, der Key wird erst im Terminal eingesetzt. */
export function VerbindenAnleitung() {
  return (
    <div className="flex flex-col gap-3">
      <ol className="list-decimal space-y-1.5 pl-5 text-nebentext">
        <li>
          Den Befehl kopieren und ins Terminal einfügen (in VS Code: Menü „Terminal“, dann „Neues Terminal“).
        </li>
        <li>
          <code className="font-mono text-inhalt">DEIN_KEY</code> durch deinen API-Key ersetzen und Enter drücken.
        </li>
        <li>Claude Code neu starten und zum Beispiel fragen: „Zeig mir meine Leads im CRM.“</li>
      </ol>
      <code className="select-all break-words rounded-feld bg-grund/60 px-3 py-2 font-mono text-xs text-inhalt" data-testid="mcp-befehl">
        {BEFEHL}
      </code>
      <div>
        <KopierKnopf wert={BEFEHL} text="Befehl kopieren" />
      </div>
    </div>
  );
}

const LISTEN_SATZ = "Füge die Firmen aus dieser Liste ins WyvernAI-CRM ein. Prüfe sie zuerst und zeig mir das Ergebnis, bevor du sie einfügst.";

/** Anleitung für Personen mit dem Recht „Listen einfügen“. */
export function ListenAnleitung({ hatKey }: { hatKey: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <ol className="list-decimal space-y-1.5 pl-5 text-nebentext">
        {hatKey ? (
          <li>Du hast schon einen Key. Ist Claude damit verbunden, beende Claude Code einmal ganz und öffne es neu, dann kennt es die neue Funktion.</li>
        ) : (
          <li>Oben auf „Key erzeugen“ klicken und den Key gleich kopieren. Er ist dein persönlicher Zugang.</li>
        )}
        <li>
          {hatKey ? "Noch nicht verbunden? Dann einmal" : "Einmal"} verbinden, wie unten bei „Mit Claude verbinden“ beschrieben.
        </li>
        <li>Claude deine Liste geben (Excel, CSV oder Text) und diesen Satz dazu schreiben:</li>
      </ol>
      <p className="select-all rounded-feld bg-grund/60 px-3 py-2 text-inhalt" data-testid="listen-satz">
        {LISTEN_SATZ}
      </p>
      <div>
        <KopierKnopf wert={LISTEN_SATZ} text="Satz kopieren" />
      </div>
      <p className="text-xs text-nebentext">
        Claude sagt dir dann, welche Firmen neu sind, welche es schon gibt und welche Zeilen nicht passen. Es gelten dieselben Regeln wie im Menü „Liste einfügen“: Die neuen
        Firmen gehören dir, vorhandene bleiben unverändert.
      </p>
    </div>
  );
}

/** Zusatz für andere Programme, nur auf der Seite selbst. */
export function VerbindenAndere() {
  return (
    <p className="mt-3 text-xs text-nebentext">
      Andere MCP-Programme: Adresse <code className="break-all font-mono text-inhalt">{MCP_ADRESSE}</code>, Art „HTTP“, Kopfzeile{" "}
      <code className="font-mono text-inhalt">Authorization: Bearer DEIN_KEY</code>.
    </p>
  );
}
