# NACHT-TODO — die Liste für die Nachtroutinen

Diese Datei ist die **Warteschlange**. Alles, was beim Arbeiten offen bleibt,
steht hier — und die Routinen holen es nachts ab:

Eine Routine, nachts, **in der Cloud** (claude.ai → Routinen). Sie testet zuerst alles,
schreibt `NACHT-BERICHT.md`, trägt Funde hier ein und arbeitet danach diese Liste von oben
ab — jeden Punkt gemessen, getestet, einzeln committet. Der Ablauf steht in
`routinen/nacht.md`. Sie arbeitet auf dem Branch **`claude/nacht`**; nach `main` pusht sie
nie — die Live-Seite bleibt, wie sie ist.

Morgens: `NACHT-LOG.md` lesen (was passiert ist), den Branch ansehen
(`git log main..origin/claude/nacht`) und, wenn es passt, nach `main` mergen.

## Wie ein Eintrag aussieht

```
- [ ] **P1 · Kurztitel** — was falsch ist oder fehlt, und warum es nervt.
  Wo: level5.html (Funktion/Zeile) · Fertig wenn: woran man es messen kann
```

- **P1** = Spielfehler oder großer Mangel · **P2** = spürbar · **P3** = Feinschliff
- „Fertig wenn" ist Pflicht: ohne messbares Ende wird nichts abgehakt.
- Eine Entscheidung, die nur der Spieler-/Auftraggeber treffen kann, kommt
  unter **Entscheidung nötig**, nicht unter Offen. Die Routinen fassen die nicht an.

---

## Offen

### P1

*Regel für alles Folgende: ein Punkt = höchstens ~15 Minuten, ein Bereich, eine Messzahl. Ist er größer, vorher teilen.*

### P2

- [x] ~~**P2 · Beziehung zu DENNIS wird gesetzt, aber nirgends gelesen**~~ (erledigt in der
  Nacht zum 6.10., Commit `bb2369d`) — neue NACHHALL-Zeile in level8.html (gleiches Muster
  wie die bestehende MORITZ-Zeile): `beziehung('DENNIS')>=8` zeigt „DENNIS SCHREIBT: BIST DU
  GUT ANGEKOMMEN." im Abspann. `tools/flagcheck.js` zaehlt DENNIS nicht mehr unter „nie gelesen".
- [x] ~~**P2 · Beziehung zu MARVIN wird gesetzt, aber nirgends gelesen**~~ (erledigt in der
  Nacht zum 6.10., Commit `56a1674`) — neue NACHHALL-Zeile in level8.html, gleiches Muster:
  `beziehung('MARVIN')>=14` zeigt eine Nachricht im Abspann. `tools/flagcheck.js` zaehlt
  MARVIN nicht mehr unter „nie gelesen".
- [x] ~~**P2 · Beziehung zu SEMIH wird gesetzt, aber nirgends gelesen**~~ (erledigt in der
  Nacht zum 6.10., Commit `6cd95f1`) — neue NACHHALL-Zeile in level8.html, gleiches Muster:
  `beziehung('SEMIH')>=10` zeigt eine Nachricht im Abspann. `tools/flagcheck.js` zaehlt
  SEMIH nicht mehr unter „nie gelesen".
- [x] ~~**P2 · Beziehung zu LEA wird gesetzt, aber nirgends gelesen**~~ (erledigt in der
  Nacht zum 6.10., Commit `c9602d9`) — neue NACHHALL-Zeile in level8.html, gleiches Muster:
  `beziehung('LEA')>=14` zeigt eine Nachricht im Abspann. `tools/flagcheck.js` zaehlt
  LEA nicht mehr unter „nie gelesen".
- [x] ~~**P2 · Level 8: Wettlauf-Balance ungemessen im Browser**~~ (bereits erfuellt, gemessen
  in der Nacht zum 6.10. — kein Code geaendert) — Wegwerf-Bot (lade() aus tools/nachttest.js
  wiederverwendet, $TMPDIR, nicht im Repo) haelt KeyD gedrueckt, springt rechtzeitig vor jedem
  der elf HINDERNISSE (sonst zaehlt jeder Treffer als Lichtstrafe - ohne Sprung verliert der
  Bot IMMER, das waere die falsche Messung gewesen) und ruft bei "alle Abschiede" jedes
  Abbiege-Fenster per aktionPuffer. Gemessen: Start-Licht 0/7/14/21/28, MAX FERDI in der Crew,
  keine Abschiede -> alle fuenf Laeufe "ankunft" (Licht an der Haustuer 57,1/64,1/71,1/78,1/85,1 %,
  jeweils unter 100). Start-Licht 40, OHNE MAX FERDI, alle fuenf Abbieger in der Crew und alle
  Abschiede gerufen -> "verloren" (Licht erreicht 100 % bei x=4849 von 5160). Gegenprobe Start 40
  MIT MAX FERDI, keine Abschiede -> knapp "ankunft" (97,1 %) - die Abschiede sind also wirklich
  die Stellschraube, nicht Kosmetik. Beide Teile des "Fertig wenn" erfuellt.
  Wo: level8.html (`abbiegeReserve`, `lichtBeiAnkunft`, TUNE) · Fertig wenn: ein Messskript zeigt,
  dass bei Start-Licht 0 bis 28 und Max Ferdi in der Crew die Haustür erreichbar bleibt und bei
  Start 40 der Wettlauf verloren gehen kann; Werte stehen hier. ERFUELLT, Werte oben.

- [x] ~~**P2 · nachttest.js: Zufallslauf in Level 5 kommt nie über x≈400 hinaus**~~ (bereits
  erfuellt, nachgemessen in der Nacht zum 6.10. — kein Code geaendert) — Befund war veraltet,
  der eigentliche Fix (Commit `66ecc5f`, 4.10.) hat das schon geloest, und haelt auch nach dem
  Launch-Merge: eine Kopie von tools/nachttest.js mit einer Protokollzeile fuer `S.x` je Bild
  (sonst identisch, inklusive der draw()-Aufrufe alle 6 Bilder - ohne die laeuft die
  Zufallsfolge anders, siehe die Notiz zum Fix selbst) zeigt fuer `node
  tools/nachttest.js level5`: maxX=1386 (gefordert: x>900 irgendwann in den 60 s). Modi bleiben
  seit dem Launch-Merge bei "spiel" (kein "mini/cutscene/ende" mehr in diesem Lauf) - anderer
  Levelinhalt, aber das Kriterium selbst (x>900) ist weiterhin erfuellt.
  Wo: tools/nachttest.js (der Tastenmix/die Gewichtung im Spiellauf) · Fertig wenn:
  derselbe Lauf erreicht x>900 irgendwann innerhalb der 60 s, gemessen über ein
  Protokoll der x-Werte wie in der Untersuchung zu diesem Fund. ERFUELLT (maxX=1386).
- [x] ~~**P2 · Lektionen: Übungspuppe, nur Level 4, nur Konter**~~ (bereits erfuellt, war schon
  am 3.10. gebaut - Commit `2e60b48` - und im Launch-Merge erhalten geblieben: dieser Offen-
  Eintrag war ein stehengebliebenes Duplikat) — `grep -n puppe nacht/lehre.js` zeigt
  `puppe:'konter'` am E-Schritt von LEKTIONEN['level4.html'], `PUPPE_ARTEN` und die Puppen-
  Simulation (`_puppe`/`kaempferTakt`) stehen in nacht/lehre.js:99-195. Nachgemessen in der
  Nacht zum 6.10., kein Code geaendert.
- [x] ~~**P2 · Lektionen: Übungspuppe auch für Block (Level 3) und Rolle (Level 8)**~~ (ebenfalls
  bereits erfuellt - Commits `59d5066` und `d62c683` am 5.10., dasselbe stehengebliebene
  Duplikat) — `puppe:'block'` (Level 3) und `puppe:'rolle'` (Level 8) stehen in nacht/lehre.js
  neben `puppe:'konter'` oben. Nachgemessen in der Nacht zum 6.10., kein Code geaendert.

