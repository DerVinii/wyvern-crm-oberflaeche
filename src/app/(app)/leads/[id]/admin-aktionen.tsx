"use client";

import { Archive, ArchiveRestore, Pencil, UserRoundCog } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Auswahl, Eingabe, Feld } from "@/components/ui/feld";
import { Karte } from "@/components/ui/karte";
import { cn } from "@/lib/cn";
import { ZeilenAktionen } from "../../freigabe/zeile-aktionen";
import { leadArchivieren, leadWeitergeben, stammdatenAendern } from "@/daten/leads-aktionen";
import type { Ergebnis } from "@/daten/typen";

type Person = { id: string; name: string };

/** Nur für den Admin sichtbar (die Datenbank prüft die Rolle bei jeder dieser Aktionen noch einmal). */
export function AdminAktionen({
  leadId,
  firma,
  ort,
  alteWebsite,
  leadStatus,
  archiviert,
  bearbeiter,
  personen,
}: {
  leadId: number;
  firma: string;
  ort: string | null;
  alteWebsite: string | null;
  leadStatus: string;
  archiviert: boolean;
  bearbeiter: string | null;
  personen: Person[];
}) {
  const router = useRouter();
  const [dialog, setDialog] = useState<null | "weitergeben" | "archiv" | "stammdaten">(null);
  const [meldung, setMeldung] = useState<Ergebnis | null>(null);
  const [laeuft, start] = useTransition();
  const [an, setAn] = useState("");

  function ausfuehren(f: () => Promise<Ergebnis>, danach?: () => void) {
    setMeldung(null);
    start(async () => {
      const r = await f();
      setMeldung(r);
      if (r.ok) {
        setDialog(null);
        danach?.();
      }
    });
  }

  const wahl = personen.filter((p) => p.id !== bearbeiter);

  return (
    <Karte className="p-5">
      <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
        <span className="text-akzent">06</span> / Nur Admin
      </h2>
      <div className="flex flex-wrap gap-2">
        <Button variante="neben" onClick={() => setDialog("weitergeben")}>
          <UserRoundCog size={16} /> Weitergeben an …
        </Button>
        <Button variante="neben" onClick={() => setDialog("stammdaten")}>
          <Pencil size={16} /> Stammdaten
        </Button>
        <Button variante={archiviert ? "neben" : "gefahr"} onClick={() => setDialog("archiv")}>
          {archiviert ? <ArchiveRestore size={16} /> : <Archive size={16} />} {archiviert ? "Wiederherstellen" : "Archivieren"}
        </Button>
      </div>
      {leadStatus === "Freigegeben" && (
        <div className="mt-4 flex flex-col gap-2 rounded-feld border border-warnung/40 bg-warnung/10 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">Diese Seite ist freigegeben und wartet auf deine Entscheidung.</p>
          <ZeilenAktionen id={leadId} firma={firma} />
        </div>
      )}
      {meldung && (
        <p role={meldung.ok ? "status" : "alert"} className={cn("mt-3 text-sm", meldung.ok ? "text-gut" : "text-fehler")}>
          {meldung.meldung}
        </p>
      )}

      <Dialog offen={dialog === "weitergeben"} onSchliessen={() => setDialog(null)} titel="Lead weitergeben">
        <div className="flex flex-col gap-4">
          <Feld etikett="Neuer Bearbeiter" fuer="w-an">
            <Auswahl id="w-an" value={an} onChange={(e) => setAn(e.target.value)}>
              <option value="">Bitte wählen</option>
              {wahl.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Auswahl>
          </Feld>
          <p className="text-xs text-nebentext">Die Weitergabe steht im Verlauf. Der bisherige Bearbeiter sieht den Lead danach nicht mehr.</p>
          <div className="flex justify-end gap-2">
            <Button variante="still" onClick={() => setDialog(null)}>
              Abbrechen
            </Button>
            <Button disabled={!an || laeuft} onClick={() => ausfuehren(() => leadWeitergeben(leadId, an))}>
              Weitergeben
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog offen={dialog === "archiv"} onSchliessen={() => setDialog(null)} titel={archiviert ? "Lead wiederherstellen" : "Lead archivieren"}>
        <div className="flex flex-col gap-4">
          <p className="text-sm">
            {archiviert
              ? `„${firma}“ taucht danach wieder in den Listen auf.`
              : `„${firma}“ verschwindet aus allen Listen (auch beim Mitarbeiter). Gelöscht wird nichts, du kannst es wiederherstellen.`}
          </p>
          <div className="flex justify-end gap-2">
            <Button variante="still" onClick={() => setDialog(null)}>
              Abbrechen
            </Button>
            <Button
              variante={archiviert ? "haupt" : "gefahr"}
              disabled={laeuft}
              onClick={() => ausfuehren(() => leadArchivieren(leadId, !archiviert), () => archiviert || router.push("/leads"))}
            >
              {archiviert ? "Wiederherstellen" : "Archivieren"}
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog offen={dialog === "stammdaten"} onSchliessen={() => setDialog(null)} titel="Stammdaten ändern">
        <StammdatenFormular leadId={leadId} firma={firma} ort={ort} alteWebsite={alteWebsite} onFertig={() => setDialog(null)} />
      </Dialog>
    </Karte>
  );
}

function StammdatenFormular({
  leadId,
  firma,
  ort,
  alteWebsite,
  onFertig,
}: {
  leadId: number;
  firma: string;
  ort: string | null;
  alteWebsite: string | null;
  onFertig: () => void;
}) {
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, start] = useTransition();
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const daten = new FormData(e.currentTarget);
        setFehler(null);
        start(async () => {
          const r = await stammdatenAendern(leadId, { ok: false }, daten);
          if (r.ok) onFertig();
          else setFehler(r.meldung ?? "Das hat nicht geklappt.");
        });
      }}
    >
      <Feld etikett="Firma" fuer="s-firma">
        <Eingabe id="s-firma" name="firma" defaultValue={firma} required maxLength={300} />
      </Feld>
      <Feld etikett="Ort" fuer="s-ort">
        <Eingabe id="s-ort" name="ort" defaultValue={ort ?? ""} maxLength={120} />
      </Feld>
      <Feld etikett="Alte Website" fuer="s-alte">
        <Eingabe id="s-alte" name="alte_website" defaultValue={alteWebsite ?? ""} placeholder="https://" />
      </Feld>
      {fehler && (
        <p role="alert" className="text-sm text-fehler">
          {fehler}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={laeuft}>
          Speichern
        </Button>
      </div>
    </form>
  );
}
