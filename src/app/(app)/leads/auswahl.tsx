"use client";

import { Trash2, UserRoundCog, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Auswahl, Feld } from "@/components/ui/feld";
import { leadsLoeschen, leadsWeitergeben } from "@/daten/leads-aktionen";
import { LoeschDialog } from "./loesch-dialog";

// Kleiner gemeinsamer Speicher für die Markierung (Haken in der Tabelle und Leiste darüber).
let markiert: ReadonlySet<number> = new Set();
const hoerer = new Set<() => void>();
const setze = (neu: Set<number>) => {
  markiert = neu;
  hoerer.forEach((h) => h());
};
const abonnieren = (h: () => void) => {
  hoerer.add(h);
  return () => {
    hoerer.delete(h);
  };
};
const aktuell = () => markiert;
const leer: ReadonlySet<number> = new Set();
const serverStand = () => leer;

export function useMarkiert() {
  return useSyncExternalStore(abonnieren, aktuell, serverStand);
}

/** Haken je Zeile (Admin, oder Mitarbeiter mit dem Zusatzrecht „Leads löschen“). */
export function WahlKasten({ id, firma }: { id: number; firma: string }) {
  const m = useMarkiert();
  return (
    <input
      type="checkbox"
      aria-label={`${firma} markieren`}
      checked={m.has(id)}
      onChange={() => {
        const neu = new Set(m);
        if (neu.has(id)) neu.delete(id);
        else neu.add(id);
        setze(neu);
      }}
      className="size-4 accent-[#2fc7ff]"
    />
  );
}

/** Haken in der Kopfzeile: alle Leads dieser Seite markieren. */
export function AlleKasten({ ids }: { ids: number[] }) {
  const m = useMarkiert();
  const alle = ids.length > 0 && ids.every((i) => m.has(i));
  return (
    <input
      type="checkbox"
      aria-label="Alle Leads dieser Seite markieren"
      checked={alle}
      onChange={() => {
        const neu = new Set(m);
        if (alle) ids.forEach((i) => neu.delete(i));
        else ids.forEach((i) => neu.add(i));
        setze(neu);
      }}
      className="size-4 accent-[#2fc7ff]"
    />
  );
}

type Person = { id: string; name: string };
const TOPF = "__topf__";

/**
 * Sammel-Leiste: erscheint, sobald Leads markiert sind. Nur für den Admin;
 * die Datenbank prüft die Rolle bei jeder Weitergabe noch einmal.
 */
export function AuswahlLeiste({ personen }: { personen: Person[] }) {
  const m = useMarkiert();
  const [offen, setOffen] = useState(false);
  const [an, setAn] = useState("");
  const [meldung, setMeldung] = useState<{ ok: boolean; text: string } | null>(null);
  const [laeuft, start] = useTransition();

  // Beim Verlassen der Liste oder Wechsel der Seite fällt die Markierung weg (keine unsichtbaren Treffer).
  useEffect(() => () => setze(new Set()), []);

  if (m.size === 0 && !meldung) return null;

  function weitergeben() {
    setMeldung(null);
    start(async () => {
      const r = await leadsWeitergeben([...m], an === TOPF ? null : an);
      setMeldung({ ok: r.ok, text: r.meldung ?? (r.ok ? "Erledigt." : "Das hat nicht geklappt.") });
      if (r.ok) {
        setOffen(false);
        setAn("");
        setze(new Set());
      }
    });
  }

  return (
    <div
      role="region"
      aria-label="Sammel-Aktionen"
      className="sticky top-2 z-20 flex flex-wrap items-center gap-3 rounded-karte border border-akzent/50 bg-akzent-dunkel px-4 py-2.5 shadow-leuchten-weich"
    >
      {m.size > 0 ? (
        <>
          <p className="text-sm font-medium" aria-live="polite">
            {m.size} {m.size === 1 ? "Lead" : "Leads"} markiert
          </p>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button onClick={() => setOffen(true)}>
              <UserRoundCog size={16} /> Weitergeben an …
            </Button>
            <Button variante="still" onClick={() => setze(new Set())}>
              <X size={16} /> Aufheben
            </Button>
          </div>
        </>
      ) : null}
      {meldung && (
        <p role={meldung.ok ? "status" : "alert"} className={meldung.ok ? "text-sm text-gut" : "text-sm text-fehler"}>
          {meldung.text}
        </p>
      )}

      <Dialog offen={offen} onSchliessen={() => setOffen(false)} titel="Leads weitergeben">
        <div className="flex flex-col gap-4">
          <Feld etikett="Neuer Bearbeiter" fuer="sammel-an">
            <Auswahl id="sammel-an" value={an} onChange={(e) => setAn(e.target.value)}>
              <option value="">Bitte wählen</option>
              {personen.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
              <option value={TOPF}>Zurück in den Topf (nicht verteilt)</option>
            </Auswahl>
          </Feld>
          <p className="text-xs text-nebentext">
            {m.size} {m.size === 1 ? "Lead wird" : "Leads werden"} weitergegeben, in jedem Status. Das steht im Verlauf. Der bisherige Bearbeiter sieht sie danach nicht mehr.
          </p>
          <div className="flex justify-end gap-2">
            <Button variante="still" onClick={() => setOffen(false)}>
              Abbrechen
            </Button>
            <Button disabled={!an || laeuft} onClick={weitergeben}>
              Weitergeben
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

/** Leiste für Mitarbeiter mit dem Zusatzrecht „Leads löschen“. Gelöschtes liegt im Papierkorb und lässt sich zurückholen. */
export function LoeschLeiste({ ids }: { ids: string }) {
  const m = useMarkiert();
  const [offen, setOffen] = useState(false);
  const [meldung, setMeldung] = useState<{ ok: boolean; text: string } | null>(null);
  const [laeuft, start] = useTransition();
  // Zeigt die Liste andere Leads (Seite, Filter), fällt die Markierung weg. Die Erfolgsmeldung bleibt dabei stehen.
  useEffect(() => () => setze(new Set()), [ids]);

  if (m.size === 0 && !meldung) return null;

  function loeschen() {
    setMeldung(null);
    start(async () => {
      const r = await leadsLoeschen([...m]);
      setMeldung({ ok: r.ok, text: r.meldung ?? "Das hat nicht geklappt." });
      setOffen(false);
      if (r.ok) setze(new Set());
    });
  }

  return (
    <div
      role="region"
      aria-label="Sammel-Aktionen"
      className="sticky top-2 z-20 flex flex-wrap items-center gap-3 rounded-karte border border-akzent/50 bg-akzent-dunkel px-4 py-2.5 shadow-leuchten-weich"
    >
      {meldung && (
        <p role={meldung.ok ? "status" : "alert"} className={meldung.ok ? "text-sm text-gut" : "text-sm text-fehler"}>
          {meldung.text}
        </p>
      )}
      {m.size > 0 && (
        <>
          <p className="text-sm font-medium" aria-live="polite">
            {m.size} {m.size === 1 ? "Firma" : "Firmen"} markiert
          </p>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button variante="gefahr" onClick={() => setOffen(true)}>
              <Trash2 size={16} /> Löschen
            </Button>
            <Button variante="still" onClick={() => setze(new Set())}>
              <X size={16} /> Aufheben
            </Button>
          </div>
        </>
      )}
      <LoeschDialog offen={offen} was={m.size === 1 ? "Die markierte Firma" : `Die ${m.size} markierten Firmen`} mehrere={m.size !== 1} laeuft={laeuft} onSchliessen={() => setOffen(false)} onLoeschen={loeschen} />
    </div>
  );
}
