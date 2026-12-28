import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

/** Kennzahl-Kachel: Glasfläche, große Zahl, kleine Beschriftung, optional Fortschrittsbalken. */
export function Kachel({
  zahl,
  beschriftung,
  fortschritt,
  verzoegerung = 0,
  symbol,
}: {
  zahl: string | number;
  beschriftung: string;
  fortschritt?: number;
  verzoegerung?: number;
  symbol?: ReactNode;
}) {
  return (
    <div
      className="einblenden group rounded-kachel border border-rahmen bg-flaeche/70 p-4 backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-rahmen-stark"
      style={{ animationDelay: `${verzoegerung}ms` }}
    >
      <div className="flex items-start justify-between">
        <p className="font-display text-3xl font-medium tabular-nums">{zahl}</p>
        {symbol && <span className="text-akzent">{symbol}</span>}
      </div>
      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">{beschriftung}</p>
      {fortschritt !== undefined && (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-rahmen">
          <div
            className={cn("h-full rounded-full bg-akzent shadow-leuchten", fortschritt === 0 && "opacity-0")}
            style={{ width: `${Math.min(100, Math.max(0, fortschritt))}%` }}
          />
        </div>
      )}
    </div>
  );
}
