"use client";

import { AlertTriangle, CalendarClock, ExternalLink, GitBranch, Globe, Search } from "lucide-react";
import Link from "@/components/app/link";
import { Initialen } from "@/components/ui/avatar";
import { Karte } from "@/components/ui/karte";
import { Zelle, ZweiZeilen } from "@/components/ui/tabelle";
import { cn } from "@/lib/cn";
import { WEBSEITEN_HINWEIS, googleLink, kurzeAdresse, type WebseitenStatus } from "@/lib/firma-info";
import { datumDe } from "@/lib/leads";
import type { AlleStatusName } from "@/lib/status";
import { WahlKasten } from "./auswahl";
import { FeldZelle } from "./feld-zelle";
import { StatusAuswahl } from "./status-auswahl";
import { WiedervorlageZelle } from "./wiedervorlage-zelle";

/**
 * Die Zeilen der Leadliste, einmal als Tabelle und einmal als Karten.
 * Sie bekommen die Leads als schlanke Daten und bauen das Aussehen im Browser. Würde der Server jede Zeile fertig gebaut schicken,
 * käme bei jedem Klick auf Filter, Sortierung oder Status rund das Zehnfache an.
 */
export type ListenZeile = {
  id: number;
  firma: string;
  ort: string | null;
  mitarbeiterzahl: number | null;
  ansprechpartner: string | null;
  /** Nur die erste Zeile des Kontaktwegs, mehr zeigt die Liste nicht. */
  kontakt: string | null;
  status: AlleStatusName;
  /** Heutige Webseite der Firma (nur echte http-Adressen) und wie sie einzustufen ist. */
  webseite: string | null;
  webseitenStatus: WebseitenStatus;
  website_url: string | null;
  repo_url: string | null;
  notizen: string | null;
  /** Nur beim Admin gesetzt, bei Mitarbeitern fehlt es ganz. */
  nurAdmin?: { bearbeiter: { id: string; name: string; farbe: string } | null; wiedervorlage_am: string | null; admin_notizen: string | null };
};

type Props = { zeilen: ListenZeile[]; admin: boolean; markierbar: boolean };

const ortUndGroesse = (l: ListenZeile) =>
  [l.ort, l.mitarbeiterzahl != null ? `${l.mitarbeiterzahl} Mitarbeiter` : null].filter(Boolean).join(" · ");

/** Tabelle ab Tablet: der Inhalt von <tbody>. */
export function TabellenZeilen({ zeilen, admin, markierbar }: Props) {
  return zeilen.map((l) => {
    const bearb = l.nurAdmin?.bearbeiter;
    const gesperrt = !admin && l.status === "Bestätigt";
    return (
      <tr key={l.id} className="transition hover:bg-flaeche-hover/60">
        {markierbar && (
          <Zelle className="w-10 pr-0">
            {(admin || l.status !== "Bestätigt") && <WahlKasten id={l.id} firma={l.firma} />}
          </Zelle>
        )}
        <Zelle className="max-w-64">
          <Link href={`/leads/${l.id}`} className="block rounded-feld hover:text-akzent">
            <ZweiZeilen haupt={l.firma} neben={ortUndGroesse(l)} />
          </Link>
        </Zelle>
        <Zelle className="max-w-56">
          <ZweiZeilen haupt={l.ansprechpartner ?? "–"} neben={l.kontakt ?? undefined} />
        </Zelle>
        {admin && (
          <Zelle>
            {bearb ? (
              <span className="inline-flex items-center gap-2">
                <Initialen schluessel={bearb.id} farbe={bearb.farbe} />
                {bearb.name}
              </span>
            ) : (
              <span className="text-nebentext">Nicht verteilt</span>
            )}
          </Zelle>
        )}
        <Zelle>
          <StatusAuswahl leadId={l.id} status={l.status} admin={admin} links={!!l.website_url && !!l.repo_url} />
        </Zelle>
        {admin && (
          <Zelle>
            <WiedervorlageZelle leadId={l.id} firma={l.firma} status={l.status} datum={l.nurAdmin?.wiedervorlage_am ?? null} />
          </Zelle>
        )}
        <Zelle className="w-52 min-w-44">
          <FirmaWebseite lead={l} />
        </Zelle>
        <Zelle className="w-48 min-w-40">
          <FeldZelle leadId={l.id} feld="website_url" wert={l.website_url} firma={l.firma} gesperrt={gesperrt} />
        </Zelle>
        <Zelle className="w-48 min-w-40">
          <FeldZelle leadId={l.id} feld="repo_url" wert={l.repo_url} firma={l.firma} gesperrt={gesperrt} />
        </Zelle>
        <Zelle className="w-60 min-w-48">
          <FeldZelle leadId={l.id} feld="notizen" wert={l.notizen} firma={l.firma} gesperrt={gesperrt} />
          {l.nurAdmin?.admin_notizen && (
            <p className="mt-1 whitespace-pre-line border-t border-rahmen/60 px-2 pt-1 text-xs leading-snug text-akzent" title="Admin-Notizen, Mitarbeiter sehen sie nie">
              {l.nurAdmin.admin_notizen}
            </p>
          )}
        </Zelle>
      </tr>
    );
  });
}

