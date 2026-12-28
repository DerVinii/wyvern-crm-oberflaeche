"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardPaste, Download, FileUp, Shuffle, TriangleAlert } from "lucide-react";
import { useMemo, useRef, useState, useTransition } from "react";
import Link from "@/components/app/link";
import { Button, knopfKlassen } from "@/components/ui/button";
import { Auswahl, Feld, Textbereich } from "@/components/ui/feld";
import { Karte } from "@/components/ui/karte";
import { Kopf, Tabelle, Zelle } from "@/components/ui/tabelle";
import { cn } from "@/lib/cn";
import {
  MAX_BYTES,
  MAX_ZEILEN,
  MAX_ZEILEN_EIGENE,
  ZIELFELDER,
  berichtAlsCsv,
  csvLesen,
  dekodieren,
  excelLesen,
  groesseBytes,
  zeilenBauen,
  zuordnungVorschlag,
  type Gelesen,
  type Zeile,
  type Zuordnung,
} from "@/lib/import";
import { eigeneListeImportieren, eigeneListePruefen, importAusfuehren, importPruefen } from "@/daten/import-aktionen";
import type { Fehlerzeile, ImportErgebnis, NeueFirma, PruefErgebnis } from "@/daten/typen";
import { VerteilenDialog, type Teilnehmer } from "./verteilen-dialog";

type Schritt = "datei" | "zuordnung" | "pruefen" | "bericht";

const SCHRITTE: { id: Schritt; titel: string }[] = [
  { id: "datei", titel: "Datei" },
  { id: "zuordnung", titel: "Spalten" },
  { id: "pruefen", titel: "Prüfen" },
  { id: "bericht", titel: "Bericht" },
];

const zahl = (n: number | undefined) => (n ?? 0).toLocaleString("de-DE");

