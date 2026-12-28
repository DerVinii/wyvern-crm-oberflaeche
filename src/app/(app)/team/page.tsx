import type { Metadata } from "next";
import { Initialen } from "@/components/ui/avatar";
import { Karte, LeerZustand } from "@/components/ui/karte";
import { Plakette } from "@/components/ui/plakette";
import { Kopf, Tabelle, Zelle } from "@/components/ui/tabelle";
import { ladeTeam } from "@/daten/seiten";
import { AnlegenKnopf, RechteHaken, VerteilungsHaken, ZeilenAktionen } from "./team-client";

export const metadata: Metadata = { title: "Team" };

const datumZeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", dateStyle: "medium", timeStyle: "short" });

function RollePlakette({ rolle }: { rolle: string }) {
  return <Plakette ton={rolle === "admin" ? "cyan" : "neutral"}>{rolle === "admin" ? "Admin" : "Mitarbeiter"}</Plakette>;
}

function ZugangPlakette({ aktiv, startpasswort }: { aktiv: boolean; startpasswort: boolean }) {
  if (!aktiv) return <Plakette ton="rot">Gesperrt</Plakette>;
  if (startpasswort) return <Plakette ton="gelb">Startpasswort offen</Plakette>;
  return <Plakette ton="gruen">Aktiv</Plakette>;
}

export default async function Seite() {
  const { ich, keinAdmin, profile: liste, kennzahlen, konten, fehler, kontenFehler } = await ladeTeam();
  if (keinAdmin) return <Karte><LeerZustand text="Das darf nur der Admin." /></Karte>;

  const zahlen = new Map(kennzahlen.filter((z) => z.bearbeiter).map((z) => [z.bearbeiter as string, z]));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-nebentext">
          Hier legst du Mitarbeiter an, sperrst sie und setzt Passwörter. Wer gesperrt ist, kommt nicht mehr hinein. Gelöscht wird nichts.
        </p>
        <AnlegenKnopf />
      </div>

      {(fehler || kontenFehler) && (
        <p role="alert" className="rounded-feld border border-warnung/50 bg-warnung/10 px-4 py-3 text-sm text-warnung">
          {fehler
            ? "Das Team konnte nicht geladen werden. Bitte lade die Seite neu."
            : "E-Mail und letzte Anmeldung sind gerade nicht verfügbar. Der Rest funktioniert."}
        </p>
      )}

      <div className="hidden md:block">
        <Tabelle aria-label="Team" className="min-w-[60rem]">
          <thead>
            <tr>
              <Kopf>Person</Kopf>
              <Kopf>Rolle</Kopf>
              <Kopf className="text-right">Leads</Kopf>
              <Kopf>Letzte Anmeldung</Kopf>
              <Kopf>Zugang</Kopf>
              <Kopf>Verteilung</Kopf>
              <Kopf>Zusatzrechte</Kopf>
              <Kopf className="text-right">Aktionen</Kopf>
            </tr>
          </thead>
          <tbody>
            {liste.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <LeerZustand text="Noch niemand im Team." />
                </td>
              </tr>
            ) : (
              liste.map((x) => {
                const k = konten.get(x.id);
                return (
                  <tr key={x.id} className="transition hover:bg-flaeche-hover/60">
                    <Zelle>
                      <span className="inline-flex items-center gap-3">
                        <Initialen schluessel={x.id} farbe={x.farbe} gross />
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{x.name}</span>
                          <span className="block truncate text-xs text-nebentext">{k?.email ?? "–"}</span>
                        </span>
                      </span>
                    </Zelle>
                    <Zelle>
                      <RollePlakette rolle={x.rolle} />
                    </Zelle>
                    <Zelle rechts>{Number(zahlen.get(x.id)?.zugeteilt ?? 0).toLocaleString("de-DE")}</Zelle>
                    <Zelle className="whitespace-nowrap text-nebentext">{k?.letzte ? datumZeit.format(new Date(k.letzte)) : "noch nie"}</Zelle>
                    <Zelle>
                      <ZugangPlakette aktiv={x.aktiv} startpasswort={x.passwort_aendern} />
                    </Zelle>
                    <Zelle>
                      <VerteilungsHaken id={x.id} name={x.name} wert={x.verteilung} />
                    </Zelle>
                    <Zelle>
                      <RechteHaken id={x.id} name={x.name} admin={x.rolle === "admin"} loeschen={x.darf_loeschen} importieren={x.darf_importieren} />
                    </Zelle>
                    <Zelle className="text-right">
                      <ZeilenAktionen id={x.id} name={x.name} aktiv={x.aktiv} ich={x.id === ich.id} neueLeads={Number(zahlen.get(x.id)?.unberuehrt ?? 0)} />
                    </Zelle>
                  </tr>
                );
              })
            )}
          </tbody>
        </Tabelle>
      </div>

      {/* Karten am Handy */}
      <div className="flex flex-col gap-3 md:hidden" aria-label="Team (Karten)">
        {liste.length === 0 ? (
          <Karte>
            <LeerZustand text="Noch niemand im Team." />
          </Karte>
        ) : (
          liste.map((x) => {
            const k = konten.get(x.id);
            return (
              <Karte key={x.id} className="p-4">
                <div className="flex items-center gap-3">
                  <Initialen schluessel={x.id} farbe={x.farbe} gross />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{x.name}</p>
                    <p className="truncate text-xs text-nebentext">{k?.email ?? "–"}</p>
                  </div>
                  <ZugangPlakette aktiv={x.aktiv} startpasswort={x.passwort_aendern} />
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Rolle</dt>
                    <dd className="mt-0.5">
                      <RollePlakette rolle={x.rolle} />
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Leads</dt>
                    <dd className="mt-0.5 tabular-nums">{Number(zahlen.get(x.id)?.zugeteilt ?? 0).toLocaleString("de-DE")}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Letzte Anmeldung</dt>
                    <dd className="mt-0.5">{k?.letzte ? datumZeit.format(new Date(k.letzte)) : "noch nie"}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Zusatzrechte</dt>
                    <dd className="mt-0.5">
                      <RechteHaken id={x.id} name={x.name} admin={x.rolle === "admin"} loeschen={x.darf_loeschen} importieren={x.darf_importieren} />
                    </dd>
                  </div>
                </dl>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-rahmen pt-3">
                  <label className="flex items-center gap-2 text-xs text-nebentext">
                    <VerteilungsHaken id={x.id} name={x.name} wert={x.verteilung} /> Verteilung
                  </label>
                  <ZeilenAktionen id={x.id} name={x.name} aktiv={x.aktiv} ich={x.id === ich.id} neueLeads={Number(zahlen.get(x.id)?.unberuehrt ?? 0)} />
                </div>
              </Karte>
            );
          })
        )}
      </div>
    </div>
  );
}
