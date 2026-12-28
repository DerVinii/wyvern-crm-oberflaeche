import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, CircleCheck, Hammer, ListChecks, MessagesSquare, Send, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/app/link";
import { Button, knopfKlassen } from "@/components/ui/button";
import { Auswahl, Eingabe, Feld } from "@/components/ui/feld";
import { Kachel } from "@/components/ui/kachel";
import { Karte, LeerZustand } from "@/components/ui/karte";
import { Kopf, Tabelle } from "@/components/ui/tabelle";
import { ladeLeadliste } from "@/daten/seiten";
import { cn } from "@/lib/cn";
import { firmaInfo, sichererLink, webseitenStatus } from "@/lib/firma-info";
import { ADMIN_AUSWAHL_VERTEILEN, ADMIN_FILTER_MITARBEITER } from "@/lib/funktionen";
import { ANSICHTEN, sucheSaeubern, type AnsichtId } from "@/lib/leads";
import { ADMIN_STATUS, GRUPPEN, STATUS } from "@/lib/status";
import { ADMIN_NAME } from "@/daten/angaben";
import { AlleKasten, AuswahlLeiste, LoeschLeiste } from "./auswahl";
import { FilterKarte } from "./filter-karte";
import { KartenZeilen, TabellenZeilen, type ListenZeile } from "./zeilen";

export const metadata: Metadata = { title: "Leads" };

const SEITE = 50;
const SORTIERUNGEN = ["status", "firma"] as const;
type Sortierung = (typeof SORTIERUNGEN)[number];

