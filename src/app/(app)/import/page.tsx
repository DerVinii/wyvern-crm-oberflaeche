import type { Metadata } from "next";
import { Kopf, Tabelle, Zelle } from "@/components/ui/tabelle";
import { LeerZustand } from "@/components/ui/karte";
import { redirect } from "next/navigation";
import { ladeImport } from "@/daten/seiten";
import { ImportAssistent } from "./import-assistent";
import { VerteilenKarte, type Stand } from "./verteilen-karte";

export const metadata: Metadata = { title: "Import" };

const datumZeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", dateStyle: "medium", timeStyle: "short" });

export default async function Seite() {
  const { benutzer, profile, kennzahlen, importe: liste } = await ladeImport();

  // Mitarbeiter mit dem Zusatzrecht bekommen nur den Assistenten für die eigene Liste, alle anderen gehen zurück zu ihren Leads.
  if (benutzer.rolle !== "admin") {
    if (!benutzer.darfImportieren) redirect("/leads");
    return <ImportAssistent teilnehmer={[]} eigene />;
  }

  // Eine Zeile je Bearbeiter, die Zeile ohne Bearbeiter = nicht verteilt.
  const proPerson = new Map<string, { leads: number; neu: number }>();
  let nichtVerteilt = 0;
  for (const z of kennzahlen) {
    if (z.bearbeiter) proPerson.set(z.bearbeiter, { leads: Number(z.zugeteilt), neu: Number(z.unberuehrt) });
    else nichtVerteilt += Number(z.zugeteilt);
  }
  const stand: Stand[] = profile.map(({ id, name, kuerzel, farbe, verteilung }) => ({
    id,
    name,
    kuerzel,
    farbe,
    verteilung,
    leads: proPerson.get(id)?.leads ?? 0,
    neu: proPerson.get(id)?.neu ?? 0,
  }));
  const zugeteiltNeu = stand.reduce((s, p) => s + p.neu, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ImportAssistent teilnehmer={stand.map(({ id, name, kuerzel, farbe, verteilung }) => ({ id, name, kuerzel, farbe, verteilung }))} />
        <VerteilenKarte stand={stand} nichtVerteilt={nichtVerteilt} zugeteiltNeu={zugeteiltNeu} />
      </div>

      <section aria-labelledby="importe-titel">
        <h2 id="importe-titel" className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
          <span className="text-akzent">03</span> / Letzte Importe
        </h2>
        <Tabelle aria-label="Letzte Importe" className="min-w-[44rem]">
          <thead>
            <tr>
              <Kopf>Datei</Kopf>
              <Kopf>Wer</Kopf>
              <Kopf>Wann</Kopf>
              <Kopf className="text-right">Neu</Kopf>
              <Kopf className="text-right">Dubletten</Kopf>
              <Kopf className="text-right">Fehlerhaft</Kopf>
              <Kopf className="text-right">Nicht verteilt</Kopf>
            </tr>
          </thead>
          <tbody>
            {liste.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <LeerZustand text="Noch kein Import. Lies oben die erste Leadliste ein." />
                </td>
              </tr>
            ) : (
              liste.map((i) => (
                <tr key={i.id} className="transition hover:bg-flaeche-hover/60">
                  <Zelle className="max-w-64 truncate font-medium">{i.dateiname}</Zelle>
                  <Zelle>{i.von_name ?? <span className="text-nebentext">gelöscht</span>}</Zelle>
                  <Zelle className="whitespace-nowrap tabular-nums text-nebentext">{datumZeit.format(new Date(i.am))}</Zelle>
                  <Zelle rechts>{i.anzahl_neu.toLocaleString("de-DE")}</Zelle>
                  <Zelle rechts>{i.anzahl_dubletten.toLocaleString("de-DE")}</Zelle>
                  <Zelle rechts>{i.anzahl_fehlerhaft.toLocaleString("de-DE")}</Zelle>
                  <Zelle rechts className={Number(i.nicht_verteilt) > 0 ? "text-warnung" : "text-nebentext"}>
                    {Number(i.nicht_verteilt).toLocaleString("de-DE")}
                  </Zelle>
                </tr>
              ))
            )}
          </tbody>
        </Tabelle>
      </section>
    </div>
  );
}
