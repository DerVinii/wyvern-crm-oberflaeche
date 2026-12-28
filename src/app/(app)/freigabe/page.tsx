import { ExternalLink, GitBranch } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/app/link";
import { Initialen } from "@/components/ui/avatar";
import { Karte, LeerZustand } from "@/components/ui/karte";
import { ladeFreigabe } from "@/daten/seiten";
import { cn } from "@/lib/cn";
import { leadNummer } from "@/lib/leads";
import { ZeilenAktionen } from "./zeile-aktionen";

export const metadata: Metadata = { title: "Freigabe" };

const datumZeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", dateStyle: "medium", timeStyle: "short" });

export default async function Seite({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const roh = (await searchParams).bearbeiter;
  const gewuenscht = (Array.isArray(roh) ? roh[0] : roh) ?? "";
  const { liste: alle, profile, fehler } = await ladeFreigabe();
  const person = new Map(profile.map((x) => [x.id, x]));

  // Filter nach Mitarbeiter: nur wer gerade etwas zu prüfen hat, dazu der gewählte, auch wenn bei ihm schon alles erledigt ist.
  const anzahl = new Map<string, number>();
  for (const l of alle) anzahl.set(l.bearbeiter ?? "offen", (anzahl.get(l.bearbeiter ?? "offen") ?? 0) + 1);
  const gewaehlt = gewuenscht === "offen" || person.has(gewuenscht) ? gewuenscht : "";
  if (gewaehlt && !anzahl.has(gewaehlt)) anzahl.set(gewaehlt, 0);
  const nameVon = (id: string) => (id === "offen" ? "Ohne Bearbeiter" : (person.get(id)?.name ?? "Unbekannt"));
  const filter = [...anzahl].map(([id, n]) => ({ id, name: nameVon(id), n })).sort((a, b) => a.name.localeCompare(b.name, "de"));
  const zeilen = gewaehlt ? alle.filter((l) => (l.bearbeiter ?? "offen") === gewaehlt) : alle;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-nebentext">
        Seiten im Status „Freigegeben“, die auf deine Entscheidung warten. Die älteste steht oben. „Bestätigen“ hakt den Lead ab, „Ablehnen“ schickt ihn mit Begründung zurück.
      </p>

      {fehler && (
        <p role="alert" className="rounded-feld border border-fehler/50 bg-fehler/10 px-4 py-3 text-sm text-fehler">
          Die Liste konnte nicht geladen werden. Bitte lade die Seite neu.
        </p>
      )}

      {(filter.length > 1 || gewaehlt) && (
        <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0" aria-label="Nach Mitarbeiter filtern">
          {[{ id: "", name: "Alle", n: alle.length }, ...filter].map((f) => (
            <Link
              key={f.id || "alle"}
              href={f.id ? `/freigabe?bearbeiter=${f.id}` : "/freigabe"}
              aria-current={gewaehlt === f.id ? "page" : undefined}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition md:h-9",
                gewaehlt === f.id
                  ? "border-akzent bg-akzent font-semibold text-grund"
                  : "border-rahmen-stark text-nebentext hover:bg-flaeche-hover hover:text-inhalt",
              )}
            >
              {f.name} <span className="tabular-nums opacity-80">{f.n}</span>
            </Link>
          ))}
        </nav>
      )}

      {zeilen.length === 0 && !fehler ? (
        <Karte>
          <LeerZustand
            text={
              gewaehlt && alle.length > 0
                ? `Bei ${nameVon(gewaehlt)} ist gerade nichts zu prüfen.`
                : "Nichts zu prüfen. Sobald ein Mitarbeiter eine Seite auf „Freigegeben“ stellt, erscheint sie hier."
            }
          />
        </Karte>
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Freigegebene Seiten">
          {zeilen.map((l) => {
            const b = l.bearbeiter ? person.get(l.bearbeiter) : undefined;
            return (
              <li key={l.id}>
                <Karte className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between md:p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Link href={`/leads/${l.id}`} className="truncate text-base font-semibold hover:text-akzent">
                        {l.firma}
                      </Link>
                      <span className="font-mono text-[11px] tracking-[0.1em] text-nebentext">{leadNummer(l.id)}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-nebentext">
                      {[l.ort, `freigegeben seit ${datumZeit.format(new Date(l.seit))}`].filter(Boolean).join(" · ")}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      {b && (
                        <span className="inline-flex items-center gap-2">
                          <Initialen schluessel={b.id} farbe={b.farbe} />
                          {b.name}
                        </span>
                      )}
                      {l.website_url ? (
                        <a href={l.website_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-akzent hover:text-akzent-hell">
                          <ExternalLink size={14} /> Website ansehen
                        </a>
                      ) : (
                        <span className="text-nebentext">Noch kein Website-Link</span>
                      )}
                      {l.repo_url && (
                        <a href={l.repo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-akzent hover:text-akzent-hell">
                          <GitBranch size={14} /> Repo
                        </a>
                      )}
                    </div>
                    {l.notizen && <p className="mt-2 line-clamp-2 text-xs text-nebentext">{l.notizen}</p>}
                  </div>
                  <ZeilenAktionen id={l.id} firma={l.firma} />
                </Karte>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