- [x] ~~**P2 · Level 4: Jab und Schwung unterscheidbar machen**~~ (bereits erfuellt - Commit
  `926e612` am 5.10., stehengebliebenes Duplikat) — `SPR.bossWindJab` existiert neben
  `SPR.bossWind`, `rows=(b.art==='jab')?SPR.bossWindJab:SPR.bossWind` in level4.html:743.
- [x] ~~**P2 · Club: Die drei Frauen kennen sich**~~ (bereits erfuellt - Commit `0e73e3a` am
  4.10., stehengebliebenes Duplikat) — `startAbfuhr`-Knoten in allen drei Baeumen
  (level5.html:375/470/550), `abfuhrGehoert?'startAbfuhr':'start'` in `redeMit()`.
- [x] ~~**P2 · Club: Sophie hat keine Pegel-Bedingung, Lena ist nicht ansprechbar**~~ (bereits
  erfuellt - Commit `b6a6d00` am 4.10., stehengebliebenes Duplikat) — Sophie hat
  `wenn:{pegel:55}` (level5.html:476), LENA_BAUM existiert und ist verdrahtet.
- [x] ~~**P2 · Level 2: kein `mobilKontext()`**~~ (erledigt in der Sitzung 3.-5.10., Commit 427135a) — am Handy heißt jeder Knopf „AKTION".
  Wo: level2.html, Muster aus index.html · Fertig wenn: Knopfaufschriften je Modus.
- [x] ~~**P2 · Level 2: Springen/Hoch/Runter werden beigebracht und tun nichts**~~ (erledigt
  in der Nacht zum 6.10., Commit `a438b31`) — Titelbild/Lektion waren schon seit `c04f355`
  (4.10.) bereinigt, aber `mobilKontext()` zeigte den SPRUNG-Knopf weiterhin in jedem
  Zustand. Jetzt `zwei:null` an allen drei Stellen.
  Wo: level2.html (Titelbild, Eingaben) · Fertig wenn: nur noch Eingaben, die etwas tun.



### P3

- [ ] **P3 · Optionale Story-Punkte der Aufträge nicht gebaut** — Karte: Pizza-Umweg, Brunnen, Musiker (`docs/launch/auftrag-karte.md`); Level 2: Trikot-Meldung und Karte GRUPPE (`auftrag-level2.md`); Level 5: Mia-Noten (`auftrag-level5.md`).
  Wo: karte.html, level2.html, level5.html · Fertig wenn: je Punkt umgesetzt oder im Auftrag als verworfen vermerkt; `node tools/nachttest.js` grün.

