import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Karte, LeerZustand } from "@/components/ui/karte";
import { ladePapierkorb } from "@/daten/seiten";
import { leadNummer } from "@/lib/leads";
import { ZurueckholenKnopf } from "./zurueckholen";

export const metadata: Metadata = { title: "Papierkorb" };

const datumZeit = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", dateStyle: "medium", timeStyle: "short" });

/** Gelöschte (archivierte) Leads. Der Admin sieht alle, Mitarbeiter mit dem Zusatzrecht nur, was sie selbst gelöscht haben. */
export default async function Seite() {
  const { benutzer, liste, fehler } = await ladePapierkorb();
  if (!benutzer.darfLoeschen) redirect("/leads");
  const admin = benutzer.rolle === "admin";

  return (
    <div className="flex flex-col gap-5">
      <p className="max-w-2xl text-sm text-nebentext">
        Hier liegt, was gelöscht wurde. Mit „Zurückholen“ steht die Firma wieder {admin ? "in den Leads" : "in deinen Leads"}, mit Status und Notizen wie vorher. Endgültig gelöscht wird nichts.
      </p>
      {fehler && (
        <p role="alert" className="rounded-feld border border-fehler/50 bg-fehler/10 px-4 py-3 text-sm text-fehler">
          Der Papierkorb konnte nicht geladen werden. Bitte lade die Seite neu.
        </p>
      )}
      <Karte>
        {liste.length === 0 ? (
          <LeerZustand text="Der Papierkorb ist leer." />
        ) : (
          <ul className="divide-y divide-rahmen/70" aria-label="Gelöschte Leads">
            {liste.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-medium">{l.firma}</p>
                  <p className="text-xs text-nebentext">
                    {[
                      leadNummer(l.id),
                      l.ort,
                      l.status,
                      admin && l.bearbeiter_name && `bei ${l.bearbeiter_name}`,
                      l.geloescht_am && `gelöscht ${datumZeit.format(new Date(l.geloescht_am))}${admin && l.geloescht_von_name ? ` von ${l.geloescht_von_name}` : ""}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <ZurueckholenKnopf id={l.id} firma={l.firma} />
              </li>
            ))}
          </ul>
        )}
      </Karte>
    </div>
  );
}
