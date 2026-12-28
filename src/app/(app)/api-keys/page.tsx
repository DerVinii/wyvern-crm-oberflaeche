import type { Metadata } from "next";
import { Karte, LeerZustand } from "@/components/ui/karte";
import { CRM_ADRESSE, GITHUB_VORLAGE } from "@/daten/angaben";
import { ladeApiKeys } from "@/daten/seiten";
import { ErzeugenKnopf, LoeschenKnopf } from "./keys-client";
import { ListenAnleitung, VerbindenAndere, VerbindenAnleitung } from "./verbinden";

export const metadata: Metadata = { title: "API-Keys" };

const datumZeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", dateStyle: "medium", timeStyle: "short" });
/** Höchstens so viele aktive Keys pro Person. */
const MAX_AKTIVE_KEYS = 3;

const zeit = (x: string | null) => (x ? datumZeit.format(new Date(x)) : "noch nie");

export default async function Seite() {
  const { ich, keys, profile, fehler } = await ladeApiKeys();
  const admin = ich.rolle === "admin";
  const namen = new Map(profile.map((p) => [p.id, p.name]));
  const personen = profile.filter((p) => p.aktiv).map((p) => ({ id: p.id, name: p.name }));
  // Keys gesperrter Personen gelten nicht. Sie erscheinen wieder, falls die Person entsperrt wird.
  const gesperrte = new Set(profile.filter((p) => !p.aktiv).map((p) => p.id));
  const liste = keys.filter((k) => !gesperrte.has(k.nutzer));
  const meineAktiven = liste.filter((k) => k.nutzer === ich.id).length;
  // Der Admin liest Listen über seinen eigenen Import ein und verteilt sie danach.
  const darfListen = !admin && ich.darfImportieren;
  const voll = meineAktiven >= MAX_AKTIVE_KEYS;

  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-nebentext">
          {admin
            ? "Mit einem API-Key trägt Claude Code beim Bauen einer Webseite Status, Website-Link und Repo-Link selbst ins CRM ein. Jeder Key gehört zu einer Person und darf genau das, was diese Person im CRM darf."
            : `Mit deinem API-Key trägt Claude Code beim Bauen einer Webseite Status, Website-Link und Repo-Link selbst bei deinen Leads ein. Deinen Key erzeugst du hier selbst mit „Key erzeugen“. Du kannst bis zu ${MAX_AKTIVE_KEYS} Keys haben, zum Beispiel einen pro Rechner.`}
        </p>
        {admin ? (
          <ErzeugenKnopf personen={personen} />
        ) : (
          <ErzeugenKnopf darfListen={darfListen} gesperrt={voll ? `Du hast schon ${MAX_AKTIVE_KEYS} Keys. Lösche zuerst einen alten, dann kannst du einen neuen erzeugen.` : undefined} />
        )}
      </div>

      {fehler && (
        <p role="alert" className="rounded-feld border border-warnung/50 bg-warnung/10 px-4 py-3 text-sm text-warnung">
          Die Keys konnten nicht geladen werden. Bitte lade die Seite neu.
        </p>
      )}

      <Karte className="p-0">
        {liste.length === 0 ? (
          <LeerZustand text={admin ? "Noch keine Keys. Erzeuge den ersten mit „Key erzeugen“." : "Du hast noch keinen API-Key. Erzeuge dir oben mit „Key erzeugen“ deinen ersten."} />
        ) : (
          <ul className="divide-y divide-rahmen/70" aria-label="API-Keys">
            {liste.map((k) => (
              <li key={k.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                <div className="min-w-0 basis-full md:flex-1 md:basis-0">
                  <p className="truncate font-medium">
                    {k.name}
                    {admin && <span className="font-normal text-nebentext"> · {namen.get(k.nutzer) ?? "unbekannt"}</span>}
                  </p>
                  <p className="text-xs text-nebentext">
                    <span className="font-mono">{k.anfang}…</span> · erzeugt {zeit(k.angelegt_am)} · zuletzt benutzt {zeit(k.zuletzt_benutzt_am)}
                  </p>
                </div>
                {(admin || k.nutzer === ich.id) && (
                  <div className="ml-auto">
                    <LoeschenKnopf id={k.id} name={k.name} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Karte>

      {darfListen && (
        <Karte className="p-5 text-sm" id="liste">
          <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
            <span className="text-akzent">i</span> / Firmenliste mit Claude einfügen
          </h2>
          <ListenAnleitung hatKey={meineAktiven > 0} />
        </Karte>
      )}

      <Karte className="p-5 text-sm">
        <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
          <span className="text-akzent">i</span> / Mit Claude verbinden
        </h2>
        <p className="mb-3 text-nebentext">
          Einmal verbinden, dann kannst du Claude Code direkt nach {admin ? "den" : "deinen"} Leads fragen und Status, Website-Link und Repo-Link setzen lassen. Du brauchst dafür einen
          API-Key von oben.
        </p>
        <VerbindenAnleitung />
        <VerbindenAndere />
      </Karte>

      <Karte className="p-5 text-sm">
        <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
          <span className="text-akzent">i</span> / Beim Bauen einer Webseite
        </h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-nebentext">
          <li>
            {admin
              ? `Jeder Mitarbeiter erzeugt sich seinen Key hier selbst (höchstens ${MAX_AKTIVE_KEYS} pro Person). Für andere erzeugen kann nur der Admin.`
              : "Oben mit „Key erzeugen“ einen Key erzeugen. Er wird nur ein einziges Mal angezeigt, also gleich kopieren."}
          </li>
          <li>
            Den Key auf dem eigenen Rechner als Umgebungsvariable <code className="font-mono text-inhalt">CRM_API_KEY</code> eintragen (nie in ein Repo oder eine Datei im Projekt).
          </li>
          <li>
            Neue Kunden-Webseiten mit der GitHub-Vorlage <span className="text-inhalt">{GITHUB_VORLAGE}</span> anlegen. Deren Anleitung sagt Claude Code, wann es das CRM aufruft.
          </li>
          <li>
            Adresse der API: <code className="font-mono text-inhalt">{CRM_ADRESSE}/api/v1</code>
          </li>
        </ol>
      </Karte>
    </div>
  );
}