/** `eigene`: Mitarbeiter mit dem Recht „Listen einfügen“. Die neuen Leads gehören dann der Person selbst, verteilt wird nichts. */
export function ImportAssistent({ teilnehmer, eigene = false }: { teilnehmer: Teilnehmer[]; eigene?: boolean }) {
  const maxZeilen = eigene ? MAX_ZEILEN_EIGENE : MAX_ZEILEN;
  const [schritt, setSchritt] = useState<Schritt>("datei");
  const [dateiname, setDateiname] = useState("");
  const [gelesen, setGelesen] = useState<Gelesen | null>(null);
  const [zuordnung, setZuordnung] = useState<Zuordnung | null>(null);
  const [text, setText] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const [pruefung, setPruefung] = useState<PruefErgebnis | null>(null);
  const [bericht, setBericht] = useState<ImportErgebnis | null>(null);
  const [verteilen, setVerteilen] = useState(false);
  const [laeuft, start] = useTransition();
  const dateiFeld = useRef<HTMLInputElement>(null);

  const zeilen: Zeile[] = useMemo(
    () => (gelesen && zuordnung ? zeilenBauen(gelesen.zeilen, gelesen.kopf, zuordnung) : []),
    [gelesen, zuordnung],
  );

  function uebernehmen(g: Gelesen, name: string) {
    setFehler(null);
    if (g.kopf.length === 0 || g.zeilen.length === 0) {
      setFehler("In der Datei steht keine Datenzeile. Die erste Zeile muss die Spaltenüberschriften enthalten.");
      return;
    }
    if (g.zeilen.length > maxZeilen) {
      setFehler(`Die Datei hat ${zahl(g.zeilen.length)} Zeilen. Ein Import nimmt höchstens ${zahl(maxZeilen)}. Teile die Datei bitte auf.`);
      return;
    }
    setGelesen(g);
    setDateiname(name);
    setZuordnung(zuordnungVorschlag(g.kopf));
    setPruefung(null);
    setSchritt("zuordnung");
  }

  async function dateiGewaehlt(f: File | undefined) {
    if (!f) return;
    if (f.size > 20_000_000) {
      setFehler("Die Datei ist größer als 20 MB. Teile sie bitte auf.");
      return;
    }
    try {
      const bytes = await f.arrayBuffer();
      if (/\.xls$/i.test(f.name)) {
        setFehler("Das alte Excel-Format .xls geht nicht. Speichere die Datei in Excel als .xlsx oder CSV und wähle sie noch einmal.");
        return;
      }
      if (/\.xls[xm]$/i.test(f.name)) {
        uebernehmen(await excelLesen(bytes), f.name);
        return;
      }
      const { text: t, zeichensatz } = dekodieren(bytes);
      uebernehmen(csvLesen(t, zeichensatz), f.name);
    } catch {
      setFehler("Die Datei konnte nicht gelesen werden.");
    }
  }

  function textUebernehmen() {
    if (!text.trim()) {
      setFehler("Füge zuerst Text ein.");
      return;
    }
    uebernehmen(csvLesen(text), "eingefügter Text");
  }

  function pruefen() {
    if (!zuordnung || zuordnung.felder.firma === null) {
      setFehler("Bitte ordne zuerst die Spalte für die Firma zu.");
      return;
    }
    if (groesseBytes(zeilen) > MAX_BYTES) {
      setFehler("Die Datei ist zu groß für einen Import. Teile sie bitte in zwei Dateien.");
      return;
    }
    setFehler(null);
    setPruefung(null);
    setSchritt("pruefen");
    start(async () => {
      const r = await (eigene ? eigeneListePruefen(zeilen) : importPruefen(zeilen));
      if (!r.ok) {
        setFehler(r.meldung ?? "Die Prüfung hat nicht geklappt.");
        setSchritt("zuordnung");
        return;
      }
      setPruefung(r);
    });
  }

  function importieren() {
    setFehler(null);
    start(async () => {
      const r = await (eigene ? eigeneListeImportieren(dateiname, zeilen) : importAusfuehren(dateiname, zeilen));
      if (!r.ok) {
        setFehler(r.meldung ?? "Der Import hat nicht geklappt.");
        return;
      }
      setBericht(r);
      setSchritt("bericht");
    });
  }

  function neuBeginnen() {
    setSchritt("datei");
    setGelesen(null);
    setZuordnung(null);
    setPruefung(null);
    setBericht(null);
    setDateiname("");
    setText("");
    setFehler(null);
    if (dateiFeld.current) dateiFeld.current.value = "";
  }

  const aktuell = SCHRITTE.findIndex((s) => s.id === schritt);

  return (
    <Karte className="p-5">
      <h2 className="mb-1 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
        <span className="text-akzent">01</span> / {eigene ? "Liste einfügen" : "Import"}
      </h2>
      <ol className="mb-5 mt-3 flex flex-wrap gap-2" aria-label="Schritte">
        {SCHRITTE.map((s, i) => (
          <li
            key={s.id}
            aria-current={i === aktuell ? "step" : undefined}
            className={cn(
              "inline-flex h-8 items-center gap-2 rounded-full border px-3 text-xs transition",
              i === aktuell
                ? "border-akzent bg-akzent font-semibold text-grund"
                : i < aktuell
                  ? "border-akzent/40 text-akzent"
                  : "border-rahmen-stark text-nebentext",
            )}
          >
            <span className="font-mono tabular-nums">{i + 1}</span>
            {s.titel}
          </li>
        ))}
      </ol>

      {fehler && (
        <p role="alert" className="mb-4 flex items-start gap-2 rounded-feld border border-fehler/50 bg-fehler/10 px-4 py-3 text-sm text-fehler">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
          {fehler}
        </p>
      )}

      {schritt === "datei" && (
        <div className="flex flex-col gap-5">
          <div>
            <p className="mb-2 text-sm">Excel- oder CSV-Datei wählen. Trennzeichen und Umlaute (auch aus Excel) erkennt die App selbst.</p>
            <input
              ref={dateiFeld}
              id="import-datei"
              type="file"
              accept=".xlsx,.xlsm,.csv,.tsv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,text/plain,text/tab-separated-values"
              className="sr-only"
              onChange={(e) => dateiGewaehlt(e.target.files?.[0])}
            />
            <label
              htmlFor="import-datei"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                dateiGewaehlt(e.dataTransfer.files?.[0]);
              }}
              className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-karte border border-dashed border-rahmen-stark bg-flaeche px-4 py-8 text-center text-sm text-nebentext transition hover:border-akzent hover:bg-flaeche-hover hover:text-inhalt focus-within:ring-2 focus-within:ring-akzent/40"
            >
              <FileUp size={22} className="text-akzent" />
              <span>Excel- oder CSV-Datei hierher ziehen oder klicken</span>
              <span className="text-xs">bis {zahl(maxZeilen)} Zeilen, erste Zeile = Überschriften</span>
            </label>
          </div>
          <div className="flex items-center gap-3 text-xs text-nebentext">
            <span className="h-px flex-1 bg-rahmen" />
            oder Text einfügen
            <span className="h-px flex-1 bg-rahmen" />
          </div>
          <Feld etikett="Eingefügter Text" fuer="import-text" hinweis="Zum Beispiel direkt aus Excel oder Google Sheets kopiert, mit Überschriften in der ersten Zeile.">
            <Textbereich id="import-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Firma;Ort;Mitarbeiter\nBeispiel GmbH;Hamburg;40"} />
          </Feld>
          <div className="flex justify-end">
            <Button variante="neben" onClick={textUebernehmen} disabled={!text.trim()}>
              <ClipboardPaste size={16} /> Text verwenden
            </Button>
          </div>
          {eigene && (
            <p className="text-sm text-nebentext">
              Geht auch direkt aus Claude heraus:{" "}
              <Link href="/api-keys#liste" className="text-akzent underline underline-offset-4">
                So richtest du es ein
              </Link>
            </p>
          )}
        </div>
      )}

      {schritt === "zuordnung" && gelesen && zuordnung && (
        <div className="flex flex-col gap-5">
          <p className="text-sm text-nebentext">
            <span className="text-inhalt">{dateiname}</span>: {zahl(gelesen.zeilen.length)} Zeilen, {gelesen.kopf.length} Spalten, {gelesen.blatt ? `Tabellenblatt „${gelesen.blatt}“` : `Trennzeichen ${gelesen.trennzeichen}, Zeichensatz ${gelesen.zeichensatz}`}. Die App hat die Spalten vorgeschlagen, ändere sie bei Bedarf.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {ZIELFELDER.map((z) => (
              <Feld key={z.id} etikett={z.titel + ("pflicht" in z && z.pflicht ? " (Pflicht)" : "")} fuer={`zu-${z.id}`} hinweis={z.hinweis}>
                <Auswahl
                  id={`zu-${z.id}`}
                  value={zuordnung.felder[z.id] === null ? "" : String(zuordnung.felder[z.id])}
                  onChange={(e) =>
                    setZuordnung({ ...zuordnung, felder: { ...zuordnung.felder, [z.id]: e.target.value === "" ? null : Number(e.target.value) } })
                  }
                >
                  <option value="">{"pflicht" in z && z.pflicht ? "Bitte wählen" : "Nicht übernehmen"}</option>
                  {gelesen.kopf.map((k, i) => (
                    <option key={i} value={i}>
                      {k}
                      {gelesen.zeilen[0]?.[i] ? `  (z. B. ${gelesen.zeilen[0][i].slice(0, 30)})` : ""}
                    </option>
                  ))}
                </Auswahl>
              </Feld>
            ))}
          </div>
          <fieldset className="rounded-karte border border-rahmen p-4">
            <legend className="px-2 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">Kontaktweg aus mehreren Spalten</legend>
            <p className="mb-3 text-xs text-nebentext">Haken setzen bei Straße, PLZ, Telefon, E-Mail und Co. Jede Spalte wird eine Zeile im Feld Kontaktweg.</p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {gelesen.kopf.map((k, i) => {
                const an = zuordnung.kontaktweg.includes(i);
                return (
                  <label key={i} className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-feld border px-3 py-2 text-sm md:min-h-9", an ? "border-akzent/60 bg-akzent-dunkel" : "border-rahmen hover:bg-flaeche-hover")}>
                    <input
                      type="checkbox"
                      checked={an}
                      onChange={() =>
                        setZuordnung({ ...zuordnung, kontaktweg: an ? zuordnung.kontaktweg.filter((x) => x !== i) : [...zuordnung.kontaktweg, i].sort((a, b) => a - b) })
                      }
                      className="size-4 accent-[#2fc7ff]"
                    />
                    <span className="truncate">{k}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">Vorschau, erste Zeilen</p>
            <Tabelle aria-label="Vorschau der ersten Zeilen" className="min-w-[44rem]">
              <thead>
                <tr>
                  <Kopf>Firma</Kopf>
                  <Kopf>Ort</Kopf>
                  <Kopf>Mitarbeiter</Kopf>
                  <Kopf>Ansprechpartner</Kopf>
                  <Kopf>Kontaktweg</Kopf>
                </tr>
              </thead>
              <tbody>
                {zeilen.slice(0, 5).map((z, i) => (
                  <tr key={i}>
                    <Zelle className="max-w-56 truncate">{z.firma || <span className="text-fehler">fehlt</span>}</Zelle>
                    <Zelle>{z.ort || <span className="text-nebentext">–</span>}</Zelle>
                    <Zelle>{z.mitarbeiterzahl || <span className="text-nebentext">–</span>}</Zelle>
                    <Zelle className="max-w-48 truncate">{z.ansprechpartner || <span className="text-nebentext">–</span>}</Zelle>
                    <Zelle className="max-w-56 truncate text-xs text-nebentext">{z.kontaktweg.replace(/\n/g, " · ") || "–"}</Zelle>
                  </tr>
                ))}
              </tbody>
            </Tabelle>
          </div>

          <div className="flex flex-wrap justify-between gap-2">
            <Button variante="still" onClick={neuBeginnen}>
              <ArrowLeft size={16} /> Andere Datei
            </Button>
            <Button onClick={pruefen} disabled={zuordnung.felder.firma === null}>
              Prüfen
            </Button>
          </div>
        </div>
      )}

      {schritt === "pruefen" && (
        <div className="flex flex-col gap-5">
          {!pruefung ? (
            <p className="text-sm text-nebentext" aria-live="polite">
              Dubletten werden gesucht, in der Datei und gegen alle vorhandenen Leads …
            </p>
          ) : (
            <>
              <Zaehler
                eintraege={[
                  { zahl: pruefung.neu, text: "werden neu angelegt", ton: "gut" },
                  { zahl: (pruefung.dublettenVorhanden ?? 0) + (pruefung.dublettenDatei ?? 0), text: "Dubletten", ton: "warnung" },
                  { zahl: pruefung.fehlerhaft, text: "fehlerhaft", ton: "fehler" },
                ]}
              />
              <p className="text-sm text-nebentext">
                Dubletten: {zahl(pruefung.dublettenVorhanden)} gibt es schon im CRM (auch bei anderen Mitarbeitern), {zahl(pruefung.dublettenDatei)} kommen in der Datei mehrfach vor. {eigene ? "Verglichen werden Firma mit Ort, Webseite und Telefonnummer. Dubletten werden übersprungen, vorhandene Leads bleiben unverändert." : "Verglichen werden Firma und Ort ohne Rechtsform und Satzzeichen. So bekommt keine Firma zwei Briefe."}
              </p>
              {eigene && <NeueListe eintraege={pruefung.liste ?? []} gesamt={pruefung.neu ?? 0} />}
              <BerichtListe eintraege={pruefung.bericht ?? []} gesamt={(pruefung.dublettenVorhanden ?? 0) + (pruefung.dublettenDatei ?? 0) + (pruefung.fehlerhaft ?? 0)} dateiname={dateiname} />
              <div className="flex flex-wrap justify-between gap-2">
                <Button variante="still" onClick={() => setSchritt("zuordnung")} disabled={laeuft}>
                  <ArrowLeft size={16} /> Zurück zu den Spalten
                </Button>
                <Button onClick={importieren} disabled={laeuft || (pruefung.neu ?? 0) === 0}>
                  {laeuft ? "Wird importiert …" : `${zahl(pruefung.neu)} ${pruefung.neu === 1 ? "Firma" : "Firmen"} importieren`}
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {schritt === "bericht" && bericht && (
        <div className="flex flex-col gap-5">
          <p role="status" className="flex items-start gap-2 text-sm text-gut">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            Import abgeschlossen: {zahl(bericht.neu)} neu, {zahl(bericht.dubletten)} Dubletten, {zahl(bericht.fehlerhaft)} fehlerhaft.
          </p>
          <Zaehler
            eintraege={[
              { zahl: bericht.neu, text: "neu angelegt", ton: "gut" },
              { zahl: bericht.dubletten, text: "Dubletten", ton: "warnung" },
              { zahl: bericht.fehlerhaft, text: "fehlerhaft", ton: "fehler" },
            ]}
          />
          <BerichtListe eintraege={bericht.bericht ?? []} gesamt={(bericht.dubletten ?? 0) + (bericht.fehlerhaft ?? 0)} dateiname={dateiname} />
          <p className="text-sm text-nebentext">
            {eigene
              ? "Die neuen Firmen gehören dir und stehen mit dem Status „Unberührt“ in deinen Leads."
              : "Die neuen Leads sind noch niemandem zugeteilt. Verteile sie jetzt gleichmäßig und zufällig auf das Team."}
          </p>
          <div className="flex flex-wrap justify-between gap-2">
            <Button variante="neben" onClick={neuBeginnen}>
              {eigene ? "Weitere Liste" : "Weiterer Import"}
            </Button>
            {eigene ? (
              <Link href="/leads" className={knopfKlassen()}>
                Zu meinen Leads <ArrowRight size={16} />
              </Link>
            ) : (
              <Button onClick={() => setVerteilen(true)}>
                <Shuffle size={16} /> Jetzt verteilen
              </Button>
            )}
          </div>
          {!eigene && <VerteilenDialog offen={verteilen} onSchliessen={() => setVerteilen(false)} teilnehmer={teilnehmer} mischen={false} />}
        </div>
      )}
    </Karte>
  );
}

function Zaehler({ eintraege }: { eintraege: { zahl: number | undefined; text: string; ton: "gut" | "warnung" | "fehler" }[] }) {
  const farbe = { gut: "text-gut", warnung: "text-warnung", fehler: "text-fehler" } as const;
  return (
    <div className="grid grid-cols-3 gap-3">
      {eintraege.map((e) => (
        <div key={e.text} className="rounded-kachel border border-rahmen bg-flaeche/70 p-4">
          <p className={cn("font-display text-2xl font-medium tabular-nums md:text-3xl", e.zahl ? farbe[e.ton] : "text-nebentext")}>{zahl(e.zahl)}</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext md:text-[11px]">{e.text}</p>
        </div>
      ))}
    </div>
  );
}

/** Vorschau bei eigenen Listen: Diese Firmen werden angelegt. */
function NeueListe({ eintraege, gesamt }: { eintraege: NeueFirma[]; gesamt: number }) {
  if (eintraege.length === 0) return null;
  return (
    <div>
      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">Diese Firmen werden angelegt</p>
      <div className="max-h-72 overflow-y-auto rounded-karte border border-rahmen">
        <table className="w-full border-collapse text-sm" aria-label="Neue Firmen">
          <thead className="sticky top-0 bg-flaeche">
            <tr>
              <Kopf className="w-20">Zeile</Kopf>
              <Kopf>Firma</Kopf>
              <Kopf>Ort</Kopf>
            </tr>
          </thead>
          <tbody>
            {eintraege.map((e) => (
              <tr key={e.zeile}>
                <Zelle className="tabular-nums text-nebentext">{e.zeile}</Zelle>
                <Zelle>
                  {e.firma}
                  {e.hinweis && <span className="block text-xs text-warnung">{e.hinweis}</span>}
                </Zelle>
                <Zelle className="text-nebentext">{e.ort ?? "–"}</Zelle>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {gesamt > eintraege.length && <p className="mt-2 text-xs text-nebentext">Gezeigt werden {eintraege.length} von {zahl(gesamt)}.</p>}
    </div>
  );
}

function BerichtListe({ eintraege, gesamt, dateiname }: { eintraege: Fehlerzeile[]; gesamt: number; dateiname: string }) {
  if (eintraege.length === 0) return null;
  function herunterladen() {
    const blob = new Blob([berichtAlsCsv(eintraege)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Import-Bericht-${dateiname.replace(/[^\w.-]+/g, "_").replace(/\.\w+$/, "")}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">Zum Nachlesen (Zeile 1 = erste Datenzeile unter den Überschriften)</p>
        <Button variante="still" onClick={herunterladen}>
          <Download size={16} /> Als CSV
        </Button>
      </div>
      <div className="max-h-72 overflow-y-auto rounded-karte border border-rahmen">
        <table className="w-full border-collapse text-sm" aria-label="Dubletten und fehlerhafte Zeilen">
          <thead className="sticky top-0 bg-flaeche">
            <tr>
              <Kopf className="w-20">Zeile</Kopf>
              <Kopf>Firma</Kopf>
              <Kopf>Grund</Kopf>
            </tr>
          </thead>
          <tbody>
            {eintraege.slice(0, 200).map((e, i) => (
              <tr key={i}>
                <Zelle className="tabular-nums text-nebentext">{e.zeile}</Zelle>
                <Zelle className="max-w-56 truncate">{e.firma ?? "–"}</Zelle>
                <Zelle className="text-nebentext">{e.grund}</Zelle>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {gesamt > Math.min(eintraege.length, 200) && (
        <p className="mt-2 text-xs text-nebentext">
          Gezeigt werden {Math.min(eintraege.length, 200)} von {zahl(gesamt)}. {gesamt > eintraege.length ? `Die CSV enthält die ersten ${zahl(eintraege.length)}.` : "Die CSV enthält alle."}
        </p>
      )}
    </div>
  );
}
