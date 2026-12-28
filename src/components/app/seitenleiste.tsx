import { LogOut } from "lucide-react";
import { Suspense } from "react";
import { abmelden } from "@/daten/anmeldung-aktionen";
import { Initialen } from "@/components/ui/avatar";
import type { Benutzer } from "@/daten/typen";
import { Logo } from "./logo";
import { menuFuer } from "./menue";
import { NavLink } from "./nav-link";

export function Seitenleiste({ benutzer, freigabeAnzahl = 0 }: { benutzer: Benutzer; freigabeAnzahl?: number }) {
  const gruppen = menuFuer(benutzer, { freigabe: freigabeAnzahl });
  return (
    <div className="flex h-full flex-col border-r border-rahmen bg-flaeche/60 backdrop-blur-xl">
      <div className="flex h-14 items-center border-b border-rahmen px-4">
        <Logo />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Hauptmenü">
        <Suspense>
          {gruppen.map((g) => (
            <div key={g.titel} className="mb-5">
              <p className="mb-1.5 px-3 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">{g.titel}</p>
              <div className="flex flex-col gap-0.5">
                {g.punkte.map((p) => (
                  <NavLink key={p.href} href={p.href} titel={p.titel} symbol={<p.symbol size={16} />} marke={p.marke} />
                ))}
              </div>
            </div>
          ))}
        </Suspense>
      </nav>
      <div className="border-t border-rahmen p-3">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <Initialen schluessel={benutzer.email || benutzer.id} farbe={benutzer.farbe} gross />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-medium">{benutzer.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">
              {benutzer.rolle === "admin" ? "Admin" : "Mitarbeiter"}
            </p>
          </div>
        </div>
        <form action={abmelden}>
          <button
            type="submit"
            className="mt-1 flex h-10 w-full items-center gap-3 rounded-feld px-3 text-sm text-nebentext transition hover:bg-flaeche-hover hover:text-inhalt md:h-9"
          >
            <LogOut size={16} />
            Abmelden
          </button>
        </form>
      </div>
    </div>
  );
}
