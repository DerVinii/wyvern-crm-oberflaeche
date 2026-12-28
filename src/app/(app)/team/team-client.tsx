"use client";

import { Check, Copy, Eye, EyeOff, KeyRound, Lock, LockOpen, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Auswahl, Eingabe, Feld } from "@/components/ui/feld";
import { cn } from "@/lib/cn";
import { FARBEN } from "@/lib/farben";
import { mitarbeiterAendern, mitarbeiterAnlegen, mitarbeiterSperren, passwortSetzen, rechteSetzen } from "@/daten/team-aktionen";
import type { TeamErgebnis } from "@/daten/typen";

const START: TeamErgebnis = { ok: false };

/** Zeigt das Startpasswort genau einmal. Es wird nirgends gespeichert. */
function ZugangsKasten({ email, passwort }: { email: string; passwort: string }) {
  const [kopiert, setKopiert] = useState(false);
  const [sichtbar, setSichtbar] = useState(true);
  return (
    <div className="flex flex-col gap-3 rounded-feld border border-warnung/40 bg-warnung/10 p-4">
      <p className="text-sm font-medium text-warnung">Startpasswort, wird nur jetzt angezeigt</p>
      <dl className="grid gap-2 text-sm">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">E-Mail</dt>
          <dd className="break-all">{email}</dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">Passwort</dt>
          <dd className="flex items-center gap-2">
            <span className="select-all break-all font-mono text-base tracking-wide" data-testid="startpasswort">
              {sichtbar ? passwort : "•".repeat(passwort.length)}
            </span>
            <button
              type="button"
              onClick={() => setSichtbar((v) => !v)}
              aria-label={sichtbar ? "Passwort verbergen" : "Passwort anzeigen"}
              aria-pressed={sichtbar}
              title={sichtbar ? "Passwort verbergen" : "Passwort anzeigen"}
              data-testid="passwort-auge"
              className="flex size-8 shrink-0 items-center justify-center rounded-feld text-nebentext transition hover:text-inhalt"
            >
              {sichtbar ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </dd>
        </div>
      </dl>
      <Button
        variante="neben"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(passwort);
            setKopiert(true);
          } catch {
            setKopiert(false);
          }
        }}
      >
        {kopiert ? <Check size={16} /> : <Copy size={16} />} {kopiert ? "Kopiert" : "Passwort kopieren"}
      </Button>
      <p className="text-xs text-nebentext">
        Gib es dem Mitarbeiter persönlich weiter (nicht per Mail). Beim ersten Anmelden muss er ein eigenes Passwort wählen. Schließt du dieses Fenster, ist es weg. Dann hilft „Passwort setzen“.
      </p>
    </div>
  );
}

export function AnlegenKnopf() {
  const [offen, setOffen] = useState(false);
  // Jedes Öffnen baut den Dialog neu auf: kein altes Startpasswort und keine alten Eingaben bleiben stehen.
  const [lauf, setLauf] = useState(0);
  return (
    <>
      <Button
        onClick={() => {
          setLauf((n) => n + 1);
          setOffen(true);
        }}
      >
        <UserPlus size={16} /> Mitarbeiter anlegen
      </Button>
      {offen && <AnlegenDialog key={lauf} onSchliessen={() => setOffen(false)} />}
    </>
  );
}

