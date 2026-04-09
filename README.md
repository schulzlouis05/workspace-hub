# Workspace Hub

Minimaler Next.js-Launcher fuer Live-Apps aus der lokalen Workspace-Struktur.

## Datenquelle

Der Hub scannt zur Laufzeit:

```text
workspace-data/
`-- Workspaces/
    `-- <Workspace>/
        `-- Streams/
            `-- <Stream>/
                `-- Apps/
                    `-- <App>/
                        `-- .workspace-hub.json
```

Nur Apps mit:

- `"status": "Live"`
- gueltigem `"url"`-Feld

werden angezeigt.

Beispiel einer App-Metadatei:

```json
{
  "name": "Newsletter Builder",
  "description": "App aus dem Dateisystem.",
  "status": "Live",
  "tags": [],
  "url": "/newsletter"
}
```

## Verhalten

- Gruppierung nach Workspace und Stream
- jede Live-App erscheint als klickbare Karte
- Klick oeffnet die App-`url` in einem neuen Tab
- keine alte Workspace-/Drag-and-Drop-/Launcher-Logik mehr im UI

## Lokaler Start

```bash
npm install
npm run dev
```

Oder unter Windows per Doppelklick:

- `start-localhost.bat`

Danach im Browser:

- `http://localhost:3000/hub`

## Subpath-Standard

- Der Hub laeuft lokal und in Production unter `/hub`.
- Ziel-Apps koennen zum Beispiel `/newsletter` oder `/matcher` sein.
- Der Hub selbst startet keine lokalen App-Prozesse mehr ueber die UI.

## Verifikation

- `npm run lint`
- `npm run build`
