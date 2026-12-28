import { ExternalLink, Plus } from "lucide-react";
import type { Metadata } from "next";
import { Initialen } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Auswahl, Eingabe, Feld } from "@/components/ui/feld";
import { Kachel } from "@/components/ui/kachel";
import { Karte } from "@/components/ui/karte";
import { Plakette, StatusPlakette } from "@/components/ui/plakette";
import { Kopf, Tabelle, Zelle, ZweiZeilen } from "@/components/ui/tabelle";
import { adminOderLeads } from "@/daten/benutzer";
import { STATUS } from "@/lib/status";
import { BeispielDialog } from "./beispiel-dialog";

export const metadata: Metadata = { title: "Bausteine" };

const BEISPIELE = [
  { firma: "Mustermann Haustechnik GmbH", info: "Beispielstadt, 24 Mitarbeiter", person: "A. Beispiel", status: "Im Bau" as const, kuerzel: "Anna Probe" },
  { firma: "Testwerk Metallbau", info: "Teststadt, 12 Mitarbeiter", person: "B. Muster", status: "Freigegeben" as const, kuerzel: "Bernd Probe" },
  { firma: "Probe & Söhne Bedachungen", info: "Probehausen, 31 Mitarbeiter", person: "C. Probe", status: "Bestätigt" as const, kuerzel: "Anna Probe" },
];

function Abschnitt({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">{titel}</h2>
      {children}
    </section>
  );
}

// Vorführseite der Bausteine, nur für Admins.
export default async function Bausteine() {
  await adminOderLeads();
  return (
    <div className="flex flex-col gap-8">
      <p className="max-w-2xl text-sm text-nebentext">
        Diese Seite zeigt die Grundbausteine mit erfundenen Beispielen. Sie dient dem Abgleich mit dem Plan und fliegt später raus.
      </p>

      <Abschnitt titel="Knöpfe">
        <div className="flex flex-wrap gap-3">
          <Button>Hauptknopf</Button>
          <Button variante="neben">Nebenknopf</Button>
          <Button variante="still">Stiller Knopf</Button>
          <Button variante="gefahr">Archivieren</Button>
          <Button disabled>Gesperrt</Button>
          <Button>
            <Plus size={16} /> Mit Symbol
          </Button>
        </div>
      </Abschnitt>

      <Abschnitt titel="Felder">
        <Karte className="grid gap-4 p-4 sm:grid-cols-3">
          <Feld etikett="Firma" fuer="b-firma">
            <Eingabe id="b-firma" placeholder="Firmenname" />
          </Feld>
          <Feld etikett="Status" fuer="b-status">
            <Auswahl id="b-status" defaultValue="Unberührt">
              {STATUS.map((s) => (
                <option key={s.name}>{s.name}</option>
              ))}
            </Auswahl>
          </Feld>
          <Feld etikett="Nachfassen" fuer="b-datum" hinweis="Tag 4 nach dem Versand">
            <Eingabe id="b-datum" type="date" />
          </Feld>
        </Karte>
      </Abschnitt>

      <Abschnitt titel="Status-Plaketten (5 Werte)">
        <div className="flex flex-wrap gap-2">
          {STATUS.map((s) => (
            <StatusPlakette key={s.name} status={s.name} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Plakette ton="neutral">Neutral</Plakette>
          <Plakette ton="cyan">Cyan</Plakette>
          <Plakette ton="gelb">Gelb</Plakette>
          <Plakette ton="gruen">Grün</Plakette>
          <Plakette ton="rot">Rot</Plakette>
        </div>
      </Abschnitt>

      <Abschnitt titel="Kennzahl-Kacheln">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Kachel zahl={34} beschriftung="Zugeteilt" fortschritt={100} />
          <Kachel zahl={12} beschriftung="Im Bau" fortschritt={35} verzoegerung={60} />
          <Kachel zahl={3} beschriftung="Gespräche" fortschritt={9} verzoegerung={120} />
          <Kachel zahl={1} beschriftung="Abschlüsse" fortschritt={3} verzoegerung={180} />
        </div>
      </Abschnitt>

      <Abschnitt titel="Tabelle (Desktop) und Karten (Handy)">
        <div className="hidden md:block">
          <Tabelle>
            <thead>
              <tr>
                <Kopf>Firma</Kopf>
                <Kopf>Ansprechpartner</Kopf>
                <Kopf>Bearbeiter</Kopf>
                <Kopf>Status</Kopf>
                <Kopf>Website</Kopf>
                <Kopf className="text-right">Mitarbeiter</Kopf>
              </tr>
            </thead>
            <tbody>
              {BEISPIELE.map((b) => (
                <tr key={b.firma} className="transition hover:bg-flaeche-hover">
                  <Zelle>
                    <ZweiZeilen haupt={b.firma} neben={b.info} />
                  </Zelle>
                  <Zelle>{b.person}</Zelle>
                  <Zelle>
                    <span className="inline-flex items-center gap-2">
                      <Initialen schluessel={b.kuerzel} /> {b.kuerzel}
                    </span>
                  </Zelle>
                  <Zelle>
                    <StatusPlakette status={b.status} />
                  </Zelle>
                  <Zelle>
                    <span className="inline-flex items-center gap-1 text-akzent">
                      <ExternalLink size={14} /> Seite
                    </span>
                  </Zelle>
                  <Zelle rechts>{b.info.match(/\d+/)?.[0]}</Zelle>
                </tr>
              ))}
            </tbody>
          </Tabelle>
        </div>
        <div className="flex flex-col gap-3 md:hidden">
          {BEISPIELE.map((b) => (
            <Karte key={b.firma} className="flex flex-col gap-2 p-4">
              <ZweiZeilen haupt={b.firma} neben={b.info} />
              <div className="flex items-center justify-between">
                <StatusPlakette status={b.status} />
                <Initialen schluessel={b.kuerzel} />
              </div>
            </Karte>
          ))}
        </div>
      </Abschnitt>

      <Abschnitt titel="Dialog">
        <BeispielDialog />
      </Abschnitt>
    </div>
  );
}
