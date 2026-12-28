"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { statusSperre } from "@/lib/leads";
import { ADMIN_STATUS, ALLE_STATUS, STATUS, type AlleStatusName, type Ton } from "@/lib/status";
import { statusAendern } from "@/daten/leads-aktionen";

const TON: Record<Ton, string> = {
  neutral: "bg-nebentext/12 text-nebentext",
  cyan: "bg-akzent/12 text-akzent",
  gelb: "bg-warnung/12 text-warnung",
  gruen: "bg-gut/12 text-gut",
  rot: "bg-fehler/12 text-fehler",
};

/**
 * Status direkt in der Zeile ändern. Sieht aus wie die Status-Plakette, ist aber ein Auswahlfeld.
 * Gesperrte Stufen (Abgelehnt, Bestätigt und die acht Vertriebs-Status nur für den Admin, Freigegeben nur mit Links) sind ausgegraut und nennen den Grund.
 */
export function StatusAuswahl({
  leadId,
  status,
  admin,
  links,
}: {
  leadId: number;
  status: AlleStatusName;
  admin: boolean;
  links: boolean;
}) {
  const [wert, setWert] = useState<AlleStatusName>(status);
  const [meldung, setMeldung] = useState<{ ok: boolean; text: string } | null>(null);
  const [laeuft, start] = useTransition();
  const s = ALLE_STATUS.find((x) => x.name === wert);
  const kraeftig = s && "kraeftig" in s ? s.kraeftig : false;

  // Wenn der Server einen neuen Status liefert (nach dem Neuladen), übernehmen.
  const [gesehen, setGesehen] = useState(status);
  if (gesehen !== status) {
    setGesehen(status);
    setWert(status);
  }

  return (
    <div className="min-w-0">
      <select
        aria-label="Status ändern"
        value={wert}
        disabled={laeuft || (!admin && wert === "Bestätigt")}
        onChange={(e) => {
          const neu = e.target.value as AlleStatusName;
          const vorher = wert;
          setWert(neu);
          setMeldung(null);
          start(async () => {
            const r = await statusAendern(leadId, neu);
            if (!r.ok) {
              setWert(vorher);
              setMeldung({ ok: false, text: r.meldung ?? "Das hat nicht geklappt." });
            } else if (r.meldung) {
              setMeldung({ ok: true, text: r.meldung });
            }
          });
        }}
        className={cn(
          "h-8 w-44 max-w-full cursor-pointer appearance-none rounded-full border border-transparent py-0 pl-3 pr-3 text-[11px] font-medium outline-none transition",
          "focus-visible:border-akzent focus-visible:ring-2 focus-visible:ring-akzent/40 disabled:opacity-60 md:h-7",
          kraeftig ? "bg-gut font-semibold text-grund" : TON[s?.ton ?? "neutral"],
        )}
      >
        {(admin ? [STATUS, ADMIN_STATUS] : [STATUS]).map((gruppe, i) => {
          const optionen = gruppe.map((x) => {
            const sperre = x.name === wert ? "" : statusSperre(wert, x.name, { admin, links });
            return (
              <option key={x.name} value={x.name} disabled={!!sperre} className="bg-flaeche text-inhalt">
                {sperre ? `${x.name} (${sperre})` : x.name}
              </option>
            );
          });
          // Die acht weiteren Status gibt es nur für den Admin: eigene Gruppe in der Auswahl.
          return i === 0 ? optionen : (
            <optgroup key="vertrieb" label="Vertrieb (nur Admin)" className="bg-flaeche text-nebentext">
              {optionen}
            </optgroup>
          );
        })}
      </select>
      {meldung && (
        <p role={meldung.ok ? "status" : "alert"} className={cn("mt-1 max-w-56 text-xs", meldung.ok ? "text-nebentext" : "text-fehler")}>
          {meldung.text}
        </p>
      )}
    </div>
  );
}
