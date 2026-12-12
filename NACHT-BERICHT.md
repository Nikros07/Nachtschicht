# NACHT-BERICHT

Datum: 2026-12-12 (Lauf 04:00 UTC, Cloud, Routine „Nacht 5 Uhr: Limit nutzen")
Start-Commit: `9ff4124` (main) · Branch: `claude/nacht`

## Vorab: Branch wieder angebunden

`claude/nacht` und `main` hatten keinen gemeinsamen Vorfahren mehr (deshalb brach der Lauf
vom 10.12. ab). Die Arbeit von `claude/nacht` (zuletzt „Ruf zaehlt", „Tutorials") steckt
bereits in `main`. Gelöst ohne Force-Push mit `git merge -s ours --allow-unrelated-histories`
(`970fd15`): Inhalt = `main`, alte Historie bleibt erhalten. Ab jetzt lässt sich
`claude/nacht` wieder normal nach `main` mergen.

## Prüfungen

| Prüfung | Start | Ende |
|:--|:--|:--|
| `node tools/pruefliste.js` | alle 25 grün | **alle 31 grün** (6 neue Testdateien) |
| `node tools/flagcheck.js` | 84 Flags, 80 wirksam, **0 verloren** | 0 verloren |
| `node tools/nachttest.js` | alles grün, kein harter Fehler | grün (in der Prüfliste) |
| Bots | alle 8 gewinnen | alle 8 gewinnen |

Nichtstun 300 s (Start): L1 1/165 s · L2 0 · L3 1/34 s · L4 0 · Club 3/49 s · L6 12/291 s ·
L7 0 · L8 0 · Karte 1/0 s. Gegenüber 24.10.: Club 2/29 s → 3/49 s, Level 8 6/59 s → 0
(Level 8 startet seit dem Umbau im Gespräch und wartet auf Eingabe – gelesen, nicht gemessen,
ob das die Ursache ist).

## Fertig (gemessen, je ein Commit)

- Level 4: P pausiert auch in der Schlange (`e575de6`), neuer Test level4-pause (11).
- Level 8: Leertaste in der Pause führt zurück in Kampf/Gespräch statt in den Wettlauf
  (`cd775b8`), E blättert in der Pause nicht mehr (`6b8019a`), neuer Test level8-pause (12).
- Level 8: Kulissenfarben in der Palette P (`644fc6a`), Bild byte-gleich.
- Level 8: „Popups während RUNDE-Ansage" – bereits erfüllt (0 Popups in 182 Ansage-Bildern).
- Level 6: Erinnerungsliste und Wanduhr getrennt (`74b665e`).
- Level 7: PFANDWURF-Schild frei (`71cb383`); ERLEDIGT-Popup neben statt über der Liste,
  kein Popup beim Start ohne Crew (`08e8ae7`).
- Level 5: Raucherecke/Klos/Hinterausgang mit Bodenmuster, leere Zeilen 24-27 % → 7-8 % (`13c97b9`).
- **Fehler** Speicherstand: `ladeStand()` übernahm kaputte Typen (Absturz, Mut sprang auf 100) (`7eed94c`).
- **Fehler** Linkshänder-Stick rechnete mit dem falschen Sicherheitsrand (`5332e01`).
- Neue Tests: nacht (52), mobil (27, 228 Gerätefälle), komfort/FX-Flackerschutz (36), welt (78).
- Level 2: GRUPPE-Zeile nach der Gruppenwahl (`e91cd1b`); `TUNE.kartonEchoNach` (`1aeacb2`).
- Stempel BUILD 202612120412 als letzter Commit.

## Eve muss prüfen

- Im Browser/am Handy ansehen: Level 5 Bodenmuster hinten (ruhig genug?), Level 6 Liste/Uhr,
  Level 7 Schild und Popup-Position, Level 8 Pause (P, Leertaste, E).
- Das Stick/Sprung-Problem hochkant bei Größe GROSS (neu in NACHT-TODO, P2) am echten Telefon.
- Danach `claude/nacht` nach `main` mergen, wenn es passt (Live-Seite).

## Entscheidungen

| Projekt | Frage | Empfehlung |
|:--|:--|:--|
| Nachtschicht | Level 2 Trikot-Meldung: es gibt kein Trikot-Objekt, nur die Cutscene. Trotzdem einbauen? | Eine Cutscene-Karte nach „MORITZ: EBEN. DAS BRINGT GLUECK.": `MORITZ: NUMMER 7. GROESSE 140. ES HAELT.` (+2,4 s) |
| Nachtschicht | Level 5 Mia-Noten: derselbe Satz nach jeder Antwort widerspricht freundlichen Antworten. Einmal oder je Antwort (dann Texte nötig)? | Einmal, im Knoten `spruch`: `Ernsthaft? Das ist dein erster Satz? Drei von zehn.` |
| Nachtschicht | Hochkant GROSS: Stick kleiner oder Sprung-Knopf höher? | Sprung-Knopf höher setzen (Stick-Größe ist die Wahl der Spielerin) |
| Nachtschicht | `routinen/nacht.md` nennt Einzelbefehle mit alten Zahlen – die Routine darf das nicht ändern | Von Hand auf `node tools/pruefliste.js` umstellen; Schritt 0 bei getrennter Historie mit `merge -s ours` lösen |

## Nicht geprüft

Ton, echte Geräte, `runner.html` im Browser. Screenshots kamen aus headless Chromium
(Level 5/6/7), nicht vom echten Gerät.
