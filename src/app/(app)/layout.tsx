import { Rahmen } from "@/components/app/rahmen";
import { Seitenleiste } from "@/components/app/seitenleiste";
import { alleSeitenTitel } from "@/components/app/menue";
import { ladeRahmen } from "@/daten/seiten";

// Alles hinter der Anmeldung wird bei jedem Aufruf frisch für den jeweiligen Nutzer gebaut.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { benutzer, freigabeAnzahl } = await ladeRahmen();
  return (
    <Rahmen seitenleiste={<Seitenleiste benutzer={benutzer} freigabeAnzahl={freigabeAnzahl} />} titel={alleSeitenTitel(benutzer)}>
      {children}
    </Rahmen>
  );
}
