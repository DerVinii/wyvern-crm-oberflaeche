"use client";

import { Check, FilePlus2, Lock, Save } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Eingabe, Feld, Textbereich } from "@/components/ui/feld";
import { Karte } from "@/components/ui/karte";
import { cn } from "@/lib/cn";
import { heute, plusTage, statusSperre } from "@/lib/leads";
import { ADMIN_STATUS, STATUS, type AlleStatusName } from "@/lib/status";
import { leadSpeichern } from "@/daten/leads-aktionen";
import type { Ergebnis } from "@/daten/typen";

export type LeadDaten = {
  id: number;
  firma: string;
  ort: string | null;
  mitarbeiterzahl: number | null;
  ansprechpartner: string | null;
  kontaktweg: string | null;
  status: AlleStatusName;
  wiedervorlage_am: string | null;
  website_url: string | null;
  repo_url: string | null;
  notizen: string | null;
  alte_website: string | null;
  punkte: number | null;
  stunden_bau: number | null;
  statusText: string;
};

function Block({ titel, nummer, children, className }: { titel: string; nummer: string; children: ReactNode; className?: string }) {
  return (
    <Karte className={cn("p-5", className)}>
      <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
        <span className="text-akzent">{nummer}</span> / {titel}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </Karte>
  );
}

