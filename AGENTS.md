# Hinweise für KI-Helfer in diesem Repo

- Hier liegt nur die Oberfläche des WyvernAI CRM mit erfundenen Beispieldaten. Aufgabe ist die optische Auffrischung. Lies zuerst `README.md`.
- `src/daten` nicht ändern: Der Ordner wird später als Ganzes gegen die echte Datenanbindung getauscht. Seiten und Bausteine holen Daten nur darüber.
- Adressen der Seiten, `name`-Attribute der Formularfelder, Namen der Status und die Regeln in `src/lib` bleiben gleich.
- Keine Datenbank, keine Anmeldung, keine Schlüssel und keine echten Firmen- oder Personendaten ergänzen.
- Texte der Oberfläche sind Deutsch.
- Nach Änderungen: `npm run typen`, `npm run lint`, `npm run build`, dann die Seiten am Computer und in Handybreite ansehen (`/vorschau`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