- [ ] **P2 · Level 1, 6 und 7: toter Tiefen-Code** — drei Level haben
  `TIEFE_PRO_SEITE[...]=false` (nacht/welt.js:54/59/60), rechnen aber trotzdem mit
  S.tiefe/TUNE.tiefe*/tiefeNah() weiter (index.html: Sichtkegel-Trapez :1744-1751,
  Meldung „ZU WEIT VORNE" :964/968, TUNE.tiefeWelt/tiefeTempo/kegelOeffnung/
  tuerTiefe; level6.html: TUNE.tiefeHinten/tiefeVorne/tiefeWelt/tiefeTempo :110-113,
  TUNE.redeTiefe :107 in allen sechs `tiefeNah()`-Aufrufen in `naechstesZiel()`,
  jedes `.t`-Feld in DINGE/SOFAS/TUEREN/ECHOS/NACHTECHOS/LEA :242-291 nur noch
  Zeichenreihenfolge; level7.html: TUNE.tiefeVorne/tiefeWelt/tiefeTempo/redeTiefe
  :105-108, PFAND_PLAETZE-Kommentar „man muss auch in die Tiefe" :289 verspricht
  eine Mechanik, die es gar nicht gibt). Gefunden bei den Analysen vom 5.10./11.10.
  (PLAYTEST.md, Abschnitte „Level 1"/„Level 6"/„Level 7"). Drei Level mit demselben
  Muster - lohnt eine gemeinsame Entscheidung statt drei Einzel-Fixes. Siehe auch
  „Blockiert" unten (Grund, warum die Routine das nicht blind baut).
  Wo: nacht/welt.js (TIEFE_PRO_SEITE), index.html, level6.html, level7.html ·
  Fertig wenn: für jedes der drei Level einzeln entschieden und gemessen - Tiefe
  bewusst aktiviert (S.tiefe aendert sich nach 2s gehaltenem W/HOCH nachweislich)
  ODER die toten TUNE-Werte/Code-Stellen entfernt (grep danach leer).
- [ ] **P2 · Level 6: Pegel faellt schneller als die eigene Rechnung vorsieht** —
  TUNE.pegelAbbauProSek=1,3 (level6.html:89, genutzt :543) senkt den Pegel gemessen
  unabhaengig vom Spielerverhalten in 77s von 100 auf 0 - schneller als der
  TUNE-Kommentar fuer eine Hin-Strecke plus Schleife ansetzt (~18s mehrfach, :116-119).
  Wo: level6.html (TUNE.pegelAbbauProSek oder TUNE.proKlarheit) · Fertig wenn:
  gemessene Pegel-Nullzeit bei Nichtstun deutlich ueber 77s (oder bewusst belassen,
  wenn das Verblassen Teil des Zeitdrucks sein soll - dann Punkt nach
  „Entscheidung noetig" verschieben statt bauen).
- [x] ~~**P2 · Level 6: Mobil-Sprungknopf ohne jede Spielwirkung**~~ (erledigt in der
  Nacht zum 11.10., Commit `7abf9e1`) — gleicher Fix wie Level 2 (`a438b31`): `zwei:null`
  statt `zwei:'SPRUNG'` in `mobilKontext()`.
  Wo: level6.html (`mobilKontext`) · Fertig wenn: `zwei` ist `null` (oder Sprung hat
  eine echte Funktion). ERFUELLT.
- [x] ~~**P2 · Analyse nachholen: Level 7**~~ (erledigt in der Nacht zum 11.10.) —
  dritter Teil, siehe oben. Fertig wenn: eigener Abschnitt „Level 7" in PLAYTEST.md.
  ERFUELLT, vier Funde (siehe PLAYTEST.md und die drei neuen Punkte unten).
- [x] ~~**P2 · Level 7: Sprung ohne jede Spielwirkung**~~ (erledigt in der Nacht zum
  11.10., Commit `9423159`) — gleiches Muster wie Level 2 (`a438b31`) und Level 6
  (`7abf9e1`): `zwei:null` statt `zwei:'SPRUNG'` in `mobilKontext()`.
  Wo: level7.html (`mobilKontext`) · Fertig wenn: `zwei` ist `null` (oder Sprung hat
  eine echte Funktion). ERFUELLT.
- [x] ~~**P3 · Level 7: Introzeile verspricht "FUENF MINUTEN", TUNE sagt anderes**~~
  (erledigt in der Nacht zum 11.10., Commit `1189657`) — Introzeile nennt jetzt
  „DREISSIG MINUTEN RUHE" (passt zu TUNE.startMinute/endMinute, 30 Spielminuten).
  Wo: level7.html (Intro-Text) · Fertig wenn: Introzeile nennt eine der beiden echten
  Zahlen. ERFUELLT.
- [x] ~~**P2 · Analyse nachholen: Level 8**~~ (erledigt in der Nacht zum 11.10.) —
  vierter Teil, siehe oben. Fertig wenn: eigener Abschnitt „Level 8" in PLAYTEST.md.
  ERFUELLT, fuenf Funde (siehe PLAYTEST.md und die neuen Punkte unten).
- [x] ~~**P1 · Level 8: JONAS- und TOBI-Zuneigung fliesst nicht in den Abspann ein**~~
  (erledigt in der Nacht zum 11.10., Commit `dc4a169`) — zwei neue NACHHALL-Zeilen,
  gleiches Muster wie MORITZ/DENNIS/MARVIN/SEMIH/LEA: `beziehung('JONAS')>=10` und
  `beziehung('TOBI')>=20` zeigen je eine Nachricht im Abspann.
  Wo: level8.html (NACHHALL-Liste, Muster aus den vier bestehenden Zeilen) ·
  Fertig wenn: `tools/flagcheck.js` zaehlt JONAS und TOBI nicht mehr unter „nie
  gelesen". ERFUELLT.
- [x] ~~**P2 · Level 8: Kopfkommentar widerspricht dem Kampf gegen den Anfuehrer**~~ (erledigt
  in der Nacht zum 24.10., Commit `0dc239e`) — Kommentar sagte „Kein Kampf, kein Tuersteher,
  kein Gegner mit Faeusten", obwohl ein vollstaendiger Nahkampf (`KAMPF8`,
  `starteGrossenKampf()`) existiert. Jetzt nennt der Kommentar den Kampf gegen den
  Anfuehrer ausdruecklich.
  Wo: level8.html (Kopfkommentar) · Fertig wenn: Kommentar nennt den Kampf. ERFUELLT.

### P3




- [ ] **P3 · Architektur-Plan 6.5: globale Namen der Engine buendeln** — je Engine-Datei ein Objekt (wie PAUSE, WERTUNG, SAFT). Wo: nacht/*.js · Fertig wenn: siehe docs/architektur/PLAN.md 6.5.


- [x] ~~**P3 · Bahn oder Bus?**~~ (erledigt in der Sitzung 3.-5.10., Commit 427135a: überall Bus) — Intro sagt Bahn, das Schild sagt BUS. Wo: level3.html ·
  Fertig wenn: ein Wort überall.
- [x] ~~**P3 · README: Handy-Steuerung beschreibt den alten Stand**~~ (erledigt mit der neuen Handy-Fassung) — „Steuerkreuz links,
  Aktionstasten rechts" gibt es nicht mehr. Wo: README.md · Fertig wenn: beschreibt
  Stick, Info-Tafel und MENÜ-Knopf.


---

## Entscheidung nötig (die Routinen lassen das liegen)


- [ ] **P3 · Level 4: Polaroid-Moment vor dem Cutscene-Ende haelt die Cutscene an** — gemessen (n3-level4-moment.js): ohne Herzverlust 3,0 s Karte, Level steht, Cutscene ab 3,07 s; ab 0,8 s ueberspringbar. Karte im Sieg-Moment lassen oder nach der Cutscene zeigen? Vorlage: docs/entscheidungen/2026-11-03.md (1).
- [ ] **P3 · Startmenü: WEITER merkt nur das Level, nicht die Stelle** — Vorlage docs/entscheidungen/2026-11-03.md (4), Empfehlung: als gewollt schliessen.
- [ ] **Level 8: Soll Rang S erreichbar sein?** — perfekter Bot-Lauf = 82 Punkte (A): Licht bei Ankunft ~56 %, Zeit trennt nicht. Vorlage docs/entscheidungen/2026-11-03.md (2).
- [ ] **Rang-Zeitgrenzen gegen echte Spieler (Level 4, 5, 7, 8)** — Bots holen immer volle Zeitpunkte; Level 7 heute auf 240/45 s geschaetzt. Beim Playtest Levelzeiten notieren? Vorlage (3).
- [ ] **Lektion wiederholen am Handy / Hinweis auf dem Titelbild** — L geht am Rechner; Handy-Menue-Eintrag? Vorlage (5).
- [ ] **Handy-Symbol "!" im Tipptext lesbar?** — Vorlage (6).
- [ ] **Abgelehnter Umweg kostet Sonne** — karte.html (machUmweg :199) setzt umweg_N auch bei "Nee, danke"; Level 8 zieht je 4 % Sonne ab. Gewollt? Und soll die Meldung die Sonnenfolge nennen (heute nur "ZEIT VERGEHT")? (PLAYTEST Karte)
- [ ] **Umweg 5, 6 und 7 ohne Gegenueber** — Brunnen/Mama wer:"", Pizza ohne Antwortknoten (karte.html UMWEGE). Story-Frage.
- [ ] **Runner verlinken oder verbergen? Erfolg fuer den Bonus?** — runner.html von nirgends verlinkt, laedt erfolge/menue/hilfe ohne Nutzung, sw.js laedt 63 KB vor. Zahlen in kampf.js:321 "aus runner.html erprobt" weichen ab (0,52 gegen 0,46).
- [ ] **Zwei offene Tabs ueberschreiben den Spielstand** — NACHT wird einmal geladen und komplett zurueckgeschrieben (nacht/nacht.js). Absichern (storage-Ereignis) oder hinnehmen?
- [ ] **Dramaturgie (PLAYTEST, Abschnitt Dramaturgie)** — Fragen: L6/L7 ohne Scheitern (Plateau gewollt?); Konter nach zwei kampffreien Leveln; L6 (Wendepunkt) nur ~73 s; Lampe/Werfen nur in L1, SHIFT mal Schleichen mal Blocken; Leas Frage kommt einmal; Karte als Atempause gestalten?; Gewicht der Umwege zum Ende.

- **P2 · Level 5: "Theke gratis" (Ereignis SHOT) — Entscheidung nötig** — umgesetzt als: 10 s kein Auf-Ex-Spiel, jeder Druck an der Theke ist ein Schluck (+18 Pegel, 0,6 s Pause). Soll es so bleiben, oder ein echtes kostenloses Glas mit einmaligem Effekt? Wo: level5.html (gratisShot, TUNE.shotDauer/shotSchluck). Bis zur Antwort: so lassen.

- [ ] **Neue Proben-Antworten gegenlesen** — 33 neue Antworten (Haiku geschrieben), Liste:
  `grep -o "txt:'[^']*'[^}]*probe:{" index.html level*.html karte.html`. Mindestens eine wirkt
  schief: "Ich hab nur an mich gedacht." als Ruf-Probe. Passen Ton und Personen zur echten Crew?
- [ ] **Level 8: Soll eine Kampfniederlage ein Scheitern sein?** — Heute (TUNE.kampfNiederlageEndet:
  false) geht der Heimweg nach einer Niederlage weiter, der Story-Zweig "MIT BLAUEM AUGE" bleibt.
  Mit true startet NOCHMAL direkt am Kampf neu, dann ist dieser Zweig nicht mehr erreichbar.
- [ ] **App-ID endgueltig festlegen** — Platzhalter `de.nachtschicht.spiel` in capacitor.config.json;
  die Recherche schlaegt `io.github.nikros07.nachtschicht` vor. Nach dem ersten Upload nie mehr aenderbar.
- [ ] **Datenschutz: reicht der Anker in ueber.html?** — Stores verlangen eine Datenschutz-URL; die
  Recherche empfiehlt eine eigene datenschutz.html (App-Fassung ohne GitHub-Hinweise).
- [ ] **Store: Konten, Gebuehren, Altersfreigabe** — App Store braucht ein Apple-Entwicklerkonto
  (jaehrlich) und einen Mac oder Cloud-Mac; Google Play ein Konto (einmalig) und 12 Tester ueber
  14 Tage. Alkohol-Thema heisst wahrscheinlich Apple 18+ und USK/PEGI 16. Details:
  docs/gameplay/recherche-store.md. Nur Nick kann Konten anlegen und bezahlen. Fragebogen-Vorschlag mit
  8 Stellen ENTSCHEIDUNG NOETIG: docs/store/texte.md (Abschnitt 8).
- [ ] **Am echten Telefon prüfen (Android Chrome UND iPhone Safari, dazu ein iPad quer und hoch)** — Service Worker/Offline/Installieren, Ton nach iOS-Unterbrechung, Multitouch (Stick + Knöpfe), Vollbild/Orientierung, Daumenreichweite, Stroboskop-Wirkung, iPad: Viertel-Skalierung des Bildes (Schärfe), Knopfgrenze 128 px, Bild oben + Bedienleiste unten (quer), große Tafel hochkant (seit 29.10.). Im Emulator nicht prüfbar. Start: `python tools/server.py --lan`. Liste: `LAUNCH.md`, `docs/launch/endabnahme.md`.
- [ ] **Impressum, Lizenz, Inhaltshinweis-Wortlaut** — `ueber.html` hat Platzhalter [NAME]/[ANSCHRIFT]/[E-MAIL]; keine Lizenz gewählt. Kein Rechtsrat; Details in `LAUNCH.md` unter OFFENE ENTSCHEIDUNGEN.
- [ ] **Marvin als Spiegel des Spielers** — passt das zur echten Mannschaftsgeschichte? Ebenso Moritz' Umzug, Jonas' Angst, Dennis' Kampf, Semihs Wunsch gefragt zu werden: gegen die echten Menschen lesen (`docs/launch/story-ist.md` Abschnitt Personen; Austauschtabelle `AUSBLICK` in `nacht/epilog.js`; Umbenennen mit `python tools/umbenennen.py`).
- [ ] **Handy-Steuerung am echten Gerät beurteilen** — Größen, Bogen und Menü sind nur in der
  Emulation geprüft (375x812 und 812x375). Daumenreichweite, Knopfgrößen und ob die rechte
  Hälfte als Hauptknopf zu empfindlich ist, kann nur Nick am Telefon sagen. Die Werte stehen
  in `platziere()` in `nacht/mobil.js` (k, Bogenwinkel 8/62/30/78, Abstände).
- [ ] **Sprungknopf an die Hauptposition, wenn kein Hauptknopf da ist?** — in Level 1 und 8 steht
  der Hauptknopf leer, während SPRUNG im Bogen sitzt. Rechts tippen löst dann den Sprung aus;
  ob der Knopf trotzdem in die Ecke rücken soll, ist Geschmack.

- [ ] **Echte Namen und Gesichter der Freunde** — Platzhalter sind Jonas, Dennis, Semih,
  Lea, Max Ferdi, Moritz, Tobi. Braucht Eingabe von Nick.
- [ ] **Finale in Level 8 entschärfen?** — gemessen sehr knapp; ein reiner Counter-Bot
  bringt den Anführer auf 1 HP, bevor er fällt. Soll es leichter werden?
- [ ] **`runner.html` irgendwo verlinken?** — ist von nirgends erreichbar.

---

## Erledigt (Nacht)

*(Die 5-Uhr-Routine trägt hier ein: Datum · Titel · Commit-Hash)*

- [x] ~~**P3 · Architektur 6.4: alle Level in Dateien**~~ (erledigt 10.12., lokal) — Level 1-8 liegen in level1/ … level8/ (tune, daten, logik, zeichnen), die Seiten enthalten kein Inline-Skript mehr (karte/runner bleiben inline). Je Level: nachttest zeilengleich, Bots gleich, Messskripte gleich, 14-58 Chromium-Bilder pixelgleich. Echter Service-Worker-Test: 79 Dateien im Cache, alle 10 Seiten starten offline ohne Fehler. CLAUDE.md/ARCHITEKTUR.md angepasst.

- [x] ~~**P3 · Architektur 6.4 Probelauf: Level 4 in Dateien**~~ (erledigt 10.12., lokal) — level4.html ohne Inline-Skript, Code in level4/tune.js, daten.js, logik.js, zeichnen.js (nur verschoben). Neues tools/seitenquelle.js; pruefe, nachttest, flagcheck, version.py, launchcheck, paket/www, umbenennen, sw.js-Stempelpruefung und Tests kennen levelN/. Beweis: nachttest und Bots gleich, 12 Chromium-Bilder pixelgleich, echter Service-Worker-Test offline (51 Dateien im Cache, Level 4 startet ohne Fehler).

- [x] ~~**P3 · Level 4: P-Taste pausiert in der Schlange nicht**~~ (erledigt 10.12., claude/gameplay, lokal) — pauseTaste merkt S.vorPause (wie level8): schlange <-> pause und kampf <-> pause, gemessen per update-Schleife und im Chromium; Esc-Menue in beiden Modi ok; Bot gewinnt.
- [x] ~~**P3 · Level 4: Ton, Pixel und Handy der neuen Elemente ungeprueft**~~ (erledigt 10.12., claude/gameplay, lokal) — Pixel und Handy im Chromium (960x600, 812x375, 375x812) in schlange, Kappe-Karte, kampf und PHASE-Ansage: keine Ueberlappung mit Balken/Knoepfen; PHASE-Ansage lief ueber die Leuchtschilder der Fassade -> dunkles Band dahinter. Ton bleibt ungeprueft.
- [x] ~~**P3 · Level 8: Popups waehrend RUNDE-Ansage pruefen**~~ (erledigt 10.12., claude/gameplay, lokal) — TUNE.popupBeiAnsage (false): SAFT.popup schweigt im Ansagebereich y 50-105 solange S.ansageT>0 (auch Erfolg-Popups); Gegenprobe mit true zeigt die Ueberlappung. Screenshots im Chromium.
- [x] ~~**P3 · Kulissen: Farben teils als Literale**~~ (erledigt 10.12., claude/gameplay, lokal) — Level-8-Kulisse: 78 Farben nach P, ungenutzte ARENEN-Felder himmel/boden/kante entfernt; n3-level8-kulisse.js gleiche Zahlen, Kulissen-Puffer je Arena byte-gleich.
- [x] ~~**P3 · Level 5: Raucherecke, Klos, Hinterausgang duenner als der Rest**~~ (erledigt 10.12., claude/gameplay, lokal) — n3-level5-ort.js: Raucherecke/Klos/Hinterausgang 27/24/24 -> je 3,9 %, alle Bereiche unter 20 % (Mittel 6,5 %). Glut und Neon nur ueber FX.
- [x] ~~**P3 · Level 7: Label PFANDWURF liegt hinter der Figur; Raumname-Geist unter der Einkaufsliste**~~ (erledigt 10.12., claude/gameplay, lokal) — PFANDWURF ueber dem Kopf (TUNE.wurfLabelY 26), beim Zielen ausgeblendet (sonst ueber KRAFT). Raumname-Geist existiert seit der Spaeti-Kulisse nicht mehr; ORTE[].name ist jetzt ungenutzt.

- [x] ~~**P2 · Gesprächsleiste quer: mehr als 3 lange Antworten scrollen**~~ (erledigt 09.12., claude/gameplay, lokal) — im headless Chromium mit echten DOM-Rechtecken: 667x375 und 812x375, 4 lange Antworten in 4 Spalten, Knoepfe 99-123 px hoch, scrollHeight = clientHeight (kein Scrollen); Baum KARTONS 50-67 px. Echtes Telefon ungeprueft.
- [x] ~~**P3 · iPad quer: Extra-Knoepfe ragen noch ins Bild**~~ (erledigt 09.12., claude/gameplay, lokal) — Chromium 1180x820 und 1133x744 (level5, level8, Hoechstfall mit allen Extras): alle Knoepfe unter dem Canvas, keine Ueberlappung, linkester Extra-Knopf 262 bzw. 313 px vom Rand. Echtes iPad ungeprueft.
- [x] ~~**P3 · Handy: LEICHTER/SCHWERER blitzen im ersten Bild**~~ (erledigt 09.12., claude/gameplay, lokal) — Chromium 667x375: direkt nach dem Laden display:none, sichtbar erst ab 147 ms und sofort an der endgueltigen Stelle (MutationObserver).
- [x] ~~**P3 · Level 6: Erinnerungsliste ueberdeckt links die Wanduhr**~~ (erledigt 09.12., claude/gameplay, lokal) — Wanduhren tiefer (TUNE.kulisse.uhrY 58 statt 34), Screenshots PC und Touch getrennt.
- [x] ~~**P3 · Level 6: Scheitern-Stinger verdrahten**~~ (erledigt 09.12., claude/gameplay, lokal) — gegenstandslos: Level 6 hat keinen Scheiterpfad. Wegknicken (Kondition 0) ist ein sanfter Rueckschlag - aufwachen am letzten Sofa, Zeit laeuft weiter, kein Ende-Bildschirm. Ob dort ein fail-Stinger klingen soll, waere eine Gestaltungsfrage.
- [x] ~~**P3 · routinen/nacht.md nennt die alte Pruefliste**~~ (erledigt 09.12., claude/gameplay, lokal) — Routine nutzt jetzt python3 tools/version.py + node tools/pruefliste.js; Browser-Pruefung erlaubt, wenn headless Chromium da ist.
- [x] ~~**P3 · Architektur 6.7: NACHT-TODO verschlanken**~~ (erledigt 09.12., lokal) — Erledigt-Eintraege bis Oktober nach docs/archiv/NACHT-TODO-erledigt-bis-2026-10.md (469 Zeilen); NACHT-TODO 912 -> ~450 Zeilen, Abschnitte unveraendert.

- [x] ~~**P2 · Level 1: Raeume innen noch ohne Kulisse**~~ (erledigt 19.11., claude/gameplay) — alle elf Raeume mit eigener Ausstattung je Typ (Klassenraeume unterschiedlich, Chemie, Bibliothek, Lehrerzimmer, Sekretariat, Turnhalle, Hausmeister, Keller), vorgezeichnet; n3-level1-raum.js: Mittel 52,7 -> 13,2 % leere Zeilen, alle unter 27 %. Raumschild zeigt den vollen Namen (vorher nach 9 Zeichen abgeschnitten). Durchsuchbare Moebel unveraendert, Bot gewinnt.

- [x] ~~**P2 · Aussehen: Level 2, 5 und 6**~~ (erledigt 18.11., claude/gameplay) — Level 2 bewohnte Wohnung je Raum (Flur, Wohnzimmer mit Lichterkette und TV, Kueche, Moritz-Zimmer, Bad, Balkon; PEGEL/MUT getrennt), Level 5 Club (Tanzflaeche, Menge im Takt, DJ, Bar, Lichtstrahlen; BAR-Doppelung weg), Level 6 traumhafte Kulisse (Raumverlaeufe, durchscheinende Erinnerungen, Staub). Leere Bildzeilen (nachttest --kurz): L2 39 -> 27 %, L5 42 -> 19 %, L6 45 -> 39 %. Flackerschutz L5 gemessen: Standbild (0,01 % Schwankung). Bots gewinnen. Ton und Geraet ungeprueft.

- [x] ~~**P3 · Wortgleiche Hilfsfunktionen in den Leveln**~~ (erledigt 18.11., claude/gameplay) — meldung, zeigeHinweis und pauseTasteSpiel stehen in nacht/hud.js; abweichende Fassungen (meldung in index/karte, pauseTaste in Level 3/4/8) kommentiert. nachttest und Bots vorher/nachher gleich, test/hud.test.js neu, alle Seiten im Chromium ohne Fehler.

- [x] ~~**P2 · Gewinn-Bots fuer jedes Level**~~ (erledigt 18.11., claude/gameplay) — tools/bots/ (ein Bot je Level, spielt ueber Tasten), `node tools/nachttest.js --bots`: alle 8 gewonnen in < 1 s; laeuft jetzt in tools/pruefliste.js mit (jedes Level bleibt gewinnbar).
- [x] ~~**P2 · Level 4: PERFEKT!-Popup laeuft durch den PHASE-Ansagesatz**~~ (erledigt 18.11., claude/gameplay) — waehrend der PHASE-Ansage keine PERFEKT-/Combo-Popups (TUNE.popupBeiAnsage); Screenshot ohne Ueberlappung (headless Chromium).
- [x] ~~**P2 · Level 8: Arenaname beruehrt den RUNDE-2-Satz**~~ (erledigt 18.11., claude/gameplay) — grosser Arenaname waehrend der RUNDE-Ansage aus; Screenshot sauber.
- [x] ~~**P3 · HUD-Beschriftung verdeckt den Raumnamen**~~ (erledigt 18.11., claude/gameplay) — TUNE.raumNameY in level2 (96) und level5 (58, ueber dem Dekor); Screenshots PC und 812x375.
- [x] ~~**P2 · Level 6: Sprung-Hinweis und Schweben im Browser pruefen**~~ (erledigt 18.11., claude/gameplay) — headless Chromium: alle drei Lichter erreicht, Hinweis beim ersten Sprung, Sinken 18 px/s.
- [x] ~~**P2 · Level 6: Handy-Sprungknopf testen**~~ (erledigt 18.11., claude/gameplay) — Emulation 812x375 und 375x812 (Touch per CDP auf #mb-zwei): Tippen springt, Halten schwebt, alle drei Lichter erreichbar. Echtes Geraet ungeprueft.
- [x] ~~**P2 · Level 7: Pfandwurf am Handy pruefen**~~ (erledigt 18.11., claude/gameplay) — Emulation 812x375/375x812: Halten zeigt LOSLASSEN, Loslassen wirft, S.treffer steigt (2/4 bzw. 3/4).
- [x] ~~**P2 · Level 2: Einschenken am Handy pruefen**~~ (erledigt 18.11., claude/gameplay) — Emulation 812x375, echte Touch-Ereignisse: Halten bis 0,80, Loslassen -> PERFEKT. MUT +3.
- [x] ~~**P2 · Level 5: Tanzen am Handy pruefen**~~ (erledigt 18.11., claude/gameplay) — Emulation: Tipp auf dem Schlag -> Combo steigt, daneben -> AUS DEM TAKT. Latenz am echten Geraet ungeprueft.
- [x] ~~**P2 · Level 5: Optik im Browser pruefen**~~ (erledigt 18.11., claude/gameplay) — Taktpunkt, Nebel, Status-Zeilen ohne Ueberlagerung (960x600, 812x375).
- [x] ~~**P3 · Runner: Boss-Werte doppelt**~~ (erledigt 18.11., claude/gameplay) — TUNE.bossHp/bossTelMul je Etappe, toter Rueckfall weg; n3-runner.js byte-gleich.
- [x] ~~**P3 · Tippfehler in wenn/tu bleiben still**~~ (erledigt 18.11., claude/gameplay) — tools/flagcheck.js meldet unbekannte Schluessel als harten Fehler (Werte aus STAND_VORLAGE + pegel); Gegenprobe nichFlag -> Exit 1.
- [x] ~~**P3 · Tote Zeilen in TIEFE_PRO_SEITE**~~ (erledigt 18.11., claude/gameplay) — karte/runner gestrichen, Kommentar.
- [x] ~~**P2 · Aussehen: leere Level-Kulissen**~~ (erledigt 18.11., claude/gameplay) — neue Orte statt leerer Flaechen, je im headless Chromium gesehen; leere Bildzeilen (Software-Canvas): Level 3 Sprint 69 -> 50 % (Mond, Fenster, Laternen, Haltestelle), Level 1 Flur 66 -> 45 % (Fenster, Pinnwaende, Keller, Himmel), Level 4 73 -> 17 % (Clubfassade, Schlange mit 33 Wartenden, Kordel), Level 7 51 -> 19 % (Spaeti mit Schaufenster, Leuchtschild), Level 8 Kampf 79/52/53 -> 44/34/36 % (Strasse, Hinterhof, Baustelle bei Sonnenaufgang). Kampf-Simulation L8 byte-gleich, Bots gewinnen. Ton und echtes Geraet ungeprueft.
- [x] ~~**P3 · Level 8: Phasenanzeige dunkel auf dunkel**~~ (erledigt 18.11.) — Phase 1 jetzt in P.dim.

- [x] ~~**P3 · nachttest.js ohne Filter zu langsam**~~ (erledigt 03.11., claude/gameplay) — ohne Filter laeuft jetzt jede Seite in einem eigenen Prozess (eine je Kern): 48 s -> 26 s auf 4 Kernen; `--zeit`, `--seriell`. Dazu `tools/pruefliste.js` (ganze Pruefliste parallel, ~18 s).
- [x] ~~**P2 · Level 4: Tempo-Basis und Rang-Grenzen kalibrieren**~~ (erledigt 03.11., claude/gameplay) — Bot-Messung n3-level4-rang.js (10 Laeufe je Bot): Profi vorher 72 Punkte im Schnitt (B), weil Nachsetzen nicht als Konter zaehlt. TUNE.rang konter.gut 0.85->0.7, combo.gut 5->4: Profi 81-83 (9x A, 1x B), Profi ohne Nachsetzen S, "lahm" B. tempoBasis/tempoJeTreffer nur gelesen (120/124/128 bpm) - Klang im Browser ungeprueft.
- [x] ~~**P2 · Level 4: Zeitlupe-Wirkung pruefen**~~ (erledigt 03.11., claude/gameplay) — gemessen mit SAFT.takt wie in kern.js (n3-level4-zeitlupe.js): 0,94 s Spielzeit in 1,5 s echter Zeit - im Ziel 0,85-0,95. Keine Aenderung; die alte Zahl 0,79 kam aus einer Messung ohne SAFT.takt.
- [x] ~~**P2 · Level 8: Rang-Grenzen kalibrieren**~~ (erledigt 03.11., claude/gameplay) — Bot n3-level8-rang.js: Start-Licht 0 + 4/4 Abschiede = 82 (A), Start-Licht 40 ohne Abschiede = 51 (C). TUNE.rang unveraendert (Messung im Kommentar). S ist praktisch unerreichbar -> Entscheidung nötig.
- [x] ~~**P3 · Level 8: Kampfwerte (KAMPF8) stehen ausserhalb des TUNE-Blocks**~~ (erledigt 03.11., claude/gameplay) — KAMPF8 steht direkt unter TUNE; c-level8-kampf.js vorher/nachher byte-gleich.
- [x] ~~**P2 · Level 8: Neustart, RUNDE-Ansage und Endbildschirm im Browser ansehen**~~ (erledigt 03.11., claude/gameplay) — Textbreiten headless (n3-level8-text.js: Fail-Text 167 px < 312) und im headless Chromium gesehen (Lebensbalken frei, Fail-Text lesbar). Neu gefunden: Arenaname-Glow beruehrt den RUNDE-2-Satz -> neuer Punkt.
- [x] ~~**P2 · Level 7: Rang-Zeitgrenzen kalibrieren**~~ (erledigt 03.11., claude/gameplay) — n3-level7-rang.js: S.zeit zaehlt nur freies Spiel, Bot 19 s -> alte 420/180 nie spuerbar. Jetzt 240/45 s (Schaetzung "Mensch = Bot x2-10"); Bot bekommt S. Gegen echte Spielzeiten pruefen: Entscheidung nötig (Zeitgrenzen).
- [x] ~~**P2 · Erfolge-Liste zeigt nur Titel**~~ (erledigt 03.11., claude/gameplay) — jeder Erfolg waehlbar, unten steht der Text des markierten (auch bei ???), zu lang -> ".."; test/menue.test.js 53. Im headless Chromium gesehen: keine Ueberlappung (PC und 812x375).
- [x] ~~**P2 · Auto-Pause geht bei jedem Fokuswechsel neu auf**~~ (erledigt 03.11., claude/gameplay) — geraet.js meldet beiSichtbar nur nach echtem hidden/pagehide, pause.js oeffnet nicht, solange hidden. Tests in pause.test.js und geraet.test.js. Echter Alt-Tab am Geraet ungeprueft.
- [x] ~~**P2 · Level 3: Gratis-Wiederholung ungetestet**~~ (erledigt 03.11., claude/gameplay) — n3-level3-gratis.js loest Ticket, Notbremse, Szene und neustartImBus aus - alles OK, kein Fehler im Level.
- [x] ~~**P2 · Pause: NEU STARTEN und ZUM MENUE im Browser durchspielen**~~ (erledigt 03.11., claude/gameplay) — headless (n3-pause.js) und im headless Chromium: Esc > NEU STARTEN > JA -> Titelbild; ZUM MENUE -> index.html mit MENUE.aktiv().
- [x] ~~**P3 · Store-Doku: (prüfen)-Stellen klaeren**~~ (erledigt 03.11., claude/gameplay) — 25 -> 13 Stellen; belegt mit offiziellen Quellen (Quellenliste am Ende von ANLEITUNG.md). Rest offen, weil capacitorjs.com und support.google.com aus der Cloud nicht erreichbar waren. WICHTIG: Google Play verlangt seit 31.08.2026 Ziel-API 36 (Verlaengerung bis 01.11.2026 abgelaufen).
- [x] ~~**P2 · Zwei Handys auf zwei Tasten**~~ (erledigt 03.11., claude/gameplay) — H oeffnet kein zweites Handy, sondern schaltet nur die Vibration; Meldung sagte faelschlich TON AUS. Jetzt "VIBRATION AUS/AN" und passender Tipp (index.html).
- [x] ~~**P3 · Tutorial: feste Taste E statt aktionsMarke()**~~ (erledigt 03.11., claude/gameplay) — Platzhalter {E} in hilfeTipp-Texten (nacht/hilfe.js), Level 6 muede/aufstehen und Level 7 wurf umgestellt; test/hilfe.test.js 51. Wie "!" im Tipptext am Handy wirkt: Entscheidung (Vorlage 6).
- [x] ~~**P3 · Level 1: Hausmeister-Meldungen nicht auf Tipps umgestellt**~~ (erledigt 03.11., claude/gameplay) — Befund veraltet: RAUS HIER steht ueberall als zeigeHinweis, SCHLUESSEL VOM GUERTEL ist ein Ereignis (meldung) wie SCHLUESSEL GEFUNDEN. Nach der Regel "Ereignis = meldung, Mechanik = hilfeTipp" schon einheitlich.
- [x] ~~**P3 · Level 6: ein Hinweistext, zwei unabhaengige Trigger**~~ (erledigt 03.11., claude/gameplay) — Befund veraltet: die Schleifenwand hat eigene, gestaffelte Texte; "DIESEN RAUM GAB ES SCHON EINMAL" kommt nur beim Betreten.
- [x] ~~**P3 · Level 6: `NACHTECHOS[].name` wird nirgends gelesen**~~ (erledigt 03.11., claude/gameplay) — echoName() liest e.name; Namen vorher/nachher gleich (n3-level6-echoname.js).
- [x] ~~**P3 · Rang-Grenzen Level 1, 2, 3 und 6 per Vollspiel pruefen**~~ (erledigt 03.11., claude/gameplay) — n3-level3-rang.js und n3-rang-126.js: Zufallstasten gewinnen keines der vier Level in 600 s (8-12 Seeds), also nie S. Fuer echte Kalibrierung braucht es Gewinn-Bots -> neuer Punkt (PLAN 6.3).
- [x] ~~**P3 · Lektion wiederholen können**~~ (erledigt 03.11., claude/gameplay) — Taste L auf dem Titelbild holt die Lektion zurueck (nacht/eingabe.js, LEHRE.nochmalVormerken), test/lehre.test.js. Handy-Weg und Hinweis auf dem Titelbild: Entscheidung (Vorlage 5).
- [x] ~~**P3 · `tools/level5_baeume.js` löschen**~~ (erledigt 03.11., claude/gameplay) — geloescht; 28 erledigte Umbau-Skripte nach tools/alt/ (mit README).
- [x] ~~**P3 · `TODO.md` ist veraltet**~~ (erledigt 03.11., claude/gameplay) — oben als veraltet markiert, verweist auf NACHT-TODO.md und docs/architektur/PLAN.md.
- [x] ~~**P2 · Level 5: Rang-Schwellen per Vollspiel kalibrieren**~~ (erledigt 03.11., claude/gameplay) — n3-level5-rang.js, 8 Bot-Laeufe: C C C B C C C C (nicht nur C, nicht nur S). TUNE.rang unveraendert; Zeit trennt bei Bots nicht (13-17 s) -> Entscheidung Zeitgrenzen.
- [x] ~~**P2 · Level 5: Kloppe-Treffer-Pfad testen**~~ (erledigt 03.11., claude/gameplay) — n3-level5-kloppe.js: 3 Seeds bis kloppeVorbei, 10 SAFT.treffer, 5 SAFT.schaden, keine Ausnahme.
- [x] ~~**P2 · Analyse nachholen: Karte**~~ (erledigt 03.11., claude/gameplay) — PLAYTEST.md Abschnitt Karte, Messskript n3-karte.js; Funde als neue Punkte.
- [x] ~~**P2 · Analyse nachholen: Runner**~~ (erledigt 03.11., claude/gameplay) — PLAYTEST.md Abschnitt Runner, n3-runner.js; Funde als neue Punkte.
- [x] ~~**P2 · Analyse nachholen: Engine**~~ (erledigt 03.11., claude/gameplay) — PLAYTEST.md Abschnitt Engine, n3-speicher/-speicherfehler/-schluessel.js; Funde als neue Punkte.
- [x] ~~**P2 · Analyse nachholen: Dramaturgie über die ganze Nacht**~~ (erledigt 03.11., claude/gameplay) — PLAYTEST.md Abschnitt Dramaturgie, n3-dramaturgie.js; Fragen unter Entscheidung nötig.
- [x] ~~**P2 · Proben-Antworten im Browser und am Handy sehen**~~ (erledigt 03.11., claude/gameplay) — im headless Chromium (Baum KARTONS, level2): gesperrt grau "(MUT 40)", bestanden gold, PC und 812x375, keine Ueberlappung. Echtes Telefon ungeprueft.
- [x] ~~**P2 · Tutorial: Tipps und WAS JETZT? im Browser sichten**~~ (erledigt 03.11., claude/gameplay) — im headless Chromium in index.html und level5.html: keine Ueberlappung mit dem HUD (PC, 812x375 Touch). Andere Level nicht einzeln.
- [x] ~~**P3 · Karte stuerzt bei ?nach=3.5 ab**~~ (gefunden und erledigt 03.11., claude/gameplay) — Math.round vor dem Klemmen, ungueltig -> 1 (n3-karte.js).
- [x] ~~**P3 · Karte: Doppeltipp ueberspringt den Umweg**~~ (gefunden und erledigt 03.11.) — TUNE.eingabeSperre 0,4 s nach Ankommen und Umweg; Doppeltipp bleibt auf der Karte (n3-karte.js).
- [x] ~~**P3 · Karte: "DIE JUNGS FEIERN DICH" bei leerer Crew**~~ (gefunden und erledigt 03.11.) — ohne Crew jetzt "DAS TUT GUT" (Wortwahl tauschbar).
- [x] ~~**P2 · ladeBest ohne try in sieben Leveln**~~ (gefunden und erledigt 03.11.) — alle Level nutzen ladeBestN(N) aus nacht/stand.js; n3-speicherfehler.js: vorher Level 4 und 8 in 120/120 Bildern Ausnahme bei gesperrtem Speicher, jetzt 0 auf allen 9 Seiten. Echter gesperrter Speicher im Browser ungeprueft.
- [x] ~~**P3 · Pegel direkt aus localStorage**~~ (gefunden und erledigt 03.11.) — ladePegel()/speicherePegel() ueberall, `grep PEGEL_KEY level*.html index.html` leer. Hinweis: die Engine-Funktionen klemmen nicht (Obergrenze waere eine TUNE-Entscheidung).
- [x] ~~**P3 · iPad quer: MENUE-Knopf ueberlappt das Bild**~~ (gefunden und erledigt 03.11.) — im Zweig leiste liegt MENUE jetzt unter dem Bild zwischen Stick und Tasten (rechneAnordnung o.menue). headless Chromium 1180x820: vorher 24 px im Bild, jetzt 573,708-619,752; 1133x744: vorher voll im Bild, jetzt 508,666-554,710. Telefone unveraendert (DOM-Rechtecke). Daumengefuehl am echten iPad ungeprueft.
- [x] ~~**P2 · Runner ignoriert Flackerschutz und Wackeln**~~ (gefunden und erledigt 03.11.) — Blitz und Wackeln ueber FX; n3-runner.js: Blitz-Alpha 0,45 -> mit Flackerschutz 0,113. Folge: "Wackeln aus" schaltet das Treffer-Wackeln jetzt ganz ab. Im Browser ungeprueft.
- [x] ~~**P2 · Runner fehlt im nachttest**~~ (gefunden und erledigt 03.11.) — runner.html in SEITEN mit eigenen Regeln (runnerLauf: Demo, Bot ab jeder Etappe inkl. Bosse, Nichtstun endet nach 10 s); gruen.

*Ältere erledigte Punkte (bis Oktober 2026) stehen in [`docs/archiv/NACHT-TODO-erledigt-bis-2026-10.md`](docs/archiv/NACHT-TODO-erledigt-bis-2026-10.md).*

---

## Blockiert

*(Was die Routine zweimal versucht hat und zurückgerollt hat — mit Grund.)*

- **2026-10-11 · P2 · Level 1, 6 und 7: toter Tiefen-Code** — nicht gebaut, kein Code
  geaendert. Grund: Zweifel am Spielgefuehl UND zu gross fuer einen kleinsten Eingriff
  (siehe „Zweifelst du..." in routinen/nacht.md), kein gescheiterter Bauversuch.
  Nachgemessen, der Befund stimmt: `TIEFE_PRO_SEITE['index.html']`, `['level6.html']`
  und `['level7.html']` stehen auf `false` (nacht/welt.js:54/59/60), alle drei Level
  rechnen trotzdem mit `S.tiefe`/`TUNE.tiefe*`/`tiefeNah()` weiter. ABER: das ist nicht
  kaputt - `tWelt()` (nacht/welt.js:98) liefert bei abgeschalteter Tiefe immer 0, darum
  wird z.B. der Sichtkegel in index.html (`imSichtkegel(...,S.tiefe,...)`, Zeile 1286)
  dadurch automatisch zur reinen Linie (`seit=0<=grenze`, also nie blockierend) - der
  Code ist toter Ballast, aber ungefaehrlich, genau wie es der Kopfkommentar von welt.js
  verspricht. Das macht die Sache zu einer reinen Aufraeum-Entscheidung, keiner
  Fehlerkorrektur: Entfernen heisst, in drei grossen Dateien (index.html: Sichtkegel-
  Trapez, ZU WEIT VORNE-Meldung, vier TUNE-Werte; level6.html: vier TUNE-Werte, sechs
  `tiefeNah()`-Aufrufe, `.t`-Felder an sechs Objektlisten; level7.html: vier TUNE-Werte,
  `tiefeNah()`-Aufrufe in `naechstesZiel()`, `.t`-Felder an DINGE/PFAND_PLAETZE/
  NACHTMENSCHEN, der irrefuehrende PFAND-Kommentar) jede Stelle einzeln zu pruefen,
  ohne dabei die Zeichenreihenfolge (die `.t`-Felder sortieren immer noch
  `zeichneNachTiefe()`) zu verschieben - das ist kein 15-Minuten-Punkt, und ein hastiger
  Schnitt haette eher die Zeichenreihenfolge verdorben als aufgeraeumt (nicht pruefbar ohne
  Browser - "Pixel, Layout" sind in dieser Sitzung explizit nicht messbar). Die Alternative
  (Tiefe fuer eines der drei Level bewusst einschalten) ist eine echte Spielgefuehl-
  Entscheidung. Frage fuer eine Entscheidung: Tiefe fuer Level 1, 6 und/oder 7 aktivieren
  (was wuerde sie dort bringen? bei Level 7 koennte sie das Pfand-Sammeln raeumlich machen,
  wie der eigene, bisher falsche Kommentar es verspricht), oder den toten Code in allen
  drei entfernen (grosse, aber risikoarme Aufraeumarbeit mit Browser-Nachkontrolle)?
  Fertig wenn weiterhin: für jedes der drei Level einzeln entschieden und gemessen - Tiefe
  bewusst aktiviert ODER die toten TUNE-Werte/Code-Stellen entfernt (grep danach leer).

- **2026-10-11 · P2 · Level 6: Pegel faellt schneller als die eigene Rechnung vorsieht**
  — nicht gebaut, kein Code geaendert. Grund: Zweifel am Spielgefuehl (siehe
  „Zweifelst du..." in routinen/nacht.md), kein gescheiterter Bauversuch.
  Nachgemessen (level6.html): `TUNE.pegelAbbauProSek=1,3` haengt an **keiner**
  Verlust- oder Blockierbedingung - `grep -n "S\.pegel" level6.html` zeigt nur
  Sichteffekte (Wobble, Nachbild, Farbwasch, HUD-Balken) und die Abbaurate von
  `S.kondition` (Zeile 613); ein Pegel von 0 beendet das Level nicht und
  verhindert nichts. Der Pegel ist die visuelle Umsetzung von „die Nacht wird
  langsam nuechtern" - *wie schnell* das gegenueber der eigentlichen Erschoepfung
  (echter Zeitdruck ueber Kondition/Sofas) laufen soll, ist eine Tempo-/
  Stimmungsentscheidung, keine messbare Fehlfunktion. Selbst mit korrekt
  eingeschaetzter Lauflaenge (Hin-Strecke + Schleife im Raum 101 + Rueckweg zu
  LEA, mehrere AUFGABEN unterwegs) waere eine „richtige" Abbaurate nur zu
  erraten, nicht zu messen - das birgt dasselbe Risiko wie beim Level-4-Punkt
  unten: unter Zeitdruck geraten haette es das Spielgefuehl eher verschlechtert
  als verbessert. Frage fuer eine Entscheidung: soll der Pegel langsamer
  abbauen (dann welche Zahl?), oder ist das schnelle Nuechterwerden so gewollt
  (dann bitte den TUNE-Kommentar entsprechend praezisieren, damit der naechste
  Fund nicht wieder von einer falschen Erwartung ausgeht)?
  Fertig wenn weiterhin: gemessene Pegel-Nullzeit bei Nichtstun deutlich ueber
  77s (oder bewusst belassen).

- **2026-10-05 · P2 · Level 4: jede Phase soll die vorige Antwort entwerten** — nicht
  gebaut, kein Code geaendert. Grund: Zweifel am Spielgefuehl (siehe „Zweifelst du..." in
  routinen/nacht.md), kein gescheiterter Bauversuch. Phase 2 entwertet die Phase-1-Antwort
  bereits echt: `naechsteArt()` schaltet den Rammstoss dazu, und `konterVersuch()` lehnt
  `opt.unblockbar` explizit ab (kampf.js Zeile 267) - Rammen MUSS man ausweichen, Kontern
  geht nicht mehr. Phase 3 aendert laut `naechsteArt()`/`starteAngriff()` nur noch Zahlen
  (kuerzere Fenster/Pausen ueber `TUNE.phaseWindupKuerzer`/`phasePauseKuerzer`) - keine neue
  Antwort. Eine echte vierte Antwort fuer Phase 3 braucht einen neuen Angriff, der Kontern
  UND Ausweichen beide entwertet (vermutlich: nur per Block zu entschaerfen) - das heisst
  `unblockbarJetzt` in eine fuer Konter und fuer Block getrennte Fahne aufzuspalten
  (aktuell eine gemeinsame, siehe level4.html Zeile 364 und kampf.js `opt.unblockbar` in
  `loeseTreffer`/`konterVersuch`), eine neue Windup-Pose UND eine Balance-Entscheidung
  (wie stark, wie oft) - das ist Gestaltung, kein kleinster Eingriff, und schlecht
  geraten haette den ohnehin knappen Kampf (siehe „Finale in Level 8 entschaerfen?" unter
  Entscheidung noetig) eher kaputt gemacht als verbessert.
  Fertig wenn weiterhin: Phase 2 und 3 verlangen je eine andere Antwort als Phase 1 -
  Phase 2 erfuellt das schon (Ramme), Phase 3 noch nicht.

- **2026-10-02 · P1 · Club-Decke: Banner oder Galerie an der Rückwand** — zweimal
  gebaut (zuerst bei y 24, dann tiefer bei y 56, beides x 630-1060 ueber Bar und
  Raucherecke), beide Male per `git restore level5.html` zurueckgerollt, weil die
  vorgeschriebene Messung (`node tools/nachttest.js`) den Bereich nie erreicht:
  der 60-s-Zufallslauf bewegt sich in Level 5 mit diesem Seed nur von x=40 bis
  x≈371 (Eingang und ein Stueck Tanzflaeche, siehe neuer Punkt unten), bevor ein
  Minispiel die restliche Zeit fuellt. Direkt mit der Kamera auf x=800 gestellt
  (wie beim Hinterausgang) sinkt die Zeile dort tatsaechlich von 65 % auf 40,6 %
  - der Baustein wirkt also, aber `node tools/nachttest.js` meldet trotzdem
  unveraendert 52,83 % (gerundet 53 %), weil dort nie hingeschaut wird. Fertig
  wenn in NACHT-TODO.md verlangt „leere Bildzeilen im Club" aus genau diesem
  Lauf - mit dem jetzigen Zufallslauf ist das Ziel so nicht pruefbar. Bleibt
  offen, bis der neue Punkt „Nichtstun-Zufallslauf Level 5 kommt nie ueber
  x=400 hinaus" entschieden ist.
  **Erledigt am 4.10.** (siehe „Erledigt (Nacht)"): der Zufallslauf erreicht den
  Bereich seit `66ecc5f`, das Banner steht seit `3243c27`.

- **2026-10-01 · P1 · Obere Bildhälfte füllen** — nicht gebaut, kein Code geändert.
  Grund: das Ziel (Club unter 45 % leere Zeilen, gemessen gerade bei ~78 %) verlangt
  eine Senkung um über 30 Punkte - das braucht durchgehende neue Deko (Decke, Lichter,
  Lautsprecher) über weite Teile der 1400 px Levelbreite, nicht ein paar Lampen an
  einer Stelle. Das ist ein echtes Kunst-/Gestaltungsprojekt, kein kleinster Eingriff,
  und unter Zeitdruck zusammengeschustert haette es eher ungleichmaessig/unruhig
  gewirkt als geholfen (siehe „Zweifelst du..." in `routinen/nacht.md`). Aufgeteilt am 1.10. in die Punkte Club-Decke und Obere Bildhälfte Level 2/6/7/8 (P1).
  Bleibt offen, jetzt mit echter Messzahl (vorher geschaetzt, jetzt durch den Software-Canvas von
  heute Nacht gemessen: 78 % statt der frueheren Browser-Schaetzung 73 %, Naeherung).

- **2026-10-01 · P1 · Club zum Ort machen: vier von sechs Bereichen sind leer** — nicht
  gebaut, kein Code geändert. Grund: der Punkt ist drei verschiedene Dinge in einem
  (Ausgang-Bedingung, vier Bereiche mit echtem Inhalt, mehr Nichtstun-Ereignisse) und
  der Inhaltsteil braucht neue Sprites/Deko und geschriebene Szenen - kein kleinster
  Eingriff, und unter Zeitdruck zusammengeschustert hätte es dem Club eher geschadet
  als genützt (siehe „Zweifelst du..." in `routinen/nacht.md`). Aufgeteilt in zwei
  neue, kleinere Punkte unter „Offen": die Ausgang-Bedingung (klein, sicher) und der
  Inhalt der vier Bereiche (bleibt groß, aber jetzt ohne die Ausgang-Frage vermischt).
