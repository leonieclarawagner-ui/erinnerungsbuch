# Erinnerungsbuch (mount memory)

Drei Seiten:
- `index.html`: Sammelseite für Gäste (Text, Kapitel, Fotos, Video). Kein Konto nötig.
- `buch.html`: Buch-Ansicht mit Passwort. Setzt alles automatisch als quadratisches Buch (21 × 21 cm), Beiträge lassen sich ausblenden, Speichern als PDF über den Druckdialog.
- `karte.html`: QR-Karte (A6 quer), die auf die Sammelseite führt.

Ohne Datenbank laufen alle Seiten im Testmodus mit Beispieldaten.

## Einrichtung
1. Supabase: neues Projekt, Region Frankfurt (eu-central-1).
2. SQL Editor: `setup.sql` einfügen, Buch-Passwort in der letzten Zeile ändern, Run.
3. Project Settings > API: Project URL und anon public key in `config.js` eintragen.
4. Person in `config.js` eintragen, Foto als `assets/person.jpg` ablegen.
5. Auf GitHub Pages veröffentlichen.

Buch öffnen: `buch.html#k=PASSWORT` oder Passwort im Formular eingeben.

Grenzen (Supabase Free): 1 GB Speicher, 50 MB pro Datei, Projekt pausiert nach 1 Woche ohne Aktivität.
