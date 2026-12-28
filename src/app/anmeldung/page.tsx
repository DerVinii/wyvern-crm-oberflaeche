import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppInstallieren } from "@/components/app/app-installieren";
import { Logo } from "@/components/app/logo";
import { ADMIN_NAME } from "@/daten/angaben";
import { istAngemeldet } from "@/daten/seiten";
import { AnmeldeFormular } from "./formular";

export const metadata: Metadata = { title: "Anmelden" };

export default async function AnmeldeSeite() {
  if (await istAngemeldet()) redirect("/leads");

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="einblenden w-full max-w-sm">
        <div className="rounded-kachel border border-rahmen bg-flaeche/80 p-6 shadow-leuchten-weich backdrop-blur-xl sm:p-8">
          <Logo gross />
          <h1 className="mt-8 font-display text-xl font-medium">Anmelden</h1>
          <p className="mb-6 mt-1.5 text-sm text-nebentext">Melde dich mit dem Zugang an, den du von {ADMIN_NAME} bekommen hast.</p>
          <AnmeldeFormular />
        </div>
        <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-nebentext">
          Zugang nur auf Einladung
        </p>
        <div className="mt-4 flex justify-center">
          <AppInstallieren immerAnbieten />
        </div>
      </div>
    </main>
  );
}
