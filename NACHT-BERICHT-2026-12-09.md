# Bericht 09./10.12.2026 – alles Offene ohne Eve

1. **Fertig:**
   - Level 4: P pausiert auch in der Schlange; dunkles Band hinter der Ansage.
   - Level 5: Club-Ecken dichter.
   - Level 6: Uhr nicht mehr unter der Liste.
   - Level 7: PFANDWURF frei lesbar.
   - Level 8: keine Popups in der Ansage; Kulissenfarben in `P`.
   - Handy-Layout (Gesprächsleiste, iPad, erstes Bild) im Chromium bestätigt.
2. **Umbau:**
   - Alle 8 Level liegen jetzt in `levelN/` (tune, daten, logik, zeichnen) statt als Riesen-Inline-Skript; Code nur verschoben.
   - `version.py --konflikte` löst Stempel-Konflikte nach einem Merge selbst.
   - `routinen/nacht.md` nutzt die neue Prüfliste.
   - Die NACHT-TODO ist halbiert, alte Einträge liegen im Archiv.
3. **Geprüft:**
   - `node tools/pruefliste.js` ist grün (25 Prüfungen, alle Bots gewinnen).
   - Das Aufteilen ist je Level pixelgleich im Chromium belegt.
   - Echter Service-Worker-Test offline: 79 Dateien im Cache, alle 10 Seiten starten fehlerfrei.
4. **Stand:** alle Commits dieser Sitzung **nur lokal** auf `claude/gameplay`, **nicht gepusht** (Vorgabe). `main` ist unverändert.
5. **Offen (ohne Eve machbar):** Plan 6.5 (globale Namen der Engine bündeln). Das ist ein größerer Umbau, bewusst nicht begonnen.
6. **Braucht Eve:**
   - Push bzw. Merge nach `main`.
   - Netzfreigabe für `capacitorjs.com` und `support.google.com` (13 offene Store-Doku-Stellen).
   - Toter Tiefen-Code und Pegel-Tempo in Level 6.
   - Story-Punkte und die Fragen unter „Entscheidung nötig“.
7. **Ungeprüft:** Ton und echtes Gerät.
8. **Vorab:** Keine Memory-Datei im Projekt gefunden; `/orchestrate` und `/firma-agents` waren nicht installiert, also lief alles über das Agent-Werkzeug (Sonnet setzt um, Opus prüft).
9. **Limit:** ein 429 am 09.12. Die Agents für Level 4 und Level 7 wurden danach fortgesetzt, nichts ging verloren.
10. **Details:** `NACHT-TODO.md` (Erledigt 09./10.12.), `NACHT-LOG.md`, `ARCHITEKTUR.md` („Die Seiten“).
