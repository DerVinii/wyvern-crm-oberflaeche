"use client";

import { CheckCircle2, Shuffle } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { Initialen } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { verteilVorschau, verteilen } from "@/daten/import-aktionen";
import type { VerteilErgebnis, VerteilPerson } from "@/daten/typen";

export type Teilnehmer = { id: string; name: string; kuerzel: string; farbe: string; verteilung: boolean };

/**
 * Verteilen-Dialog: Haken je Mitarbeiter und eine Vorschau "M1 bekommt 34, M2 bekommt 33 ...".
 * Erst nach "Verteilen" wird zugeteilt. Die Vorschau kommt aus derselben Rechnung wie das Verteilen.
 * mischen = "Neu verteilen": zugeteilte Leads im Status "Unberührt" gehen zurück in den Topf und werden mitgemischt.
 */
export function VerteilenDialog({
  offen,
  onSchliessen,
  teilnehmer,
  mischen,
  onFertig,
}: {
  offen: boolean;
  onSchliessen: () => void;
  teilnehmer: Teilnehmer[];
  mischen: boolean;
  onFertig?: (r: VerteilErgebnis) => void;
}) {
  const [gewaehlt, setGewaehlt] = useState<string[]>(() => teilnehmer.filter((t) => t.verteilung).map((t) => t.id));
  const [vorschau, setVorschau] = useState<{ offen: number; personen: VerteilPerson[] } | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [ergebnis, setErgebnis] = useState<VerteilErgebnis | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [laeuft, start] = useTransition();
  const lauf = useRef(0);

  // Vorschau neu rechnen, wenn der Dialog aufgeht oder sich die Auswahl ändert.
  useEffect(() => {
    if (!offen) return;
    const nr = ++lauf.current;
    // Aufräumen der Anzeige beim Öffnen und bei jeder Änderung der Auswahl (neuer Rechenlauf beginnt).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLaedt(true);
    setFehler(null);
    verteilVorschau(gewaehlt, mischen).then((r) => {
      if (nr !== lauf.current) return;
      setLaedt(false);
      if (r.ok) setVorschau({ offen: r.offen ?? 0, personen: r.personen ?? [] });
      else setFehler(r.meldung ?? "Die Vorschau hat nicht geklappt.");
    });
  }, [offen, gewaehlt, mischen]);

  // Beim erneuten Öffnen wieder frisch beginnen.
  useEffect(() => {
    if (offen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setErgebnis(null);
    }
  }, [offen]);

  const umschalten = (id: string) => setGewaehlt((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]));
  const anzahl = vorschau?.offen ?? 0;
  const proPerson = new Map((vorschau?.personen ?? []).map((p) => [p.id, p]));

  function ausfuehren() {
    setFehler(null);
    start(async () => {
      const r = await verteilen(gewaehlt, mischen);
      if (!r.ok) {
        setFehler(r.meldung ?? "Das Verteilen hat nicht geklappt.");
        return;
      }
      setErgebnis(r);
      onFertig?.(r);
    });
  }

  const titel = mischen ? "Neu verteilen" : "Verteilen";

  return (
    <Dialog offen={offen} onSchliessen={onSchliessen} titel={titel}>
      {ergebnis ? (
        <div className="flex flex-col gap-4">
          <p role="status" className="flex items-start gap-2 text-sm text-gut">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>
              {ergebnis.verteilt} {ergebnis.verteilt === 1 ? "Lead" : "Leads"} verteilt
              {ergebnis.zurueck ? ` (davon ${ergebnis.zurueck} neu gemischt)` : ""}.
            </span>
          </p>
          <ul className="flex flex-col gap-1.5 text-sm">
            {teilnehmer
              .filter((t) => ergebnis.stand && t.kuerzel in ergebnis.stand)
              .map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2">
                    <Initialen schluessel={t.id} farbe={t.farbe} />
                    {t.name}
                  </span>
                  <span className="tabular-nums text-nebentext">{ergebnis.stand?.[t.kuerzel]} Leads insgesamt</span>
                </li>
              ))}
          </ul>
          <div className="flex justify-end">
            <Button onClick={onSchliessen}>Fertig</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-nebentext">
            {mischen
              ? "Leads im Status Unberührt, die schon zugeteilt sind, gehen zurück in den Topf und werden zusammen mit den nicht verteilten neu gemischt. Leads, an denen schon gearbeitet wird, bleiben, wo sie sind."
              : "Die nicht verteilten Leads werden zufällig gemischt. Wer bisher am wenigsten hat, bekommt zuerst, so gleicht sich der Stand aus."}
          </p>

          {teilnehmer.length === 0 ? (
            <p className="text-sm text-fehler">Es gibt noch keinen aktiven Mitarbeiter. Lege zuerst Mitarbeiter an (Seite Team).</p>
          ) : (
            <ul className="flex flex-col gap-1" aria-label="Wer macht mit">
              {teilnehmer.map((t) => {
                const p = proPerson.get(t.id);
                const an = gewaehlt.includes(t.id);
                return (
                  <li key={t.id}>
                    <label
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center gap-3 rounded-feld border px-3 py-2 transition",
                        an ? "border-akzent/60 bg-akzent-dunkel" : "border-rahmen hover:bg-flaeche-hover",
                      )}
                    >
                      <input type="checkbox" checked={an} onChange={() => umschalten(t.id)} className="size-4 accent-[#2fc7ff]" />
                      <Initialen schluessel={t.id} farbe={t.farbe} />
                      <span className="min-w-0 flex-1 truncate text-sm">{t.name}</span>
                      {an && p ? (
                        <span className="whitespace-nowrap text-right text-xs tabular-nums">
                          <span className="text-nebentext">{p.bisher} + </span>
                          <span className="font-semibold text-akzent">{p.neu}</span>
                          <span className="text-nebentext"> = {p.danach}</span>
                        </span>
                      ) : (
                        <span className="text-xs text-nebentext">macht nicht mit</span>
                      )}
                    </label>
                  </li>
                );
              })}
            </ul>
          )}

          <p aria-live="polite" className="min-h-5 text-sm">
            {laedt && !vorschau ? (
              <span className="text-nebentext">Vorschau wird gerechnet …</span>
            ) : gewaehlt.length === 0 ? (
              <span className="text-nebentext">Wähle mindestens eine Person.</span>
            ) : anzahl === 0 ? (
              <span className="text-nebentext">{mischen ? "Es gibt nichts neu zu verteilen." : "Es gibt keine nicht verteilten Leads."}</span>
            ) : (
              <span>
                {(vorschau?.personen ?? [])
                  .filter((p) => p.neu > 0)
                  .map((p) => `${p.name} bekommt ${p.neu}`)
                  .join(", ")}
                . Zusammen {anzahl}.
              </span>
            )}
          </p>

          {fehler && (
            <p role="alert" className="text-sm text-fehler">
              {fehler}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variante="still" onClick={onSchliessen}>
              Abbrechen
            </Button>
            <Button onClick={ausfuehren} disabled={laeuft || laedt || gewaehlt.length === 0 || anzahl === 0}>
              <Shuffle size={16} /> {titel}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
