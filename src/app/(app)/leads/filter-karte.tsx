"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Karte } from "@/components/ui/karte";
import { cn } from "@/lib/cn";

/** Filterleiste: am Desktop immer offen, am Handy hinter einem Knopf, damit die Karten schneller zu sehen sind. */
export function FilterKarte({ aktiv, children }: { aktiv: number; children: ReactNode }) {
  const [offen, setOffen] = useState(false);
  return (
    <Karte>
      <button
        type="button"
        onClick={() => setOffen((o) => !o)}
        aria-expanded={offen}
        aria-controls="filter-inhalt"
        className="flex h-12 w-full items-center justify-between px-4 text-sm md:hidden"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-akzent" />
          Suche und Filter
          {aktiv > 0 && <span className="rounded-full bg-akzent px-2 text-[11px] font-semibold text-grund">{aktiv}</span>}
        </span>
        <ChevronDown size={16} className={cn("text-nebentext transition", offen && "rotate-180")} />
      </button>
      <div id="filter-inhalt" className={cn("p-4 md:block", offen ? "block border-t border-rahmen md:border-t-0" : "hidden")}>
        {children}
      </div>
    </Karte>
  );
}
