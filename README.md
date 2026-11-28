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

## Supabase-Setup (Reihenfolge)

1. `supabase/setup.sql`
2. `supabase/002_konto_loeschen.sql`
3. `supabase/003_kommentare_push.sql` (vorher `__PUSH_KEY__` durch einen eigenen geheimen Wert ersetzen)
4. Edge Function `notify` aus `supabase/functions/notify/index.ts` mit den Secrets
   `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `PUSH_KEY`

## Bauen

```
python3 build.py
```

## Backend

Supabase (Auth, Postgres, Storage). Der öffentliche Schlüssel in `src/ui.js` ist absichtlich öffentlich, die Daten schützen die Zugriffsregeln aus `supabase/setup.sql`.