function AnlegenDialog({ onSchliessen }: { onSchliessen: () => void }) {
  const [stand, aktion, laeuft] = useActionState(mitarbeiterAnlegen, START);
  const [farbe, setFarbe] = useState<string>(FARBEN[1]);

  return (
    <Dialog offen onSchliessen={onSchliessen} titel={stand.ok ? "Mitarbeiter angelegt" : "Mitarbeiter anlegen"}>
      {stand.ok && stand.zugang ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm">{stand.meldung}</p>
          <ZugangsKasten email={stand.zugang.email} passwort={stand.zugang.passwort} />
          <div className="flex justify-end">
            <Button onClick={onSchliessen}>Fertig</Button>
          </div>
        </div>
      ) : (
        <form action={aktion} className="flex flex-col gap-4" noValidate>
          <Feld etikett="Name" fuer="t-name" fehler={stand.felder?.name}>
            <Eingabe id="t-name" name="name" autoComplete="off" maxLength={80} defaultValue={stand.werte?.name} required />
          </Feld>
          <Feld etikett="E-Mail" fuer="t-email" fehler={stand.felder?.email} hinweis="Damit meldet sich die Person an.">
            <Eingabe id="t-email" name="email" type="email" autoComplete="off" maxLength={254} defaultValue={stand.werte?.email} required />
          </Feld>
          <div className="grid grid-cols-2 gap-4">
            <Feld etikett="Rolle" fuer="t-rolle">
              <Auswahl id="t-rolle" name="rolle" defaultValue={stand.werte?.rolle ?? "mitarbeiter"}>
                <option value="mitarbeiter">Mitarbeiter</option>
                <option value="admin">Admin</option>
              </Auswahl>
            </Feld>
          </div>
          <fieldset>
            <legend className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">Farbe</legend>
            <input type="hidden" name="farbe" value={farbe} />
            <div className="flex flex-wrap gap-2">
              {FARBEN.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-label={`Farbe ${f}`}
                  aria-pressed={farbe === f}
                  onClick={() => setFarbe(f)}
                  className={cn("size-8 rounded-full border-2 transition", farbe === f ? "border-inhalt" : "border-transparent hover:border-rahmen-stark")}
                  style={{ background: f }}
                />
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-10 items-center gap-3 text-sm">
            <input type="checkbox" name="verteilung" defaultChecked={stand.werte?.verteilung ?? true} className="size-4 accent-[var(--color-akzent)]" />
            Nimmt an der Verteilung teil
          </label>
          {stand.meldung && !stand.ok && !stand.felder && (
            <p role="alert" className="text-sm text-fehler">
              {stand.meldung}
            </p>
          )}
          <p className="text-xs text-nebentext">Das Startpasswort erzeugt die App und zeigt es dir danach einmal an. Es gibt keine E-Mail-Einladung.</p>
          <div className="flex justify-end gap-2">
            <Button variante="still" onClick={onSchliessen}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={laeuft}>
              {laeuft ? "Legt an …" : "Anlegen"}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

export function ZeilenAktionen({
  id,
  name,
  aktiv,
  ich,
  neueLeads,
}: {
  id: string;
  name: string;
  aktiv: boolean;
  ich: boolean;
  neueLeads: number;
}) {
  const [dialog, setDialog] = useState<null | "sperren" | "passwort">(null);
  const [meldung, setMeldung] = useState<TeamErgebnis | null>(null);
  const [zurueck, setZurueck] = useState(true);
  const [laeuft, start] = useTransition();

  function ausfuehren(f: () => Promise<TeamErgebnis>, schliessen = true) {
    setMeldung(null);
    start(async () => {
      const r = await f();
      setMeldung(r);
      if (r.ok) {
        if (schliessen) setDialog(null);
      }
    });
  }

  function schliessen() {
    setDialog(null);
    setMeldung(null);
  }

  if (ich) return <span className="text-xs text-nebentext">Du</span>;

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-1.5">
        <Button variante="neben" aria-label={`Passwort für ${name} setzen`} title="Passwort setzen" onClick={() => { setMeldung(null); setDialog("passwort"); }}>
          <KeyRound size={16} /> <span className="hidden 2xl:inline">Passwort</span>
        </Button>
        {aktiv ? (
          <Button variante="gefahr" aria-label={`${name} sperren`} title="Sperren" onClick={() => { setMeldung(null); setDialog("sperren"); }}>
            <Lock size={16} /> <span className="hidden 2xl:inline">Sperren</span>
          </Button>
        ) : (
          <Button variante="neben" disabled={laeuft} aria-label={`${name} entsperren`} title="Entsperren" onClick={() => ausfuehren(() => mitarbeiterSperren(id, false, false))}>
            <LockOpen size={16} /> <span className="hidden 2xl:inline">Entsperren</span>
          </Button>
        )}
      </div>
      {meldung && !dialog && (
        <p role={meldung.ok ? "status" : "alert"} className={cn("max-w-56 text-right text-xs", meldung.ok ? "text-gut" : "text-fehler")}>
          {meldung.meldung}
        </p>
      )}

      <Dialog offen={dialog === "sperren"} onSchliessen={schliessen} titel={`${name} sperren`}>
        <div className="flex flex-col gap-4">
          <p className="text-sm">
            Danach kommt {name} nicht mehr hinein, auch nicht mit einer noch offenen Sitzung. Nichts wird gelöscht, du kannst wieder entsperren.
          </p>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={zurueck} onChange={(e) => setZurueck(e.target.checked)} className="mt-0.5 size-4 accent-[var(--color-akzent)]" />
            <span>
              Unberührte Leads (Status „Unberührt“) zurück in den Topf legen
              <span className="block text-xs text-nebentext">
                Gerade {neueLeads} {neueLeads === 1 ? "Lead" : "Leads"}. Angefangene Leads gibst du gezielt in der Leadliste weiter.
              </span>
            </span>
          </label>
          {meldung && !meldung.ok && (
            <p role="alert" className="text-sm text-fehler">
              {meldung.meldung}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variante="still" onClick={schliessen}>
              Abbrechen
            </Button>
            <Button variante="gefahr" disabled={laeuft} onClick={() => ausfuehren(() => mitarbeiterSperren(id, true, zurueck))}>
              Sperren
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog offen={dialog === "passwort"} onSchliessen={schliessen} titel={`Passwort für ${name} setzen`}>
        <div className="flex flex-col gap-4">
          {meldung?.ok && meldung.zugang ? (
            <>
              <p className="text-sm">{meldung.meldung}</p>
              <ZugangsKasten email={meldung.zugang.email} passwort={meldung.zugang.passwort} />
              <div className="flex justify-end">
                <Button onClick={schliessen}>Fertig</Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm">
                Die App erzeugt ein neues Startpasswort und zeigt es dir einmal an. Das alte Passwort gilt danach nicht mehr. {name} muss beim nächsten Anmelden ein eigenes wählen.
              </p>
              {meldung && !meldung.ok && (
                <p role="alert" className="text-sm text-fehler">
                  {meldung.meldung}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <Button variante="still" onClick={schliessen}>
                  Abbrechen
                </Button>
                <Button disabled={laeuft} onClick={() => ausfuehren(() => passwortSetzen(id), false)}>
                  Neues Passwort erzeugen
                </Button>
              </div>
            </>
          )}
        </div>
      </Dialog>
    </div>
  );
}

/** Haken „nimmt an der Verteilung teil“ direkt in der Zeile (zeigt die Änderung sofort, bei einem Fehler springt er zurück). */
export function VerteilungsHaken({ id, name, wert }: { id: string; name: string; wert: boolean }) {
  const router = useRouter();
  const [laeuft, start] = useTransition();
  const [lokal, setLokal] = useState(wert);
  const [fehler, setFehler] = useState<string | null>(null);
  return (
    <div>
      <input
        type="checkbox"
        checked={lokal}
        disabled={laeuft}
        aria-label={`${name} nimmt an der Verteilung teil`}
        onChange={(e) => {
          const neu = e.target.checked;
          setLokal(neu);
          start(async () => {
            const r = await mitarbeiterAendern(id, { verteilung: neu });
            if (!r.ok) {
              setLokal(!neu);
              setFehler(r.meldung ?? "Das hat nicht geklappt.");
              router.refresh(); // im Erfolgsfall bringt die Aktion die frische Seite schon mit
            } else {
              setFehler(null);
            }
          });
        }}
        className="size-4 accent-[var(--color-akzent)]"
      />
      {fehler && (
        <p role="alert" className="text-xs text-fehler">
          {fehler}
        </p>
      )}
    </div>
  );
}

/** Zusatzrechte je Person. Bei Admins gibt es nichts zu schalten, sie dürfen beides ohnehin. */
export function RechteHaken({ id, name, admin, loeschen, importieren }: { id: string; name: string; admin: boolean; loeschen: boolean; importieren: boolean }) {
  if (admin) return <span className="text-xs text-nebentext">darf alles</span>;
  return (
    <div className="flex flex-col gap-1.5">
      <RechtHaken id={id} name={name} recht="loeschen" titel="Leads löschen" wert={loeschen} />
      <RechtHaken id={id} name={name} recht="importieren" titel="Listen einfügen" wert={importieren} />
    </div>
  );
}

function RechtHaken({ id, name, recht, titel, wert }: { id: string; name: string; recht: "loeschen" | "importieren"; titel: string; wert: boolean }) {
  const router = useRouter();
  const [laeuft, start] = useTransition();
  const [lokal, setLokal] = useState(wert);
  const [fehler, setFehler] = useState<string | null>(null);
  return (
    <div>
      <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap text-xs">
        <input
          type="checkbox"
          checked={lokal}
          disabled={laeuft}
          aria-label={`${name}: ${titel}`}
          onChange={(e) => {
            const neu = e.target.checked;
            setLokal(neu);
            setFehler(null);
            start(async () => {
              const r = await rechteSetzen(id, { [recht]: neu });
              if (r.ok) return;
              setLokal(!neu);
              setFehler(r.meldung ?? "Das hat nicht geklappt.");
              router.refresh();
            });
          }}
          className="size-4 accent-[var(--color-akzent)]"
        />
        {titel}
      </label>
      {fehler && (
        <p role="alert" className="text-xs text-fehler">
          {fehler}
        </p>
      )}
    </div>
  );
}
