import { AlertTriangle, ExternalLink, Phone, Search } from "lucide-react";
import { Karte } from "@/components/ui/karte";
import { knopfKlassen } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { WEBSEITEN_HINWEIS, firmaInfo, googleLink, kurzeAdresse, sichererLink, webseitenStatus } from "@/lib/firma-info";

type Basis = { firma: string; ort: string | null; alte_website: string | null; kontaktweg: string | null };

/** Lead-Seite: alle Importdaten zur Firma. Bewusst nur Firmen-Daten, nichts zu Versand, Nachfassen oder Admin. */
export function FirmaKarte({ lead, mitarbeiterzahl }: { lead: Basis; mitarbeiterzahl: number | null }) {
  const info = firmaInfo(lead.kontaktweg);
  const link = sichererLink(lead.alte_website);
  const status = webseitenStatus(link, info.zustand);
  const problem = status === "fehlt" || status === "defekt";
  const telefonLink = info.telefon ? `tel:${info.telefon.replace(/[^\d+]/g, "")}` : null;
  return (
    <Karte className="p-5">
      <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
        <span className="text-akzent">A</span> / Die Firma heute (aus der Leadliste)
      </h2>
      <div className="flex flex-wrap items-center gap-3">
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" className={knopfKlassen("haupt")}>
            <ExternalLink size={16} /> Webseite ansehen
          </a>
        )}
        <a href={googleLink(lead.firma, lead.ort)} target="_blank" rel="noopener noreferrer" className={knopfKlassen("neben")}>
          <Search size={16} /> Firma googeln
        </a>
      </div>

      {status !== "ok" && (
        <p
          role={problem ? "alert" : "status"}
          className={cn(
            "mt-4 flex items-start gap-2 rounded-feld border px-3 py-2 text-sm",
            problem ? "border-fehler/50 bg-fehler/10 text-fehler" : "border-warnung/50 bg-warnung/10 text-warnung",
          )}
        >
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>
            <strong>{WEBSEITEN_HINWEIS[status]}.</strong>
            {status === "fehlt" ? " Die Firma hat keinen Link in der Leadliste." : ""}
          </span>
        </p>
      )}

      <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <Eintrag titel="Aktuelle Webseite der Firma">
          {link ? (
            <a href={link} target="_blank" rel="noopener noreferrer" className="break-all text-akzent hover:text-akzent-hell">
              {kurzeAdresse(link)}
            </a>
          ) : (
            <span className="text-nebentext">keine</span>
          )}
        </Eintrag>
        <Eintrag titel="Webseiten-Zustand">{info.zustand ?? <span className="text-nebentext">nicht erfasst</span>}</Eintrag>
        <Eintrag titel="Ort">{lead.ort || <span className="text-nebentext">–</span>}</Eintrag>
        <Eintrag titel="Telefon">
          {info.telefon ? (
            <a href={telefonLink ?? undefined} className="inline-flex items-center gap-1.5 text-akzent hover:text-akzent-hell">
              <Phone size={14} /> {info.telefon}
            </a>
          ) : (
            <span className="text-nebentext">–</span>
          )}
        </Eintrag>
        <Eintrag titel="Größe">
          {mitarbeiterzahl != null ? `${mitarbeiterzahl} Mitarbeiter` : <span className="text-nebentext">nicht bekannt</span>}
        </Eintrag>
        {info.quelle && <Eintrag titel="Quelle">{info.quelle}</Eintrag>}
        {info.sonstige.map((s, i) => (
          <Eintrag key={i} titel={s.name || "Adresse"}>
            {s.wert}
          </Eintrag>
        ))}
      </dl>
      <p className="mt-4 text-xs text-nebentext">
        Das ist die bisherige Webseite der Firma. Deine selbstgebaute neue Webseite trägst du weiter unten bei „Neue Website“ ein.
      </p>
    </Karte>
  );
}

function Eintrag({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-nebentext">{titel}</dt>
      <dd className="mt-0.5 break-words">{children}</dd>
    </div>
  );
}
