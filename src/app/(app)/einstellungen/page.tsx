import type { Metadata } from "next";
import { Karte } from "@/components/ui/karte";
import { ladeEinstellungen } from "@/daten/seiten";
import { EinstellungenFormular } from "./formular";

export const metadata: Metadata = { title: "Einstellungen" };

export default async function Seite() {
  const { github_organisation } = await ladeEinstellungen();
  return (
    <div className="max-w-2xl">
      <Karte className="p-5">
        <h2 className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
          <span className="text-akzent">01</span> / Für alle Mitarbeiter
        </h2>
        <EinstellungenFormular organisation={github_organisation} />
      </Karte>
    </div>
  );
}
