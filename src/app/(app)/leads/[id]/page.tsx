import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/app/link";
import { notFound } from "next/navigation";
import { Initialen } from "@/components/ui/avatar";
import { FirmaKarte } from "@/components/app/firma-infos";
import { Karte } from "@/components/ui/karte";
import { StatusPlakette } from "@/components/ui/plakette";
import { ladeLead } from "@/daten/seiten";
import { datumDe, leadNummer } from "@/lib/leads";
import type { AlleStatusName } from "@/lib/status";
import { AdminAktionen } from "./admin-aktionen";
import { LeadFormular, type LeadDaten } from "./lead-formular";
import { LoeschenKnopf } from "./loeschen-knopf";

export const metadata: Metadata = { title: "Lead" };

function zeitpunkt(iso: string) {
  return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short" });
}

export default async function LeadSeite({ params }: { params: Promise<{ id: string }> }) {
  const { id: idRoh } = await params;
  const id = /^[1-9]\d{0,15}$/.test(idRoh) ? Number(idRoh) : NaN;
  if (!Number.isSafeInteger(id)) notFound();

  // Fremde oder gelöschte Leads sind für Mitarbeiter schlicht nicht da. Den Verlauf bekommt nur der Admin.
  const { benutzer, lead: l, profile: personen, verlauf } = await ladeLead(id);
  if (!l) notFound();
  const admin = benutzer.rolle === "admin";
  const profile = new Map(personen.map((p) => [p.id, p]));
  const bearb = l.bearbeiter ? profile.get(l.bearbeiter) : undefined;
  const freigeber = l.freigegeben_von ? profile.get(l.freigegeben_von) : undefined;

  const STATUS_TEXT: Record<AlleStatusName, string> = {
    Unberührt: "Noch nicht angefangen. Stelle den Status auf „Im Bau“, sobald du arbeitest.",
    "Im Bau": "In Arbeit. Trage Website-Link und GitHub-Repo ein, dann kannst du auf „Freigegeben“ stellen.",
    Freigegeben: "Wartet auf die Prüfung durch den Admin.",
    Abgelehnt: "Abgelehnt. Die Begründung steht in den Notizen. Nach der Nacharbeit wieder auf „Freigegeben“ stellen.",
    "Versendet 1": "Die erste E-Mail ist raus.",
    "Versendet 2": "Die zweite E-Mail ist raus.",
    "Versendet 3": "Die dritte E-Mail ist raus.",
    "Kein Interesse": "Der Kunde hat in der Antwort abgesagt.",
    "Im Gespräch": "Der Kunde hat geantwortet, einen Termin gibt es noch nicht.",
    "Termin gebucht": "Im Verlauf wurde ein Termin vereinbart.",
    Gekauft: "Der Kunde hat zugesagt.",
    Wiedervorlage: `Der Kunde möchte, dass man sich später meldet${l.wiedervorlage_am ? `: Wiedervorlage am ${datumDe(l.wiedervorlage_am)}` : ""}.`,
    Bestätigt: `Bestätigt${l.freigegeben_am ? ` am ${datumDe(l.freigegeben_am.slice(0, 10))}` : ""}${freigeber ? ` von ${freigeber.name}` : ""}. Der Lead ist abgehakt und nicht mehr änderbar.`,
  };

  const daten: LeadDaten = {
    id: l.id,
    firma: l.firma,
    ort: l.ort,
    mitarbeiterzahl: l.mitarbeiterzahl,
    ansprechpartner: l.ansprechpartner,
    kontaktweg: l.kontaktweg,
    status: l.status,
    wiedervorlage_am: l.wiedervorlage_am,
    website_url: l.website_url,
    repo_url: l.repo_url,
    notizen: l.notizen,
    alte_website: l.alte_website,
    punkte: l.punkte,
    stunden_bau: l.stunden_bau,
    statusText: STATUS_TEXT[l.status],
  };

  const verlaufZeilen = verlauf.filter((v) => v.feld !== "freigabe");
  const name = (uuid: string | null) => (uuid ? (profile.get(uuid)?.name ?? "Unbekannt") : "niemand");
  const verlaufText = (v: { feld: string; alt: string | null; neu: string | null }) => {
    if (v.feld === "bearbeiter") return `Bearbeiter: ${name(v.alt)} → ${name(v.neu)}`;
    if (v.feld === "archiviert") return v.neu === "true" ? "Archiviert" : "Wiederhergestellt";
    if (v.feld === "ergebnis") return `Ergebnis: ${v.alt ?? "offen"} → ${v.neu ?? "offen"}`;
    if (v.feld === "status") return `Status: ${v.alt ?? "leer"} → ${v.neu ?? "leer"}`;
    const DATUM: Record<string, string> = { versand_am: "Versand", antwort_am: "Antwort am", gespraech_am: "Gespräch am", wiedervorlage_am: "Wiedervorlage am" };
    if (DATUM[v.feld]) {
      const d = (x: string | null) => (x ? datumDe(x.slice(0, 10)) : "leer");
      return `${DATUM[v.feld]}: ${d(v.alt)} → ${d(v.neu)}`;
    }
    return `${v.feld}: ${v.alt ?? "leer"} → ${v.neu ?? "leer"}`;
  };

  return (
    <div className="flex flex-col gap-5">
      <Link href="/leads" className="inline-flex w-fit items-center gap-2 text-sm text-nebentext transition hover:text-inhalt">
        <ArrowLeft size={16} /> {admin ? "Alle Leads" : "Meine Leads"}
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">{leadNummer(l.id)}</p>
          <h2 className="mt-1 break-words font-display text-2xl font-medium leading-tight">{l.firma}</h2>
          {l.archiviert && <p className="mt-1 text-xs text-warnung">Archiviert</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusPlakette status={l.status} />
          {bearb ? (
            <span className="inline-flex items-center gap-2 text-sm">
              <Initialen schluessel={bearb.id} farbe={bearb.farbe} />
              {bearb.name}
            </span>
          ) : (
            <span className="text-sm text-nebentext">{l.bearbeiter ? "" : "Nicht verteilt"}</span>
          )}
        </div>
      </header>

      <FirmaKarte lead={{ firma: l.firma, ort: l.ort, alte_website: l.alte_website, kontaktweg: l.kontaktweg }} mitarbeiterzahl={l.mitarbeiterzahl} />

      <LeadFormular lead={daten} admin={admin} autor={benutzer.name} />

      {!admin && benutzer.darfLoeschen && l.status !== "Bestätigt" && <LoeschenKnopf leadId={l.id} firma={l.firma} />}

      {admin && l.admin_notizen && (
        <Karte className="p-5">
          <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
            <span className="text-akzent">05</span> / Admin-Notizen
          </h2>
          <p className="whitespace-pre-line text-sm">{l.admin_notizen}</p>
          <p className="mt-3 text-xs text-nebentext">Nur für den Admin sichtbar. Die Einträge zur Wiedervorlage schreibt die Datenbank automatisch.</p>
        </Karte>
      )}

      {admin && (
        <>
          <AdminAktionen
            leadId={l.id}
            firma={l.firma}
            ort={l.ort}
            alteWebsite={l.alte_website}
            leadStatus={l.status}
            archiviert={l.archiviert}
            bearbeiter={l.bearbeiter}
            personen={[...profile.values()].filter((p) => p.aktiv).map((p) => ({ id: p.id, name: p.name }))}
          />
          <Karte className="p-5">
            <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
              <span className="text-akzent">07</span> / Verlauf
            </h2>
            {verlaufZeilen.length === 0 ? (
              <p className="text-sm text-nebentext">Noch keine Änderungen an Status oder Bearbeiter.</p>
            ) : (
              <ul className="divide-y divide-rahmen/70 text-sm">
                {verlaufZeilen.map((v) => (
                  <li key={v.id} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:gap-4">
                    <span className="w-36 shrink-0 text-xs tabular-nums text-nebentext">{zeitpunkt(v.am)}</span>
                    <span className="flex-1">{verlaufText(v)}</span>
                    <span className="text-xs text-nebentext">{name(v.wer)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Karte>
        </>
      )}
    </div>
  );
}
