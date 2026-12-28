import { kreisfarbe } from "@/lib/kreis";

/** Kleiner Farbpunkt in der Farbe der Person (aus dem Profil, sonst aus dem Schlüssel berechnet). Der Name steht daneben. */
export function Initialen({
  schluessel,
  farbe,
  gross,
}: {
  schluessel: string;
  farbe?: string;
  gross?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={`shrink-0 rounded-full ${gross ? "size-3.5" : "size-2.5"}`}
      style={{ background: farbe ?? kreisfarbe(schluessel) }}
    />
  );
}
