# NOSKIP

Kein Skip bleibt unbemerkt. Trainingsplan, Check-ins mit Beweisfoto, Skips mit Grund und ein Level von 1 bis 99 wie bei einer FIFA-Karte, gemeinsam mit deinen Freunden.

**Live:** https://theocharis3003.github.io/noskip/

## Aufbau

- `index.html`: die fertige App (wird aus `src/` gebaut, nicht direkt bearbeiten)
- `src/core.js`: Datumslogik und Level-Berechnung
- `src/ui.js`: Oberfläche, Supabase-Anbindung, Login
- `src/style.css`: Design
- `supabase/setup.sql`: Tabellen, Zugriffsregeln (RLS) und Fotospeicher für Supabase
- `manifest.webmanifest` + Icons: damit man die Seite auf dem Handy wie eine App ablegen kann

## Bauen

```
python3 build.py
```

## Backend

Supabase (Auth, Postgres, Storage). Der öffentliche Schlüssel in `src/ui.js` ist absichtlich öffentlich, die Daten schützen die Zugriffsregeln aus `supabase/setup.sql`.