type Params = Record<string, string | string[] | undefined>;
const erster = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function LeadsSeite({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const ansichtRoh = erster(p.ansicht);
  const ansicht: AnsichtId = ANSICHTEN.some((a) => a.id === ansichtRoh) ? (ansichtRoh as AnsichtId) : "alle";
  const suche = sucheSaeubern(erster(p.suche));
  const sortierung: Sortierung = (SORTIERUNGEN as readonly string[]).includes(erster(p.sort)) ? (erster(p.sort) as Sortierung) : "firma";
  const absteigend = erster(p.richtung) === "ab";
  const seite = Math.max(1, Math.floor(Number(erster(p.seite))) || 1);

  const { benutzer, filter, leads, gesamt, kennzahlen, profile: personen, fehler } = await ladeLeadliste({
    ansicht,
    suche,
    status: erster(p.status),
    gruppe: erster(p.gruppe),
    bearbeiter: erster(p.bearbeiter),
    sortierung,
    absteigend,
    seite,
    proSeite: SEITE,
  });
  const admin = benutzer.rolle === "admin";
  const verteilen = admin && ADMIN_AUSWAHL_VERTEILEN;
  // Zusatzrecht „Leads löschen“: Kästchen je Zeile, außer bei bestätigten Leads (die löscht nur der Admin).
  const loeschen = !admin && benutzer.darfLoeschen;
  const markierbar = verteilen || loeschen;
  const mitarbeiterFilter = admin && ADMIN_FILTER_MITARBEITER;
  const { statusFilter, gruppe, bearbeiterFilter } = filter;
  const profile = new Map(personen.map((x) => [x.id, x]));
  // Nur was die Liste zeigt, geht an den Browser. Was nur der Admin sieht, kommt nur bei ihm überhaupt in die Daten.
  const zeilen = leads.map((l): ListenZeile => {
    const webseite = sichererLink(l.alte_website);
    const bearb = l.bearbeiter ? profile.get(l.bearbeiter) : undefined;
    return {
      id: l.id,
      firma: l.firma,
      ort: l.ort,
      mitarbeiterzahl: l.mitarbeiterzahl,
      ansprechpartner: l.ansprechpartner,
      kontakt: l.kontaktweg?.split("\n")[0] ?? null,
      status: l.status,
      webseite,
      webseitenStatus: webseitenStatus(webseite, firmaInfo(l.kontaktweg).zustand),
      website_url: l.website_url,
      repo_url: l.repo_url,
      notizen: l.notizen,
      ...(admin && { nurAdmin: { bearbeiter: bearb ?? null, wiedervorlage_am: l.wiedervorlage_am, admin_notizen: l.admin_notizen } }),
    };
  });
  const summe = (f: "zugeteilt" | "unberuehrt" | "im_bau" | "freigegeben" | "bestaetigt" | "versendet" | "gespraeche" | "abschluesse") =>
    kennzahlen.reduce((s, z) => s + Number(z[f] ?? 0), 0);
  const zugeteilt = summe("zugeteilt");
  const angefasst = zugeteilt - summe("unberuehrt");
  const imBau = summe("im_bau");
  const freigegeben = summe("freigegeben");
  const bestaetigt = summe("bestaetigt");
  const versendet = summe("versendet");
  const gespraeche = summe("gespraeche");
  const abschluesse = summe("abschluesse");
  const anteil = (n: number, von_: number) => (von_ > 0 ? Math.round((n / von_) * 100) : 0);

  const seitenZahl = Math.max(1, Math.ceil(gesamt / SEITE));
  const hatFilter = !!(suche || statusFilter || bearbeiterFilter || gruppe || ansicht !== "alle");

  /** Adresse mit geänderten Parametern bauen. */
  const url = (aenderung: Record<string, string | null>) => {
    const sp = new URLSearchParams();
    const basis: Record<string, string> = {
      ansicht: ansicht === "alle" ? "" : ansicht,
      suche,
      status: statusFilter,
      gruppe,
      bearbeiter: bearbeiterFilter,
      sort: sortierung === "firma" && !absteigend ? "" : sortierung,
      richtung: absteigend ? "ab" : "",
      seite: seite > 1 ? String(seite) : "",
    };
    for (const [k, v] of Object.entries({ ...basis, ...aenderung })) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/leads?${s}` : "/leads";
  };
  const sortLink = (s: Sortierung) => url({ sort: s, richtung: sortierung === s && !absteigend ? "ab" : "", seite: null });

  const leer = (
    <LeerZustand
      text={
        hatFilter
          ? "Keine Leads für diese Filter."
          : admin
            ? "Noch keine Leads. Importiere Firmen über die Seite /import."
            : `Noch keine Leads. Sobald ${ADMIN_NAME} dir Firmen zuteilt, erscheinen sie hier.`
      }
    />
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kachel zahl={zugeteilt} beschriftung="Zugeteilt" fortschritt={anteil(angefasst, zugeteilt)} verzoegerung={0} symbol={<ListChecks size={16} />} />
        {admin ? (
          <>
            {/* Admin: Kopfzeile aus den Vertriebs-Status (Versendet 1 bis 3 und alles danach, Gespräche, Gekauft) */}
            <Kachel zahl={versendet} beschriftung="Versendet" fortschritt={anteil(versendet, zugeteilt)} verzoegerung={60} symbol={<Send size={16} />} />
            <Kachel zahl={gespraeche} beschriftung="Gespräche" fortschritt={anteil(gespraeche, versendet)} verzoegerung={120} symbol={<MessagesSquare size={16} />} />
            <Kachel zahl={abschluesse} beschriftung="Abschlüsse" fortschritt={anteil(abschluesse, versendet)} verzoegerung={180} symbol={<ShoppingBag size={16} />} />
          </>
        ) : (
          <>
            <Kachel zahl={imBau} beschriftung="Im Bau" fortschritt={anteil(imBau, zugeteilt)} verzoegerung={60} symbol={<Hammer size={16} />} />
            <Kachel zahl={freigegeben} beschriftung="Freigegeben" fortschritt={anteil(freigegeben, zugeteilt)} verzoegerung={120} symbol={<Send size={16} />} />
            <Kachel zahl={bestaetigt} beschriftung="Bestätigt" fortschritt={anteil(bestaetigt, zugeteilt)} verzoegerung={180} symbol={<CircleCheck size={16} />} />
          </>
        )}
      </div>

      <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0" aria-label="Schnellansichten">
        {ANSICHTEN.map((a) => (
          <Link
            key={a.id}
            href={a.id === "alle" ? "/leads" : `/leads?ansicht=${a.id}`}
            aria-current={ansicht === a.id ? "page" : undefined}
            className={cn(
              "inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-sm transition md:h-9",
              ansicht === a.id
                ? "border-akzent bg-akzent font-semibold text-grund"
                : "border-rahmen-stark text-nebentext hover:bg-flaeche-hover hover:text-inhalt",
            )}
          >
            {a.titel}
          </Link>
        ))}
      </nav>

      <FilterKarte aktiv={[suche, statusFilter, bearbeiterFilter, gruppe].filter(Boolean).length}>
        <form
          action="/leads"
          className={cn("grid gap-3 sm:grid-cols-2", mitarbeiterFilter ? "lg:grid-cols-[2fr_1fr_1fr_auto]" : "lg:grid-cols-[2fr_1fr_auto]")}
        >
          {ansicht !== "alle" && <input type="hidden" name="ansicht" value={ansicht} />}
          {gruppe && <input type="hidden" name="gruppe" value={gruppe} />}
          <Feld etikett="Suche" fuer="f-suche">
            <Eingabe id="f-suche" name="suche" defaultValue={suche} placeholder="Firma, Ort, Ansprechpartner" />
          </Feld>
          <Feld etikett="Status" fuer="f-status">
            <Auswahl id="f-status" name="status" defaultValue={statusFilter}>
              <option value="">Alle</option>
              {STATUS.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
              {admin && (
                <optgroup label="Vertrieb (nur Admin)">
                  {ADMIN_STATUS.map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </Auswahl>
          </Feld>
          {mitarbeiterFilter && (
            <Feld etikett="Bearbeiter" fuer="f-bearbeiter">
              <Auswahl id="f-bearbeiter" name="bearbeiter" defaultValue={bearbeiterFilter}>
                <option value="">Alle</option>
                <option value="offen">Nicht verteilt</option>
                {[...profile.values()].map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                    {x.aktiv ? "" : " (gesperrt)"}
                  </option>
                ))}
              </Auswahl>
            </Feld>
          )}
          <div className="flex items-end gap-2">
            <Link href={ansicht === "alle" ? "/leads" : `/leads?ansicht=${ansicht}`} className={knopfKlassen("still")}>
              Zurücksetzen
            </Link>
            <Button type="submit">Filtern</Button>
          </div>
        </form>
      </FilterKarte>

      {fehler && (
        <p role="alert" className="rounded-feld border border-fehler/50 bg-fehler/10 px-4 py-3 text-sm text-fehler">
          Die Leads konnten nicht geladen werden. Bitte lade die Seite neu.
        </p>
      )}

      {verteilen && (
        <AuswahlLeiste
          key={leads.map((l) => l.id).join(",")}
          personen={[...profile.values()].filter((x) => x.aktiv).map((x) => ({ id: x.id, name: x.name }))}
        />
      )}
      {loeschen && <LoeschLeiste ids={leads.map((l) => l.id).join(",")} />}
      {gruppe && (
        <p className="text-sm text-nebentext">
          Ausschnitt „{gruppe === "versendet" ? "Versendet" : gruppe === "gespraeche" ? "Gespräche" : "Abschlüsse"}“ ({GRUPPEN[gruppe].join(", ")}).{" "}
          <Link href={url({ gruppe: null, seite: null })} className="text-akzent hover:text-akzent-hell">Aufheben</Link>
        </p>
      )}

      {/* Tabelle ab Tablet */}
      <div className="hidden md:block">
        <Tabelle aria-label="Leads">
          <thead>
            <tr>
              {markierbar && (
                <Kopf className="w-10 pr-0">
                  <AlleKasten ids={leads.filter((l) => admin || l.status !== "Bestätigt").map((l) => l.id)} />
                </Kopf>
              )}
              <Kopf aria-sort={sortierung === "firma" ? (absteigend ? "descending" : "ascending") : undefined}>
                <SortKopf href={sortLink("firma")} aktiv={sortierung === "firma"} ab={absteigend}>Firma</SortKopf>
              </Kopf>
              <Kopf>Ansprechpartner</Kopf>
              {admin && <Kopf>Mitarbeiter</Kopf>}
              <Kopf aria-sort={sortierung === "status" ? (absteigend ? "descending" : "ascending") : undefined}>
                <SortKopf href={sortLink("status")} aktiv={sortierung === "status"} ab={absteigend}>Status</SortKopf>
              </Kopf>
              {admin && <Kopf>Wiedervorlage</Kopf>}
              <Kopf>Webseite der Firma</Kopf>
              <Kopf>Neue Website</Kopf>
              <Kopf>Repo</Kopf>
              <Kopf>Notizen</Kopf>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={7 + (admin ? 2 : 0) + (markierbar ? 1 : 0)}>{leer}</td>
              </tr>
            ) : (
              <TabellenZeilen zeilen={zeilen} admin={admin} markierbar={markierbar} />
            )}
          </tbody>
        </Tabelle>
      </div>

      {/* Karten am Handy */}
      <div className="flex flex-col gap-3 md:hidden" aria-label="Leads">
        {leads.length === 0 ? (
          <Karte>{leer}</Karte>
        ) : (
          <KartenZeilen zeilen={zeilen} admin={admin} markierbar={markierbar} />
        )}
      </div>

      {gesamt > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-nebentext">
          <p>
            {gesamt} {gesamt === 1 ? "Lead" : "Leads"}, Seite {Math.min(seite, seitenZahl)} von {seitenZahl}
          </p>
          <div className="flex gap-2">
            {seite > 1 ? (
              <Link href={url({ seite: String(seite - 1) })} className={knopfKlassen("neben")}>
                <ChevronLeft size={16} /> Zurück
              </Link>
            ) : null}
            {seite < seitenZahl ? (
              <Link href={url({ seite: String(seite + 1) })} className={knopfKlassen("neben")}>
                Weiter <ChevronRight size={16} />
              </Link>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function SortKopf({ href, aktiv, ab, children }: { href: string; aktiv: boolean; ab: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-1 hover:text-inhalt", aktiv && "text-inhalt")}>
      {children}
      {aktiv && (ab ? <ArrowDown size={12} /> : <ArrowUp size={12} />)}
    </Link>
  );
}
