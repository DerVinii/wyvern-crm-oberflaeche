import type { Metadata } from "next";
import { ADMIN_NAME } from "@/daten/angaben";
import { Logo } from "@/components/app/logo";
import { abmelden } from "@/daten/anmeldung-aktionen";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Kein Zugang" };

/** Angemeldet, aber ohne aktives Profil (gesperrt oder nie angelegt). */
export default function KeinZugangSeite() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="einblenden w-full max-w-sm">
        <div className="rounded-kachel border border-rahmen bg-flaeche/80 p-6 shadow-leuchten-weich backdrop-blur-xl sm:p-8">
          <Logo gross />
          <h1 className="mt-8 font-display text-xl font-medium">Kein Zugang</h1>
          <p className="mb-6 mt-1.5 text-sm text-nebentext">
            Dein Konto ist gesperrt oder noch nicht freigeschaltet. Bitte wende dich an {ADMIN_NAME}.
          </p>
          <form action={abmelden}>
            <Button type="submit" variante="neben" breit>
              Abmelden
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
