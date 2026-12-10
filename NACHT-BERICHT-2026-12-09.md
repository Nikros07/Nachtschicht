# Bericht 09./10.12.2026 – alles Offene ohne Eve

1. **Fertig:**
   - Level 4: P pausiert auch in der Schlange; dunkles Band hinter der PHASE-Ansage.
   - Level 5: Raucherecke, Klos und Hinterausgang mit Kulisse (je 3,9 % leer statt 24–27 %).
   - Level 6: Uhr nicht mehr unter der Liste.
   - Level 7: PFANDWURF frei lesbar.
   - Level 8: keine Popups in der RUNDE-Ansage; 78 Kulissenfarben in `P`.
2. **Werkzeuge:**
   - `version.py --konflikte` löst Stempel-Konflikte nach einem Merge selbst.
   - Level 4 ist in `level4/*.js` aufgeteilt, und alle Werkzeuge kennen den neuen Aufbau.
   - `routinen/nacht.md` nutzt die neue Prüfliste.
   - Die NACHT-TODO ist halbiert, alte Einträge liegen im Archiv.
3. **Geprüft:**
   - `node tools/pruefliste.js` ist grün, alle Bots gewinnen.
   - Jede Bildänderung habe ich im headless Chromium angesehen.
   - Das Aufteilen ist pixelgleich belegt.
   - Echter Service-Worker-Test offline: Level 4 startet aus dem Cache.
   - Handy-Layout (Gesprächsleiste, iPad, erstes Bild) im Chromium bestätigt.
4. **Nur lokal:** alles auf `claude/gameplay`, **nicht gepusht** (Vorgabe); `main` ist unverändert.
5. **Offen (Plan):** Level 1, 5 und 8 nach demselben Muster aufteilen (läuft); globale Namen bündeln (6.5).
6. **Braucht Eve:**
   - Push bzw. Merge nach `main`.
   - Netzfreigabe für `capacitorjs.com` und `support.google.com`, für die letzten 13 „(prüfen)“-Stellen der Store-Doku.
   - Toter Tiefen-Code und Pegel-Tempo in Level 6.
   - Story-Punkte und die Fragen unter „Entscheidung nötig“.
7. **Ungeprüft:** Ton und echtes Gerät.
8. **Keine Memory-Datei** im Projekt gefunden; `/orchestrate` und `/firma-agents` waren nicht installiert, also lief alles über das Agent-Werkzeug.
9. **Limit:** ein 429 am 09.12. (die Level-4- und Level-7-Agents wurden danach fortgesetzt, nichts ging verloren).
10. **Details:** `NACHT-TODO.md` (Erledigt, 09./10.12.) und `NACHT-LOG.md`.
