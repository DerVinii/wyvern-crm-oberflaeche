"use client";

import { Compass, Download, Ellipsis, EllipsisVertical, MonitorDown, PanelTop, Share, SquarePlus, ToggleRight, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { geraetErkennen, laeuftAlsApp, merkerLesen, merkerSetzen, schonInstalliert, type Geraet } from "@/lib/app-installation";
import { CRM_ADRESSE } from "@/daten/angaben";
import { cn } from "@/lib/cn";

type Schritt = { bilder: LucideIcon[]; text: string; knopf: string; danach?: string };
type Anleitung = { titel: string; schritte: Schritt[]; hinweis?: string };

const HOME: Schritt = {
  bilder: [SquarePlus],
  text: "In der Liste nach unten scrollen und antippen:",
  knopf: "Zum Home-Bildschirm",
  danach: "Heißt je nach iOS auch „Zu Home-Bildschirm hinzufügen“.",
};
const HINZUFUEGEN: Schritt = {
  bilder: [ToggleRight],
  text: "„Als Web-App öffnen“ anlassen (falls angezeigt), dann oben rechts:",
  knopf: "Hinzufügen",
};
const NEU_ANMELDEN = "Danach liegt das CRM als Symbol bei deinen Apps. Beim ersten Öffnen meldest du dich dort einmal an.";

const ANLEITUNGEN: Record<Geraet, Anleitung> = {
  iphone: {
    titel: "Auf dem iPhone installieren",
    schritte: [
      { bilder: [Ellipsis, Share], text: "Unten in Safari antippen (bei neueren iPhones zuerst die drei Punkte):", knopf: "Teilen" },
      HOME,
      HINZUFUEGEN,
    ],
    hinweis: `${NEU_ANMELDEN} Findest du „Teilen“ nicht, öffne die Seite in Safari.`,
  },
  "iphone-anderer": {
    titel: "Auf dem iPhone installieren",
    schritte: [
      { bilder: [Share], text: "In der Adresszeile oder im Menü antippen:", knopf: "Teilen" },
      HOME,
      HINZUFUEGEN,
    ],
    hinweis: `${NEU_ANMELDEN} Klappt es hier nicht, öffne die Seite in Safari.`,
  },
  ipad: {
    titel: "Auf dem iPad installieren",
    schritte: [{ bilder: [Share], text: "Oben neben der Adresszeile antippen:", knopf: "Teilen" }, HOME, HINZUFUEGEN],
    hinweis: NEU_ANMELDEN,
  },
  android: {
    titel: "Auf Android installieren",
    schritte: [
      { bilder: [EllipsisVertical], text: "Oben rechts in Chrome das Menü öffnen:", knopf: "Drei Punkte" },
      { bilder: [MonitorDown], text: "Im Menü antippen:", knopf: "Zum Startbildschirm hinzufügen" },
      { bilder: [Download], text: "Im nächsten Fenster bestätigen:", knopf: "Installieren" },
    ],
    hinweis: "Danach liegt das CRM als Symbol bei deinen Apps. Klappt es hier nicht, öffne die Seite in Chrome.",
  },
  "mac-safari": {
    titel: "Am Mac installieren",
    schritte: [
      { bilder: [PanelTop], text: "In Safari ganz oben in der Menüleiste anklicken:", knopf: "Ablage" },
      { bilder: [SquarePlus], text: "Im Menü wählen:", knopf: "Zum Dock hinzufügen" },
      { bilder: [Download], text: "Im nächsten Fenster bestätigen:", knopf: "Hinzufügen" },
    ],
    hinweis: "Danach liegt das CRM im Dock. Braucht macOS Sonoma oder neuer, sonst nimm Chrome.",
  },
  chrome: {
    titel: "Am Computer installieren",
    schritte: [
      { bilder: [EllipsisVertical], text: "Oben rechts in Chrome das Menü öffnen:", knopf: "Drei Punkte" },
      { bilder: [MonitorDown], text: "Auf „Streamen, speichern und teilen“ gehen und wählen:", knopf: "Seite als App installieren" },
      { bilder: [Download], text: "Im nächsten Fenster bestätigen:", knopf: "Installieren" },
    ],
    hinweis: "Schneller geht es oft über das kleine Installieren-Symbol rechts in der Adresszeile.",
  },
  edge: {
    titel: "Am Computer installieren",
    schritte: [
      { bilder: [Ellipsis], text: "Oben rechts in Edge das Menü öffnen:", knopf: "Drei Punkte" },
      { bilder: [MonitorDown], text: "Auf „Weitere Tools“, dann „Apps“ gehen und wählen:", knopf: "Diese Website als App installieren" },
      { bilder: [Download], text: "Im nächsten Fenster bestätigen:", knopf: "Installieren" },
    ],
  },
  anderer: {
    titel: "Als App installieren",
    schritte: [
      { bilder: [Compass], text: "Dieser Browser kann das nicht. Öffne diese Adresse in Chrome oder Edge:", knopf: CRM_ADRESSE.replace("https://", "") },
      { bilder: [Download], text: "Dort oben rechts anklicken:", knopf: "App installieren" },
    ],
  },
};

/**
 * Knopf „App installieren“. Kann der Browser direkt installieren, öffnet er dessen Installationsfenster, sonst eine kurze Anleitung.
 * Unsichtbar, wenn das CRM schon als App läuft oder auf dem Gerät installiert ist.
 * immerAnbieten: auch zeigen, wenn jemand „Schon installiert“ geklickt hat (Anmeldeseite, damit der Weg zurück offen bleibt).
 */
export function AppInstallieren({ immerAnbieten = false, className }: { immerAnbieten?: boolean; className?: string }) {
  const [geraet, setGeraet] = useState<Geraet | null>(null); // null = Knopf nicht zeigen
  const [offen, setOffen] = useState(false);

  useEffect(() => {
    let aktiv = true;
    const erkannt = geraetErkennen(navigator.userAgent, navigator.maxTouchPoints);
    const alsApp = window.matchMedia("(display-mode: standalone)");
    const installierbar = () => {
      if (laeuftAlsApp()) return;
      merkerSetzen(false); // Der Browser bietet die Installation an, also ist die App hier nicht (mehr) installiert.
      setGeraet(erkannt);
    };
    const fertig = () => {
      merkerSetzen(true);
      window.crmInstallEreignis = null;
      setGeraet(null);
      setOffen(false);
    };
    const wechsel = () => {
      if (laeuftAlsApp()) setGeraet(null);
    };
    window.addEventListener("crm-installierbar", installierbar);
    window.addEventListener("appinstalled", fertig);
    alsApp.addEventListener("change", wechsel);

    if (window.crmInstallEreignis) installierbar();
    else if (!laeuftAlsApp()) {
      schonInstalliert().then((ja) => {
        if (aktiv && !ja && (immerAnbieten || !merkerLesen())) setGeraet(erkannt);
      });
    }
    return () => {
      aktiv = false;
      window.removeEventListener("crm-installierbar", installierbar);
      window.removeEventListener("appinstalled", fertig);
      alsApp.removeEventListener("change", wechsel);
    };
  }, [immerAnbieten]);

  if (!geraet) return null;
  const anleitung = ANLEITUNGEN[geraet];

  async function klick() {
    const ereignis = window.crmInstallEreignis;
    if (!ereignis) return setOffen(true);
    window.crmInstallEreignis = null; // Der Browser erlaubt jede Meldung nur einmal.
    try {
      await ereignis.prompt();
    } catch {
      setOffen(true);
    }
  }

  return (
    <>
      <Button variante="neben" onClick={klick} className={cn("shrink-0 whitespace-nowrap", className)}>
        <Download size={16} className="text-akzent" /> App installieren
      </Button>
      <Dialog offen={offen} onSchliessen={() => setOffen(false)} titel={anleitung.titel}>
        <ol className="flex flex-col gap-3">
          {anleitung.schritte.map((s, i) => (
            <li key={i} className="flex items-center gap-4 rounded-karte border border-rahmen bg-grund/60 p-3">
              <span className="flex h-14 min-w-14 shrink-0 items-center justify-center gap-2 rounded-karte bg-akzent/10 px-3 text-akzent" aria-hidden>
                {s.bilder.map((Bild, j) => (
                  <Bild key={j} size={24} />
                ))}
              </span>
              <div className="min-w-0">
                <p className="text-sm text-nebentext">
                  <span className="font-mono text-akzent">{i + 1}.</span> {s.text}
                </p>
                <p className="mt-0.5 text-base font-semibold">{s.knopf}</p>
                {s.danach && <p className="mt-0.5 text-xs text-nebentext">{s.danach}</p>}
              </div>
            </li>
          ))}
        </ol>
        {anleitung.hinweis && <p className="mt-4 text-sm text-nebentext">{anleitung.hinweis}</p>}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button
            variante="still"
            onClick={() => {
              merkerSetzen(true);
              setOffen(false);
              setGeraet(null);
            }}
          >
            Schon installiert
          </Button>
          <Button onClick={() => setOffen(false)}>Verstanden</Button>
        </div>
      </Dialog>
    </>
  );
}