/** Karten am Handy. */
export function KartenZeilen({ zeilen, admin, markierbar }: Props) {
  return zeilen.map((l) => (
    <Karte key={l.id} className="p-4">
      <div className="flex items-start justify-between gap-3">
        {markierbar && (
          <span className="grid size-10 shrink-0 place-items-center">
            {(admin || l.status !== "Bestätigt") && <WahlKasten id={l.id} firma={l.firma} />}
          </span>
        )}
        <Link href={`/leads/${l.id}`} className="min-w-0 flex-1">
          <ZweiZeilen haupt={l.firma} neben={ortUndGroesse(l)} />
        </Link>
        <div className="flex shrink-0 gap-1">
          <LinkSymbol href={l.website_url} titel={`Neue Website für ${l.firma}`} symbol={<Globe size={18} />} />
          <LinkSymbol href={l.repo_url} titel={`Repo von ${l.firma}`} symbol={<GitBranch size={18} />} />
        </div>
      </div>
      <div className="mt-3">
        <StatusAuswahl leadId={l.id} status={l.status} admin={admin} links={!!l.website_url && !!l.repo_url} />
      </div>
      <div className="mt-3 rounded-feld border border-rahmen/70 px-3 py-2 text-xs">
        <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Webseite der Firma</p>
        <FirmaWebseite lead={l} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        <div className="col-span-2">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Ansprechpartner</dt>
          <dd className="mt-0.5 truncate">{l.ansprechpartner ?? "–"}</dd>
        </div>
        {admin && (
          <div className="col-span-2">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Mitarbeiter</dt>
            <dd className="mt-0.5">{l.nurAdmin?.bearbeiter ? l.nurAdmin.bearbeiter.name : "Nicht verteilt"}</dd>
          </div>
        )}
        {l.nurAdmin?.wiedervorlage_am && l.status === "Wiedervorlage" && (
          <div className="col-span-2">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Wiedervorlage am</dt>
            <dd className="mt-0.5 flex items-center gap-1.5"><CalendarClock size={14} className="text-akzent" /> {datumDe(l.nurAdmin.wiedervorlage_am)}</dd>
          </div>
        )}
        {l.notizen && (
          <div className="col-span-2">
            <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Notizen</dt>
            <dd className="mt-0.5 line-clamp-2 text-nebentext">{l.notizen}</dd>
          </div>
        )}
      </dl>
    </Karte>
  ));
}

/** Die aktuelle Webseite der Firma als Link (neuer Tab) oder ein deutlicher Hinweis, plus Google-Suche. */
function FirmaWebseite({ lead: l }: { lead: ListenZeile }) {
  const problem = l.webseitenStatus === "fehlt" || l.webseitenStatus === "defekt";
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {l.webseite ? (
        <a
          href={l.webseite}
          target="_blank"
          rel="noopener noreferrer"
          title={`Webseite von ${l.firma} öffnen`}
          className="inline-flex min-w-0 items-center gap-1.5 text-akzent hover:text-akzent-hell"
        >
          <ExternalLink size={14} className="shrink-0" />
          <span className="truncate">{kurzeAdresse(l.webseite)}</span>
        </a>
      ) : null}
      {l.webseitenStatus !== "ok" && (
        <span className={cn("inline-flex items-center gap-1 text-xs", problem ? "font-medium text-fehler" : "text-warnung")}>
          <AlertTriangle size={12} className="shrink-0" /> {WEBSEITEN_HINWEIS[l.webseitenStatus]}
        </span>
      )}
      <a
        href={googleLink(l.firma, l.ort)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-fit items-center gap-1 text-xs text-nebentext hover:text-inhalt"
      >
        <Search size={12} /> Firma googeln
      </a>
    </div>
  );
}

function LinkSymbol({ href, titel, symbol }: { href: string | null; titel: string; symbol: React.ReactNode }) {
  if (!href) return <span className="text-nebentext/40 grid size-10 place-items-center" aria-hidden>–</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={titel}
      title={titel}
      className="inline-grid place-items-center rounded-feld text-akzent transition hover:bg-flaeche-hover hover:text-akzent-hell size-10"
    >
      {symbol}
    </a>
  );
}
