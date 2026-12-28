# WyvernAI CRM: Oberfläche

Hallo Martin, das ist die komplette Oberfläche des CRM, mit dem das Team Webseiten für Firmen plant und baut. Deine Aufgabe: sie optisch auffrischen. Es gibt hier keine Datenbank, keine Anmeldung und keine Schlüssel. Alle Firmen und Personen sind erfunden.

## Starten

Du brauchst [Node.js](https://nodejs.org) ab Version 20.9.

```sh
npm install
npm run dev
```

Dann **http://localhost:3000/vorschau** öffnen. Dort findest du alle Seiten und kannst umschalten:

- **Person:** Admin, Mitarbeiter mit und ohne Zusatzrechte, neu im Team, gesperrt. Menü und Seiten ändern sich mit.
- **Zustand:** gefüllt, leere Listen, Fehlermeldungen.

Speichern, Löschen und Importieren funktionieren wirklich, aber nur bis zum Neustart. Zum Ausprobieren des Imports liegt `public/beispiel/beispiel-liste.csv` bei. Bei „Anmelden“ und „Passwort ändern“ zeigt das Passwort `falsch` die Fehlermeldung.

## Wo das Design sitzt

| Was | Wo |
| --- | --- |
| Farben, Rundungen, Schatten, Hintergrund | `src/app/globals.css` (oben unter `@theme`) |
| Schriften | Dateien in `src/app/schriften`, eingebunden in `src/app/layout.tsx` |
| Knöpfe, Karten, Kacheln, Felder, Tabellen, Dialoge | `src/components/ui` |
| Seitenleiste, Kopfzeile, Menü, Logo | `src/components/app` |
| Die einzelnen Seiten | `src/app/(app)/<Seite>`, Anmeldung in `src/app/anmeldung` |
| Logo und App-Symbole | `public/brand`, `src/app/icon.png`, `src/app/apple-icon.png` |
| Farben der Status | `src/lib/status.ts` (`ton`) und die `TON`-Listen in `plakette.tsx` und `status-auswahl.tsx` |

Eine eigene Seite für „nicht gefunden“ gibt es noch nicht (`/gibt-es-nicht` zeigt die Standardseite). Wenn du magst, gestalte eine in `src/app/not-found.tsx`.

Die Symbole kommen aus dem Paket `lucide-react`. Alle Grundbausteine zusammen siehst du unter `/bausteine`.

## Das darfst du frei ändern

Farben, Schriften, Abstände, Anordnung, Animationen, Symbole, neue Bausteine und Texte, die nur erklären. Du darfst Dateien in `src/components` und `src/app` umbauen, aufteilen oder ergänzen und Pakete für die Darstellung dazunehmen.

## Das muss gleich bleiben

Nach deiner Arbeit wird nur der Ordner `src/daten` gegen die echte Fassung getauscht. Damit das klappt:

1. **`src/daten` nicht ändern.** Dort liegen die Daten und alles, was speichert. Welche Felder es gibt, steht in `src/daten/typen.ts`. Fehlt dir ein Feld, sag Bescheid, statt es dort zu ergänzen.
2. **Seiten holen Daten nur über `src/daten`**, so wie jetzt: `ladeLeadliste()`, `statusAendern()` und so weiter, mit denselben Angaben.
3. **Adressen der Seiten bleiben** (`/leads`, `/leads/12`, `/freigabe` …), auch die Zusätze wie `?status=` und `?suche=`.
4. **`name` in Formularfeldern bleibt**, zum Beispiel `name="website_url"`. Danach wird gespeichert.
5. **Die Namen der Status bleiben** („Im Bau“, „Freigegeben“ …) und auch die Regeln in `src/lib`. Farben und Reihenfolge der Anzeige sind frei.
6. **Was nur der Admin sieht, bleibt nur beim Admin** (`admin ? … : …` im Code).

Bitte keine echten Firmen, Kunden oder Passwörter in dieses Repo legen.

## Bevor du hochlädst

```sh
npm run typen
npm run lint
npm run build
```

Alle drei sollten ohne Fehler durchlaufen. Schau die Seiten auch in Handybreite an.
