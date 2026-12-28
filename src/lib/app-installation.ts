/** Erkennt, ob und wie sich das CRM auf diesem Gerät als App installieren lässt. Läuft nur im Browser. */

export type InstallEreignis = Event & {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    crmInstallEreignis?: InstallEreignis | null;
  }
  interface Navigator {
    standalone?: boolean;
    getInstalledRelatedApps?: () => Promise<unknown[]>;
  }
}

/**
 * Steht ganz vorn in der Seite: Der Browser meldet „installierbar“ oft, bevor React läuft. Ohne dieses Auffangen ginge die Meldung verloren.
 */
export const INSTALL_AUFFANGEN =
  "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.crmInstallEreignis=e;window.dispatchEvent(new Event('crm-installierbar'))});";

export type Geraet = "iphone" | "iphone-anderer" | "ipad" | "android" | "mac-safari" | "chrome" | "edge" | "anderer";

export function geraetErkennen(ua: string, beruehrpunkte: number): Geraet {
  const istIpad = /iPad/.test(ua) || (/Macintosh/.test(ua) && beruehrpunkte > 1); // iPads geben sich als Mac aus
  if (istIpad) return "ipad";
  if (/iPhone|iPod/.test(ua)) return /CriOS|FxiOS|EdgiOS|OPT\//.test(ua) ? "iphone-anderer" : "iphone";
  if (/Android/.test(ua)) return "android";
  if (/Edg\//.test(ua)) return "edge";
  if (/Chrome\//.test(ua)) return "chrome";
  if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Firefox/.test(ua)) return "mac-safari";
  return "anderer";
}

export function laeuftAlsApp() {
  return (
    window.navigator.standalone === true ||
    ["standalone", "minimal-ui", "window-controls-overlay", "fullscreen"].some((m) => window.matchMedia(`(display-mode: ${m})`).matches)
  );
}

export async function schonInstalliert() {
  try {
    return ((await navigator.getInstalledRelatedApps?.()) ?? []).length > 0;
  } catch {
    return false;
  }
}

// Merker im Browser („ist hier schon installiert“). Enthält keine Daten, nur eine Eins.
const MERKER = "crm-app-installiert";
export function merkerLesen() {
  try {
    return localStorage.getItem(MERKER) === "1";
  } catch {
    return false;
  }
}
export function merkerSetzen(an: boolean) {
  try {
    if (an) localStorage.setItem(MERKER, "1");
    else localStorage.removeItem(MERKER);
  } catch {
    // Speicher gesperrt (z. B. privates Fenster): dann bleibt der Knopf eben sichtbar.
  }
}
