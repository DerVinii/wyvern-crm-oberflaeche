"use client";

import { Menu, Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppInstallieren } from "./app-installieren";

type Titel = Record<string, { titel: string; beschreibung: string }>;

/** Grundaufbau: Seitenleiste links (240 px), rechts Kopfzeile (56 px) und der Inhalt, der allein scrollt. */
export function Rahmen({ seitenleiste, titel, children }: { seitenleiste: ReactNode; titel: Titel; children: ReactNode }) {
  const [offen, setOffen] = useState(false);
  const pfad = usePathname();
  const suche = useRef<HTMLInputElement>(null);
  const seite = titel[pfad] ?? titel[pfad.replace(/\/\d+$/, "/[id]")] ?? { titel: "WyvernAI CRM", beschreibung: "" };
  const router = useRouter();

  useEffect(() => {
    const taste = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        suche.current?.focus();
      }
      if (e.key === "Escape") setOffen(false);
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, []);

  return (
    <div className="flex h-dvh overflow-hidden">
      {/* Feste Seitenleiste ab Tablet */}
      <aside className="hidden w-60 shrink-0 md:block">{seitenleiste}</aside>

      {/* Aufklapp-Menü am Handy */}
      {offen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menü">
          <button
            type="button"
            aria-label="Menü schließen"
            className="absolute inset-0 bg-grund/70 backdrop-blur-sm"
            onClick={() => setOffen(false)}
          />
          <aside
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-grund"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOffen(false);
            }}
          >
            {seitenleiste}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-rahmen bg-grund/60 px-4 backdrop-blur-xl md:px-6">
          <button
            type="button"
            className="grid size-10 place-items-center rounded-feld text-nebentext hover:bg-flaeche-hover hover:text-inhalt md:hidden"
            onClick={() => setOffen(true)}
            aria-label="Menü öffnen"
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0 flex-1 leading-tight">
            <h1 className="truncate text-sm font-semibold">{seite.titel}</h1>
            {seite.beschreibung && <p className="truncate text-[11px] text-nebentext">{seite.beschreibung}</p>}
          </div>
          <form
            role="search"
            className="relative hidden w-72 sm:block"
            onSubmit={(e) => {
              e.preventDefault();
              const wort = suche.current?.value.trim() ?? "";
              router.push(wort ? `/leads?suche=${encodeURIComponent(wort)}` : "/leads");
            }}
          >
            <Search size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-nebentext" />
            <input
              ref={suche}
              type="search"
              name="suche"
              maxLength={80}
              aria-label="Suche nach Firma, Ort oder Ansprechpartner"
              placeholder="Firma, Ort, Person"
              className="h-9 w-full rounded-full border border-rahmen-stark bg-flaeche/70 pl-9 pr-14 text-sm backdrop-blur placeholder:text-nebentext/70 focus:border-akzent focus:outline-none focus:ring-2 focus:ring-akzent/40"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-rahmen-stark px-1.5 font-mono text-[10px] text-nebentext">
              ⌘K
            </kbd>
          </form>
          <AppInstallieren className="h-10 px-3 text-sm" />
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[96rem] p-4 md:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
