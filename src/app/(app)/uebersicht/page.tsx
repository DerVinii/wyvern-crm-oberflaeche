import { CircleCheck, Download, Hammer, ListChecks, MessagesSquare, Send, ShoppingBag, Users, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/app/link";
import { Initialen } from "@/components/ui/avatar";
import { knopfKlassen } from "@/components/ui/button";
import { Kachel } from "@/components/ui/kachel";
import { LeerZustand } from "@/components/ui/karte";
import { Kopf, Tabelle, Zelle } from "@/components/ui/tabelle";
import { ladeUebersicht } from "@/daten/seiten";
import { zahlDe } from "@/lib/uebersicht";

export const metadata: Metadata = { title: "Übersicht" };

export default async function Seite() {
  const { kennzahlen: zeilen, profile, fehler } = await ladeUebersicht();

  // Die Zeile mit bearbeiter = null sind die noch nicht verteilten Leads.
  const n = (x: number | string | null | undefined) => Number(x ?? 0);
  const summe = (f: "zugeteilt" | "unberuehrt" | "im_bau" | "freigegeben" | "abgelehnt" | "bestaetigt" | "versendet" | "gespraeche" | "abschluesse") =>
    zeilen.reduce((s, z) => s + n(z[f]), 0);
  const gesamt = summe("zugeteilt");
  const nichtVerteilt = zeilen.filter((z) => z.bearbeiter === null).reduce((s, z) => s + n(z.zugeteilt), 0);
  const anteil = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);

  const proPerson = new Map(zeilen.filter((z) => z.bearbeiter).map((z) => [z.bearbeiter as string, z]));
  // Alle Teilnehmer der Verteilung zeigen, auch wenn sie noch keinen Lead haben. Gesperrte nur mit Leads.
  const personen = profile.filter((x) => x.aktiv || proPerson.has(x.id));

  /** Link in die gefilterte Leadliste. */
  const zu = (teile: Record<string, string>) => `/leads?${new URLSearchParams(teile).toString()}`;

  return (
    <div className="flex flex-col gap-5">
      {fehler && (
        <p role="alert" className="rounded-feld border border-fehler/50 bg-fehler/10 px-4 py-3 text-sm text-fehler">
          Die Übersicht konnte nicht ganz geladen werden. Bitte lade die Seite neu.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <a href="/export/leads" className={knopfKlassen("neben")} download>
          <Download size={16} /> CSV-Export
        </a>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-5">
        <Kachel zahl={zahlDe.format(gesamt)} beschriftung="Leads gesamt" symbol={<ListChecks size={16} />} verzoegerung={0} />
        <Kachel zahl={zahlDe.format(nichtVerteilt)} beschriftung="Nicht verteilt" fortschritt={anteil(gesamt - nichtVerteilt, gesamt)} symbol={<Users size={16} />} verzoegerung={40} />
        <Kachel zahl={zahlDe.format(summe("im_bau"))} beschriftung="Im Bau" fortschritt={anteil(summe("im_bau"), gesamt)} symbol={<Hammer size={16} />} verzoegerung={80} />
        <Kachel zahl={zahlDe.format(summe("freigegeben"))} beschriftung="Freigegeben" fortschritt={anteil(summe("freigegeben"), gesamt)} symbol={<Send size={16} />} verzoegerung={120} />
        <Kachel zahl={zahlDe.format(summe("abgelehnt"))} beschriftung="Abgelehnt" fortschritt={anteil(summe("abgelehnt"), gesamt)} symbol={<XCircle size={16} />} verzoegerung={160} />
        <Kachel zahl={zahlDe.format(summe("bestaetigt"))} beschriftung="Bestätigt" fortschritt={anteil(summe("bestaetigt"), gesamt)} symbol={<CircleCheck size={16} />} verzoegerung={200} />
        <Kachel zahl={zahlDe.format(summe("versendet"))} beschriftung="Versendet" fortschritt={anteil(summe("versendet"), gesamt)} symbol={<Send size={16} />} verzoegerung={240} />
        <Kachel zahl={zahlDe.format(summe("gespraeche"))} beschriftung="Gespräche" fortschritt={anteil(summe("gespraeche"), summe("versendet"))} symbol={<MessagesSquare size={16} />} verzoegerung={280} />
        <Kachel zahl={zahlDe.format(summe("abschluesse"))} beschriftung="Abschlüsse" fortschritt={anteil(summe("abschluesse"), summe("versendet"))} symbol={<ShoppingBag size={16} />} verzoegerung={320} />
      </div>

      <section aria-labelledby="je-person">
        <h2 id="je-person" className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
          <span className="text-akzent">01</span> / Je Mitarbeiter
        </h2>
        <Tabelle aria-label="Kennzahlen je Mitarbeiter" className="min-w-[56rem]">
          <thead>
            <tr>
              <Kopf>Mitarbeiter</Kopf>
              <Kopf className="text-right">Zugeteilt</Kopf>
              <Kopf className="text-right">Unberührt</Kopf>
              <Kopf className="text-right">Im Bau</Kopf>
              <Kopf className="text-right">Freigegeben</Kopf>
              <Kopf className="text-right">Abgelehnt</Kopf>
              <Kopf className="text-right">Bestätigt</Kopf>
              <Kopf className="text-right">Versendet</Kopf>
              <Kopf className="text-right">Gespräche</Kopf>
              <Kopf className="text-right">Abschlüsse</Kopf>
            </tr>
          </thead>
          <tbody>
            {personen.length === 0 ? (
              <tr>
                <td colSpan={10}>
                  <LeerZustand text="Noch keine Mitarbeiter. Lege sie unter Team an." />
                </td>
              </tr>
            ) : (
              personen.map((x) => {
                const z = proPerson.get(x.id);
                return (
                  <tr key={x.id} className="transition hover:bg-flaeche-hover/60">
                    <Zelle>
                      <span className="inline-flex items-center gap-2">
                        <Initialen schluessel={x.id} farbe={x.farbe} />
                        <span className="font-medium">{x.name}</span>
                        {!x.aktiv && <span className="text-xs text-nebentext">(gesperrt)</span>}
                      </span>
                    </Zelle>
                    <Zelle rechts><ZahlLink wert={n(z?.zugeteilt)} href={zu({ bearbeiter: x.id })} /></Zelle>
                    <Zelle rechts><ZahlLink wert={n(z?.unberuehrt)} href={zu({ bearbeiter: x.id, status: "Unberührt" })} /></Zelle>
                    <Zelle rechts><ZahlLink wert={n(z?.im_bau)} href={zu({ bearbeiter: x.id, status: "Im Bau" })} /></Zelle>
                    <Zelle rechts><ZahlLink wert={n(z?.freigegeben)} href={zu({ bearbeiter: x.id, status: "Freigegeben" })} /></Zelle>
                    <Zelle rechts><ZahlLink wert={n(z?.abgelehnt)} href={zu({ bearbeiter: x.id, status: "Abgelehnt" })} /></Zelle>
                    <Zelle rechts><ZahlLink wert={n(z?.bestaetigt)} href={zu({ bearbeiter: x.id, status: "Bestätigt" })} /></Zelle>
                    <Zelle rechts><ZahlLink wert={n(z?.versendet)} href={zu({ bearbeiter: x.id, gruppe: "versendet" })} /></Zelle>
                    <Zelle rechts><ZahlLink wert={n(z?.gespraeche)} href={zu({ bearbeiter: x.id, gruppe: "gespraeche" })} /></Zelle>
                    <Zelle rechts><ZahlLink wert={n(z?.abschluesse)} href={zu({ bearbeiter: x.id, gruppe: "abschluesse" })} /></Zelle>
                  </tr>
                );
              })
            )}
            {nichtVerteilt > 0 && (
              <tr className="transition hover:bg-flaeche-hover/60">
                <Zelle>
                  <span className="text-nebentext">Nicht verteilt</span>
                </Zelle>
                <Zelle rechts>
                  <Link href={zu({ bearbeiter: "offen" })} className="rounded-feld px-1 text-akzent hover:bg-flaeche-hover hover:text-akzent-hell">
                    {zahlDe.format(nichtVerteilt)}
                  </Link>
                </Zelle>
                <Zelle colSpan={8} className="text-xs text-nebentext">
                  Diese Leads gehören noch niemandem. Verteile sie unter Import.
                </Zelle>
              </tr>
            )}
          </tbody>
        </Tabelle>
      </section>
    </div>
  );
}

function ZahlLink({ wert, href }: { wert: number; href: string }) {
  return wert > 0 ? (
    <Link href={href} className="rounded-feld px-1 text-akzent hover:bg-flaeche-hover hover:text-akzent-hell">
      {zahlDe.format(wert)}
    </Link>
  ) : (
    <span className="px-1 text-nebentext">0</span>
  );
}
