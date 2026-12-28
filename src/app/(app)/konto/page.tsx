import type { Metadata } from "next";
import { Initialen } from "@/components/ui/avatar";
import { Karte } from "@/components/ui/karte";
import { benutzerOderAnmeldung } from "@/daten/benutzer";
import { PasswortFormular } from "./passwort-formular";

export const metadata: Metadata = { title: "Konto" };

export default async function KontoSeite() {
  const b = await benutzerOderAnmeldung();
  return (
    <div className="flex max-w-xl flex-col gap-5">
      {b.passwortAendern && (
        <p role="status" className="rounded-feld border border-warnung/50 bg-warnung/10 px-4 py-3 text-sm text-warnung">
          Du hast noch das Startpasswort. Bitte setze zuerst ein eigenes Passwort, danach kannst du mit den Leads arbeiten.
        </p>
      )}
      <Karte className="p-5">
        <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
          <span className="text-akzent">01</span> / Profil
        </h2>
        <div className="flex items-center gap-4">
          <Initialen schluessel={b.email || b.id} farbe={b.farbe} gross />
          <div className="leading-tight">
            <p className="font-medium">{b.name}</p>
            <p className="text-xs text-nebentext">{b.email}</p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">Rolle</dt>
            <dd className="mt-1">{b.rolle === "admin" ? "Admin" : "Mitarbeiter"}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-nebentext">Name und Rolle ändert der Admin.</p>
      </Karte>
      <Karte className="p-5">
        <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
          <span className="text-akzent">02</span> / Passwort ändern
        </h2>
        <PasswortFormular />
      </Karte>
    </div>
  );
}