export function LeadFormular({
  lead,
  admin,
  autor,
}: {
  lead: LeadDaten;
  admin: boolean;
  autor: string;
}) {
  const [zustand, aktion, laeuft] = useActionState<Ergebnis, FormData>(leadSpeichern.bind(null, lead.id), { ok: false });
  const fehler = zustand.felder ?? {};

  const [status, setStatus] = useState<AlleStatusName>(lead.status);
  const [website, setWebsite] = useState(lead.website_url ?? "");
  const [repo, setRepo] = useState(lead.repo_url ?? "");
  const [notizen, setNotizen] = useState(lead.notizen ?? "");
  const [wiedervorlage, setWiedervorlage] = useState(lead.wiedervorlage_am ?? "");
  const notizRef = useRef<HTMLTextAreaElement>(null);
  const leiste = useRef<HTMLOListElement>(null);

  // Am Handy läuft die Status-Leiste seitlich: die aktuelle Stufe in die Mitte holen.
  useEffect(() => {
    const ol = leiste.current;
    const akt = ol?.querySelector<HTMLElement>("[aria-current='step']");
    if (ol && akt && ol.scrollWidth > ol.clientWidth) {
      ol.scrollLeft = akt.offsetLeft - (ol.clientWidth - akt.offsetWidth) / 2;
    }
  }, [status]);

  // Für Mitarbeiter ist ein bestätigter Lead abgehakt: nichts mehr änderbar (die Datenbank lässt es ebenfalls nicht zu).
  const gesperrt = !admin && lead.status === "Bestätigt";
  const links = website.trim() !== "" && repo.trim() !== "";

  function notizMitDatum() {
    const [j, m, t] = heute().split("-");
    const kopf = `[${t}.${m}.${j} · ${autor}] `;
    setNotizen((alt) => (alt.trim() === "" ? kopf : `${alt.replace(/\s+$/, "")}\n\n${kopf}`));
    requestAnimationFrame(() => {
      const el = notizRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        // Absichtlich ohne action-Prop: Sonst würde React die Felder nach einem Fehler zurücksetzen.
        e.preventDefault();
        const daten = new FormData(e.currentTarget);
        startTransition(() => aktion(daten));
      }}
    >
      <input type="hidden" name="status" value={status} />
      <fieldset disabled={gesperrt} className="contents">

      {/* Status-Leiste */}
      <Karte className="p-5">
        <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
          <span className="text-akzent">00</span> / Status
        </h2>
        <ol ref={leiste} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
          {(admin ? [...STATUS, ...ADMIN_STATUS] : STATUS).map((s, i) => {
            const aktuell = s.name === status;
            const sperre = s.name === lead.status ? "" : statusSperre(lead.status, s.name, { admin, links });
            return (
              <li key={s.name} className="w-36 shrink-0 sm:w-auto">
                <button
                  type="button"
                  disabled={!!sperre}
                  aria-current={aktuell ? "step" : undefined}
                  title={sperre ? `${s.name}: ${sperre}` : s.name}
                  onClick={() => {
                    setStatus(s.name);
                    // Wiedervorlage ohne Datum: Vorschlag in 30 Tagen ("in einem Monat"), änderbar.
                    if (s.name === "Wiedervorlage" && !wiedervorlage) setWiedervorlage(plusTage(heute(), 30));
                  }}
                  className={cn(
                    "flex min-h-14 w-full flex-col items-start justify-center rounded-feld border px-3 py-2 text-left text-xs transition md:min-h-12",
                    aktuell
                      ? "border-akzent bg-akzent-dunkel text-akzent shadow-leuchten-weich"
                      : sperre
                        ? "cursor-not-allowed border-rahmen text-nebentext/50"
                        : "border-rahmen-stark text-nebentext hover:bg-flaeche-hover hover:text-inhalt",
                  )}
                >
                  <span className="font-mono text-[10px] tracking-[0.1em] opacity-70">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-medium leading-tight">{s.name}</span>
                  {sperre && (
                    <span className="mt-0.5 flex items-center gap-1 text-[10px] leading-tight">
                      <Lock size={10} /> {sperre}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-xs text-nebentext">{lead.statusText}</p>
        {admin && (
          <p className="mt-1 text-xs text-nebentext">Ab Stufe 06 sind es die Vertriebs-Status (nur für den Admin, erst nach „Bestätigt“). Mitarbeiter sehen den Lead weiter als „Bestätigt“.</p>
        )}
        {admin && status === "Wiedervorlage" && (
          <div className="mt-3 max-w-xs">
            <Feld etikett="Wiedervorlage am" fuer="l-wiedervorlage" fehler={fehler.wiedervorlage_am} hinweis="Beim Speichern steht dazu ein Eintrag in den Admin-Notizen">
              <Eingabe
                id="l-wiedervorlage"
                name="wiedervorlage_am"
                type="date"
                value={wiedervorlage}
                onChange={(e) => setWiedervorlage(e.target.value)}
                className="[color-scheme:dark]"
              />
            </Feld>
          </div>
        )}
        {status !== lead.status && (
          <p className="mt-3 text-xs text-warnung" role="status">
            Neuer Status „{status}“ wird mit „Speichern“ übernommen.
          </p>
        )}
      </Karte>

      <div className="grid gap-4 lg:grid-cols-2">
        <Block titel="Firma" nummer="01">
          <Feld etikett="Ort" fuer="l-ort">
            <p id="l-ort" className="flex h-9 items-center text-sm">{lead.ort || <span className="text-nebentext">–</span>}</p>
          </Feld>
          <Feld etikett="Mitarbeiterzahl" fuer="l-mitarbeiter" fehler={fehler.mitarbeiterzahl}>
            <Eingabe id="l-mitarbeiter" name="mitarbeiterzahl" inputMode="numeric" defaultValue={lead.mitarbeiterzahl ?? ""} />
          </Feld>
          <Feld etikett="Punkte (veraltet, 0 bis 16)" fuer="l-punkte" fehler={fehler.punkte}>
            <Eingabe id="l-punkte" name="punkte" inputMode="numeric" defaultValue={lead.punkte ?? ""} />
          </Feld>
        </Block>

        <Block titel="Kontakt" nummer="02">
          <div className="sm:col-span-2">
            <Feld etikett="Ansprechpartner" fuer="l-person" fehler={fehler.ansprechpartner} hinweis="Name und Funktion">
              <Eingabe id="l-person" name="ansprechpartner" defaultValue={lead.ansprechpartner ?? ""} />
            </Feld>
          </div>
          <div className="sm:col-span-2">
            <Feld etikett="Kontaktweg" fuer="l-kontakt" fehler={fehler.kontaktweg} hinweis="Postanschrift, Telefon, LinkedIn">
              <Textbereich id="l-kontakt" name="kontaktweg" rows={4} defaultValue={lead.kontaktweg ?? ""} />
            </Feld>
          </div>
        </Block>

        <Block titel="Neue Website (dein Bau)" nummer="03">
          <div className="sm:col-span-2">
            <Feld etikett="Link zu deiner neuen Website" fuer="l-website" fehler={fehler.website_url}>
              <Eingabe id="l-website" name="website_url" type="text" inputMode="url" placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </Feld>
          </div>
          <div className="sm:col-span-2">
            <Feld etikett="Link zum GitHub-Repo" fuer="l-repo" fehler={fehler.repo_url}>
              <Eingabe id="l-repo" name="repo_url" type="text" inputMode="url" placeholder="https://github.com/" value={repo} onChange={(e) => setRepo(e.target.value)} />
            </Feld>
          </div>
          <Feld etikett="Stunden Bau" fuer="l-stunden" fehler={fehler.stunden_bau}>
            <Eingabe id="l-stunden" name="stunden_bau" inputMode="decimal" defaultValue={lead.stunden_bau ?? ""} />
          </Feld>
          <Feld etikett="Freigeben möglich?" fuer="l-freigabe">
            <p id="l-freigabe" className="flex h-9 items-center gap-2 text-sm">
              {links ? <Check size={16} className="text-gut" /> : <Lock size={14} className="text-nebentext" />}
              {links ? "Website und Repo sind eingetragen" : "Dafür braucht es Website und Repo"}
            </p>
          </Feld>
        </Block>

      </div>

      <Karte className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
            <span className="text-akzent">04</span> / Notizen
          </h2>
          <Button variante="neben" onClick={notizMitDatum}>
            <FilePlus2 size={16} /> Notiz mit Datum
          </Button>
        </div>
        <Feld etikett="Notizen" fuer="l-notizen" fehler={fehler.notizen} hinweis="Beleg für „eine der besten“, Einwände, Änderungswünsche, Anrufe">
          <Textbereich
            id="l-notizen"
            name="notizen"
            ref={notizRef}
            rows={9}
            value={notizen}
            onChange={(e) => setNotizen(e.target.value)}
          />
        </Feld>
      </Karte>

      </fieldset>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-rahmen bg-grund/90 px-4 py-3 backdrop-blur-xl md:-mx-6 md:px-6">
        <Button type="submit" disabled={laeuft || gesperrt}>
          <Save size={16} /> {laeuft ? "Speichert …" : "Speichern"}
        </Button>
        {zustand.meldung && (
          <p role={zustand.ok ? "status" : "alert"} className={cn("text-sm", zustand.ok ? "text-gut" : "text-fehler")}>
            {zustand.meldung}
          </p>
        )}
      </div>
    </form>
  );
}
