"use client";

import { Shuffle, Undo2 } from "lucide-react";
import { useState } from "react";
import { Initialen } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Karte } from "@/components/ui/karte";
import { VerteilenDialog, type Teilnehmer } from "./verteilen-dialog";

export type Stand = Teilnehmer & { leads: number; neu: number };

/** Verteilen und Neu verteilen: Stand je Mitarbeiter, zwei Knöpfe, beide öffnen den Dialog mit Vorschau. */
export function VerteilenKarte({ stand, nichtVerteilt, zugeteiltNeu }: { stand: Stand[]; nichtVerteilt: number; zugeteiltNeu: number }) {
  const [dialog, setDialog] = useState<null | "verteilen" | "mischen">(null);
  const teilnehmer: Teilnehmer[] = stand.map(({ id, name, kuerzel, farbe, verteilung }) => ({ id, name, kuerzel, farbe, verteilung }));
  return (
    <Karte className="p-5">
      <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
        <span className="text-akzent">02</span> / Verteilen
      </h2>
      <p className="text-sm">
        <span className="font-display text-2xl font-medium tabular-nums">{nichtVerteilt.toLocaleString("de-DE")}</span>{" "}
        <span className="text-nebentext">{nichtVerteilt === 1 ? "Lead ist" : "Leads sind"} noch nicht verteilt.</span>
      </p>
      {stand.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2 text-sm" aria-label="Stand je Mitarbeiter">
          {stand.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
              <span className="inline-flex min-w-0 max-w-full items-center gap-2">
                <Initialen schluessel={t.id} farbe={t.farbe} />
                <span className="truncate">{t.name}</span>
                {!t.verteilung && <span className="text-[11px] text-nebentext">(nicht in der Verteilung)</span>}
              </span>
              <span className="whitespace-nowrap tabular-nums text-nebentext">
                {t.leads} Leads, {t.neu} davon unberührt
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button onClick={() => setDialog("verteilen")} disabled={nichtVerteilt === 0}>
          <Shuffle size={16} /> Verteilen …
        </Button>
        <Button variante="neben" onClick={() => setDialog("mischen")} disabled={nichtVerteilt === 0 && zugeteiltNeu === 0}>
          <Undo2 size={16} /> Neu verteilen …
        </Button>
      </div>
      <p className="mt-3 text-xs text-nebentext">
        Neu verteilen nimmt die {zugeteiltNeu.toLocaleString("de-DE")} zugeteilten Leads im Status Unberührt zurück und mischt sie frisch. Angefangene Leads bleiben. Einzelne Leads gibst du in der Leadliste weiter (Haken setzen, „Weitergeben an …“).
      </p>
      {/* key: Dialog beim Wechsel der Betriebsart neu aufbauen, damit die Vorschau stimmt */}
      <VerteilenDialog key={dialog ?? "zu"} offen={dialog !== null} onSchliessen={() => setDialog(null)} teilnehmer={teilnehmer} mischen={dialog === "mischen"} />
    </Karte>
  );
}
