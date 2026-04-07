# Workspace Hub

Leichtes Next.js-Frontend fuer Workspaces, Streams und Apps.

## Arbeitsregel

Die verbindlichen Bearbeitungsregeln stehen in `WORKING-RULES.md`.

- Immer nur ein Bereich pro Bearbeitung
- Vor jeder Aenderung in einer einzelnen App erst Freigabe holen
- Mehrere Bereiche nur nach vorheriger Zustimmung

## Aktueller Startzustand

- `Louis Workspace`
  - `Games`
  - keine Apps
- `Out of the blue`
  - `Marketing`
  - `Vertrieb`
  - `Einkauf`
  - `Compliance`
  - `Buchhaltug`
  - keine Apps

## UI-Verhalten

- linke Sidebar fuer Workspaces, Streams und Apps
- Hauptbereich zeigt nur die Apps des aktuell ausgewaehlten Streams
- App-Karten mit Status `Live`, `In Arbeit`, `Ideen`
- letzte Bearbeitung sichtbar
- Apps koennen erstellt und bearbeitet werden

## Lokale Ordnerstruktur

```text
workspace-data/
`-- Workspaces/
```

Die initiale Struktur ist bereits angelegt. Neue Streams und neue Apps aus der UI werden zusaetzlich auch lokal als Ordner erzeugt.

## Start

```bash
npm install
npm run dev
```

Oder unter Windows per Doppelklick:

- `start-localhost.bat`

## Verifikation

- `npm run lint`
- `npm run build`
