# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Node.js und Deployment

Die Anwendung unterstützt Node.js 20.20.x (sowie die in `package.json` angegebenen neueren Node-LTS-Versionen). Mit `nvm use` wird die Version aus `.nvmrc` gewählt.

```sh
npm ci
npm run build
npm start
```

Für Node 20 wird `better-sqlite3` 12.11.1 verwendet. Für Linux x64 mit glibc >= 2.28 (u. a. Plesk auf Debian 10) enthält `vendor/prebuilds` eine aus dem unveränderten npm-Quellpaket gebaute Binärdatei für Node-ABI 115. `.prebuild-installrc` veranlasst den Installer, diese lokale Datei zuerst zu verwenden; kein Compiler und kein Download von GitHub-Releases sind dafür erforderlich. Auf anderen Plattformen greift der reguläre Paketinstaller. Details zur Erstellung und Prüfung stehen in [vendor/prebuilds/README.md](vendor/prebuilds/README.md).

Beim Deployment nur ein `npm install` bzw. `npm ci` gleichzeitig ausführen. Die bestehende Datenbank `server/data.db`, zugehörige WAL-Dateien und Uploads dürfen dabei nicht gelöscht werden. Vor Produktivänderungen eine konsistente Datenbanksicherung erstellen. Für langfristigen Betrieb wird eine aktuell unterstützte Node-LTS-Version auf einem ebenfalls unterstützten Betriebssystem empfohlen.

## Veranstaltungen und Reservierungen

Im Adminpanel unter **Veranstaltungen** lassen sich Veranstaltungen erstellen, bearbeiten und löschen. Titelbild (maximal 10 MB), Titel, Beschreibung, Reservierungspflicht, maximale Personenanzahl und Veröffentlichungsdatum sind erforderlich. Das Veranstaltungsdatum und die Uhrzeit werden in der Beschreibung angegeben. Ab 00:00 Uhr am Veröffentlichungsdatum in **Europe/Berlin** ist die Veranstaltung unter `/events` und `/events/:id` sichtbar und reservierbar.

Die Reservierung ist auch ohne Reservierungspflicht möglich. Die Kapazität wird anhand der Summe reservierter Personen serverseitig in einer SQLite-Transaktion geprüft. Wiederholte Anfragen mit derselben Anfrage-ID erzeugen keine zweite Buchung. Die maximale Personenanzahl kann nicht unter die vorhandene Belegung abgesenkt werden. Beim Löschen einer Veranstaltung werden auch ihre Reservierungen und ihr Titelbild gelöscht.

Bestätigungsmails verwenden die vorhandenen `SMTP_*`-Variablen aus `.env.example`. Bei einem Versandfehler bleibt die Reservierung gültig; Besucher und Adminpanel zeigen den fehlgeschlagenen Versand an. Einwilligungszeitpunkt und Textversion (`event-reservation-v1`, Formulartext in `src/pages/EventDetail.jsx`) werden gespeichert. Teilnehmerdaten sind nur über authentifizierte Admin-Endpunkte abrufbar.

Datenbankerweiterungen werden beim Serverstart automatisch angelegt, Titelbilder unter `server/uploads/events` als WebP gespeichert. Für den Betrieb müssen sowohl SQLite-Datenbank als auch Upload-Verzeichnis dauerhaft erhalten bleiben.

Prüfung: `npm run test:events` (isolierte In-Memory-Datenbank, temporäre Uploads und simulierter Mailversand), `npm run build`, `npm run lint`.

### Veranstaltungen absagen

In der Veranstaltungsansicht öffnet **Veranstaltung absagen** ein Modal mit den Gründen Wetter, Krankheit, Personal und andere Gründe. Für jeden Grund gibt es einen anpassbaren Standardtext. Ein Ausweichtermin kann ausgeschlossen, als „Wird noch bekannt gegeben“ oder als „Ist schon bekannt“ mit Datum und Uhrzeit angegeben werden. Bei einem offenen Termin werden Gäste ausdrücklich gebeten, selbstständig auf der verlinkten Veranstaltungsseite nachzusehen. Über **Ausweichtermin aktualisieren** kann die Verwaltung diesen später öffentlich ergänzen; dabei erfolgt kein weiterer E-Mail-Versand und keine automatische Umbuchung.

Eine Absage sperrt neue Reservierungen und kennzeichnet die Veranstaltung öffentlich. Jede bestehende Reservierung erhält eine individuelle Absagemail mit hervorgehobenem Ausweichtermin. Der Versand läuft im Hintergrund; ausstehende Nachrichten werden nach einem Serverneustart fortgesetzt. Den Versandstatus zeigt die Teilnehmerliste an, fehlgeschlagene Absagemails können gezielt erneut gesendet werden. Die Absage selbst ist nicht rückgängig zu machen.

## Sicherheitsprüfung (14.12.2026)

Vite ist auf mindestens **8.4.3** aktualisiert, `sharp` auf **0.35.6**. Die kritische Vite-Meldung [GHSA-p4f5-76q4-ffq7](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7) betrifft ältere Versionen; bereits das zuvor installierte Vite 8.4.2 lag außerhalb des betroffenen Bereichs. Der Abhängigkeitscheck zeigte dagegen bekannte Schwachstellen in `sharp` 0.33.5, die durch das Update behoben werden.

Vite-Entwicklungsserver und Preview binden ausdrücklich an `127.0.0.1`. Die erweiterten Dateizugriffsprüfungen sind aktiv; zusätzlich zu Vites Standardsperren ist das Backend-Verzeichnis `server/` gesperrt, einschließlich SQLite-Datenbank und Servercode. API- und Upload-Zugriffe laufen weiterhin über den vorhandenen Proxy. Für den Produktivbetrieb `npm run build` und `npm start` verwenden; Vite nicht über `--host` öffentlich freigeben.

`npm run test:security` prüft mit künstlichen Testdateien, dass sensible Dateien auch über Import-/Worker-URLs nicht ausgeliefert werden und die Frontend-Module weiterhin erreichbar sind. `npm audit` prüft den vollständigen Abhängigkeitsbaum auf aktuell bekannte Meldungen. Bei der Bereitstellung `npm ci` verwenden und laufende Prozesse neu starten, damit aktualisierte Pakete tatsächlich geladen werden.
