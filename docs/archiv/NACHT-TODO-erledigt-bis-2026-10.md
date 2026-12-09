# NACHT-TODO – erledigte Punkte bis Oktober 2026

Aus `NACHT-TODO.md` ausgelagert am 09.12.2026, damit die Liste kurz bleibt. Unverändert übernommen.

- [x] 2026-10-29 · P1 · Ruf zaehlt in Gespraechen: Proben-Antworten (probe:{ruf:N}/{mut:N},
  sichtbar, gesperrt grau mit (RUF 60), bestanden gold), Ruf-/Mut-Popups, fuenf Ruf-Stufen mit
  Ansage, Ruf in WAS JETZT?, 14 Erfolge (nacht/erfolge.js, Startmenue ERFOLGE), 33 neue Proben
  auf 9 Seiten, neue Ruf-Wirkungen in allen Leveln, Recherche docs/gameplay/recherche-dialoge.md
  (16 Spiele, 27 Ideen) · Sitzung · alle 24 Pruefungen gruen, flagcheck verloren 0.
- [x] 2026-10-29 · P1 · Tutorials und Entschaerfung: neue Engine nacht/hilfe.js (Erst-Tipps je
  Mechanik, WAS JETZT? mit Tab/Pausemenue/Handy, LOCKER-Angebot nach 2 Niederlagen), Schwierigkeit
  mit frist/fensterMin, gemeinsames Mindest-Konterfenster, vorgewaehlte Standardantwort im
  Gespraech, Lektion mit sichtbarer Uebungspuppe, je Level Tipps/Entschaerfungen/Checkpoints
  (Plan docs/gameplay/TUTORIAL-PLAN.md, Aufgaben T01-T14) · Sitzung · alle 22 Pruefungen gruen,
  Nachmessung docs/gameplay/messung-tutorial.md: 12 von 12 im Ziel (Konterfenster NORMAL 180 ms,
  L2 338 ms, L4 360 ms, L1 Moebelfalle 0/1000).
- [x] 2026-10-24 · P3 · Level 6: hartcodierter Pegel-Abzug beim Aufwachen
  jetzt eigener TUNE-Wert · `e313ec0` · `10` stand hartcodiert direkt neben
  TUNE.aufwachenMit. Neuer Wert TUNE.aufwachenPegelAb=10 (gleiche Zahl).
  Alle vier Pruefungen gruen.
- [x] 2026-10-24 · P3 · Level 8: toter Code und falscher Kommentar in
  starteLevel() entfernt · `c424375` · drei Zeilen nach dem `return;` waren
  nie erreichbar, der Kommentar "bleibt fuer Tests erreichbar" stimmte nicht.
  starteKonfrontation() setzt Modus/Hinweis/Meldung bereits selbst. Alle vier
  Pruefungen gruen, nachttest.js level8 identisch zum Stand davor.
- [x] 2026-10-24 · P3 · Level 8: Lektion zeigt im SPRUNG-Schritt SPRUNG statt
  ROLLE · `a4ed134` · Z.mobilKontext() ueberschrieb k.zwei stur mit dem
  letzten Space-Schritt (ROLLE), von Anfang an. Jetzt gewinnt der fruehste
  noch offene Space-Schritt. Gemessen per VM-Probe: vorher zwei='ROLLE' schon
  vor dem ersten Tastendruck, nachher zwei='SPRUNG' bis der Schritt erledigt
  ist, danach zwei='ROLLE'. Alle vier Pruefungen gruen.
- [x] 2026-10-24 · P3 · Level 7: Kassenpreise lesen TUNE statt dreifach
  hartcodierter EURO-Zahlen · `37bec71` · kassenWahl() und die Regal-Meldung
  lesen jetzt TUNE.preisWasser/TUNE.preisSnack. `grep -n EURO level7.html`
  zeigt keine wortgleiche Zahl mehr. Alle vier Pruefungen gruen.
- [x] 2026-10-24 · P3 · erzaehl.js: Kopfkommentar nennt starte() statt
  neuesSpiel() fuer kapitelZeigen · `3b89bba` · Kommentar behauptete das
  Gegenteil des tatsaechlichen Aufrufs. `grep kapitelZeigen nacht/erzaehl.js`
  widerspricht jetzt keiner Zeile. Alle vier Pruefungen und erzaehl.test.js
  gruen.
- [x] 2026-10-24 · P3 · Stehengebliebenes Duplikat aufgeraeumt (kein Code
  geaendert, nur gegengeprueft) — „Level 4: jede Phase soll die vorige Antwort
  entwerten" stand sowohl unter „Offen" als auch, mit identischem Wortlaut und
  Grund, seit 2026-10-05 unter „Blockiert" (Zweifel am Spielgefuehl, siehe
  dort). Der Offen-Eintrag war ein Karteileiche aus einem frueheren Merge.
  Gegen den aktuellen Code nachgelesen (level4.html `bossPhase`/`naechsteArt`/
  `kampf.js` `opt.unblockbar`): die Begruendung unter „Blockiert" stimmt nach
  wie vor, nur dieser Eintrag wurde entfernt.
- [x] 2026-10-24 · P2 · Level 8: Kopfkommentar nennt den Kampf gegen den
  Anfuehrer · `0dc239e` · "Kein Kampf, kein Tuersteher, kein Gegner mit
  Faeusten" stimmte nicht mehr (KAMPF8, starteGrossenKampf existieren seit
  Gameplay Stufe 2). Kommentar korrigiert. Alle vier Pruefungen gruen.
- [x] 2026-10-24 · P2 · App: beim Zurueckholen automatisch Pause · `d7816ad` ·
  Tab-Wechsel/Handy-Sperre liess das Spiel bisher sofort weiterlaufen. Neue
  generische Anmeldestelle `GERAET.beiSichtbar(f)` in geraet.js (ruft nie in
  spaetere Dateien hinein), pause.js meldet dort `PAUSE.auf()` an - das
  entscheidet selbst per `darfAuf()`, wo das nicht passt (Handy-Menue,
  Titelbild, Kapitelkarte, Lektion). Gemessen: `test/pause.test.js` von 52
  auf 56 bestanden (0 fehlgeschlagen) - neuer Abschnitt prueft Oeffnen am
  Rechner und das Ausbleiben am Handy (MOBIL.an). Alle vier Pruefungen
  gruen, Stempel erneuert.
- [x] 2026-10-21 · P2 · Gameplay Stufe 3: Pausemenue am Rechner (Esc: WEITER, NEU STARTEN,
  EINSTELLUNGEN, ZUM MENUE; nacht/pause.js in allen acht Leveln) und Store-Geruest (package.json mit
  Capacitor 8, capacitor.config.json, tools/www.py, docs/store/ANLEITUNG.md und texte.md, Schluessel in
  .gitignore) · Sitzung · test/pause.test.js 52 ok, test/www.test.js 15 bestanden, alle 18 Pruefungen
  gruen; im Browser (stumm) gesehen: Menue und Einstellungen, Spielzeit in der Pause +0,00 s/s, danach +1,03 s/s.
- [x] 2026-10-21 · P1 · Gameplay Stufe 2: alle acht Level mit Musik (nacht/musik.js, songs.js),
  Saft (nacht/saft.js), Rang S/A/B/C (nacht/wertung.js) und je einem neuen Element (L1 Flucht nach
  dem Schluessel, L2 Aufgabenliste + Einschenken, L3 Neustart im Bus + Kurven, L4 Combo + Phasen-
  Ansage, L5 Tanzen im Takt + Ereignisse wirken, L6 Schwebesprung + Lichter, L7 Pfandwurf +
  Einkaufsliste, L8 Neustart am Abschnitt + RUNDE-Ansage) · Sitzung · alle 16 Pruefungen gruen,
  acht Messskripte docs/gameplay/messung/s2-*.js gruen, im Browser: Musik laeuft (club 126 bpm),
  Rang-Tafel und Abzeichen gesehen, alle neun Seiten ohne Konsolenfehler. Stempel aktuell.
- [x] 2026-10-21 · P2 · Rang-Tafel verdeckt den Endtext nicht mehr unruhig · Sitzung · Tafel ist
  nur 3,4 s mittig und schrumpft dann zum Abzeichen oben rechts (im Browser gesehen); Grund jetzt
  rgba(...,0.95) statt 0.86, damit der Endtext darunter nicht durchscheint.
- [x] 2026-10-20 · Launch-Stand nach main geholt und claude/nacht nachgezogen · Sitzung.
- [x] 2026-10-20 · P1 · Level 5 Club: Tanzen im Takt, Club-Ereignisse wirken, Rang · Sitzung · Messung docs/gameplay/messung/s2-level5.js gruen (Tanz: Combo 8, ON FIRE +3 Ruf, daneben Combo 0; LICHT/NEBEL/DJ/SHOT wirken und enden; Rang genau einmal, Scheitern ohne Rang). node tools/nachttest.js, pruefe.js, kampf.test, flagcheck gruen. Wackeln laeuft ueber SAFT, S.ruettel entfernt.
- [x] 2026-10-20 · P1 · Level 6: Schwebesprung, Traum-Musik, Saft, Rang · Sitzung · Messung docs/gameplay/messung/s2-level6.js gruen (Hoehe 39 px, Sinken 18 px/s, Licht +14 Wachheit, Rang S/C).
- [x] 2026-10-11 · P3 · Level 7: Introzeile nennt die echte Ruhezeit · `1189657` ·
  „FUENF MINUTEN RUHE" passte zu keinem TUNE-Wert (30 Spielminuten laut
  startMinute/endMinute, 75 echte Sekunden laut levelSekunden) - jetzt
  „DREISSIG MINUTEN RUHE". Alle vier Pruefungen gruen.

- [x] 2026-10-11 · P1 · Level 8: JONAS- und TOBI-Zuneigung fliesst in den Abspann ein ·
  `dc4a169` · Zwei neue NACHHALL-Zeilen, gleiches Muster wie MORITZ/DENNIS/MARVIN/SEMIH/
  LEA: `beziehung('JONAS')>=10`/`beziehung('TOBI')>=20`. Gemessen: flagcheck.js zaehlt
  beide nicht mehr unter „nie gelesen" (nur noch HAUSMEISTER/DER LAUTE/DIE FRAU, keine
  Crew). Alle vier Pruefungen gruen, dazu erzaehl.test.js (52/0) und epilog.test.js (60/0).

- [x] 2026-10-11 · P2 · Level 7: Mobil-Sprungknopf verschwindet (Sprung tut hier nichts) ·
  `9423159` · Gleiches Muster wie Level 2 (a438b31) und Level 6 (7abf9e1): S.y wirkt nur
  kosmetisch, keine Hindernisse/Luecken. `zwei:null` in mobilKontext(). Gemessen:
  nachttest.js level7 weiterhin gruen. Alle vier Pruefungen gruen.

- [x] 2026-10-11 · P2 · Level 6: Mobil-Sprungknopf verschwindet (Sprung tut hier nichts) ·
  `7abf9e1` · mobilKontext() zeigte SPRUNG in praktisch jedem Spielzustand, obwohl S.y in
  Level 6 nur kosmetisch wirkt (keine Kollision, keine Hindernisse, keine Tiefe). Gleicher
  Fix wie Level 2 (a438b31, 6.10.): `zwei:null`. Gemessen: nachttest.js level6 weiterhin
  gruen. Alle vier Pruefungen gruen.

- [x] 2026-10-11 · P2 · Zwei stehengebliebene Duplikate aufgeraeumt (kein Code
  geaendert, nur nachgemessen) — „Analyse nachholen: Level 1, 6, 7, 8, Karte, Runner,
  Engine, Dramaturgie" war der urspruengliche Sammelpunkt, laengst in acht Einzelpunkte
  aufgeteilt (Level 1 `9508e31`, Level 6 `7e60128` erledigt; Level 7/8/Karte/Runner/
  Engine/Dramaturgie stehen als eigene Punkte weiter unten unter „Offen") — der
  Sammelpunkt selbst war nur noch ein Karteileiche. „Level 1: Titelbild ist eine
  Bedienungsanleitung" war seit `08af616` (4.10.) erledigt: `grep -n "const
  st=\[\['A D'" index.html` zeigt die vier Zeilen A D/SHIFT/W S/E, keine sieben mehr.
  Beide Male gegen den aktuellen Code/die aktuelle Liste gegengeprueft und entfernt.
- [x] 2026-10-06 · P2 · Level 2: Mobil-Sprungknopf verschwindet (Sprung tut hier nichts) ·
  `a438b31` · `mobilKontext()` zeigte SPRUNG trotz des Fixes vom 4.10. (c04f355, Titelbild/
  Lektion) weiterhin in jedem Zustand. Jetzt `zwei:null` an allen drei Stellen. Gemessen:
  nachttest.js level2 weiterhin gruen. Alle vier Pruefungen gruen.
- [x] 2026-10-06 · P2 · Fuenf stehengebliebene Duplikate in NACHT-TODO aufgeraeumt (kein
  Code geaendert, nur nachgemessen) — Lektionen-Uebungspuppe (Level 4 Konter `2e60b48`,
  Level 3 Block `59d5066`, Level 8 Rolle `d62c683`), Level 4 Jab/Schwung (`926e612`), Club
  Abfuhr spricht sich herum (`0e73e3a`), Club Sophie/Lena (`b6a6d00`) standen trotz laengst
  erledigter Commits noch unter „Offen" - vermutlich vom Launch-Merge mitgebracht, der eine
  aeltere Fassung von NACHT-TODO.md enthielt. Jeweils per grep gegen den aktuellen Code
  gegengeprueft und mit Verweis auf den bestehenden Commit als bereits erfuellt markiert.
- [x] 2026-10-06 · P2 · nachttest.js Level 5: x>900-Kriterium nachgemessen, bereits erfuellt ·
  (kein Code geaendert, nur gemessen) · Protokoll-Kopie von tools/nachttest.js (mit draw()-
  Aufrufen wie im Original, sonst unveraendert) zeigt maxX=1386 fuer den 60-s-Zufallslauf in
  Level 5 - der Fix vom 4.10. (`66ecc5f`) haelt auch nach dem Launch-Merge, nur die Modi-Liste
  hat sich geaendert (kein "mini" mehr in diesem Lauf, anderer Levelinhalt).

- [x] 2026-10-06 · P2 · Level 8: Wettlauf-Balance gemessen, bereits erfuellt · `cba5f49`
  (kein Spielcode geaendert, nur gemessen) · Wegwerf-Bot (Node,
  $TMPDIR) mit Sprung ueber alle elf Hindernisse: Start-Licht 0-28 mit MAX FERDI kommt immer
  an (Licht 57-85 % an der Haustuer), Start-Licht 40 ohne MAX FERDI mit allen fuenf Abschieden
  geht verloren (Licht 100 % bei x=4849 von 5160), Gegenprobe mit MAX FERDI und ohne Abschiede
  kommt bei Start 40 knapp an (97,1 %). Beide Haelften des „Fertig wenn" erfuellt, siehe Eintrag
  oben. Alle vier Pruefungen gruen (unveraendert, da kein Code geaendert).

- [x] 2026-10-06 · P2 · LEA-Zuneigung fliesst in den Abspann ein · `c9602d9` ·
  Neue NACHHALL-Zeile in level8.html nach demselben Muster: `beziehung('LEA')>=14`
  zeigt eine Nachricht im Abspann. Gemessen: `tools/flagcheck.js` zaehlt LEA nicht
  mehr unter „nie gelesen" - damit sind DENNIS/MARVIN/SEMIH/LEA alle vier erledigt.
  Alle vier Pruefungen gruen.

- [x] 2026-10-06 · P2 · SEMIH-Zuneigung fliesst in den Abspann ein · `6cd95f1` ·
  Neue NACHHALL-Zeile in level8.html nach demselben Muster: `beziehung('SEMIH')>=10`
  zeigt eine Nachricht im Abspann. Gemessen: `tools/flagcheck.js` zaehlt SEMIH nicht
  mehr unter „nie gelesen". Alle vier Pruefungen gruen.

- [x] 2026-10-06 · P2 · MARVIN-Zuneigung fliesst in den Abspann ein · `56a1674` ·
  Neue NACHHALL-Zeile in level8.html nach demselben Muster: `beziehung('MARVIN')>=14`
  zeigt eine Nachricht im Abspann. Gemessen: `tools/flagcheck.js` zaehlt MARVIN nicht
  mehr unter „nie gelesen". Alle vier Pruefungen gruen.

- [x] 2026-10-06 · P2 · DENNIS-Zuneigung fliesst in den Abspann ein · `bb2369d` ·
  Neue NACHHALL-Zeile in level8.html nach dem MORITZ-Muster: `beziehung('DENNIS')>=8`
  zeigt eine Nachricht im Abspann. Gemessen: `tools/flagcheck.js` zaehlt DENNIS nicht
  mehr unter „nie gelesen" (vorher dabei, seit dem Launch-Merge). Alle vier Pruefungen
  gruen.

- [x] 2026-10-05 · Sitzung · Launch-Ausbau auf `claude/launch`: Story (Bibel, acht Level, Abspann mit zehn Enden), Erzähl-Engine (Kapitelkarte, Plausch, Momente), Startmenü und Enden-Galerie, Geräte-Schutz und Offline-Modus, Handy-Abnahme im Emulator · `42c3b93` bis `44a236f`.
- [x] 2026-10-05 · P2 · Analyse nachholen: Level 6 · `7e60128` · Zweiter von acht Teilen.
  Ein Analyse-Agent hat level6.html vollstaendig gelesen; Kernfunde stichprobenhaft
  gegengeprueft (grep auf TIEFE_PRO_SEITE, pegelAbbauProSek, mobilKontext zwei:,
  aufwachen(), mag:['MORITZ',...]). Neuer Abschnitt „Level 6" in PLAYTEST.md mit
  sechs belegten Funden. Der bereits behobene FLACKERSCHUTZ-Fund und die bereits
  dokumentierte MORITZ-Luecke wurden gegengeprueft, aber bewusst nicht erneut
  gemeldet. Die sechs Einzelfunde als neue Punkte unter „Offen" eingetragen (zwei
  P2, drei P3 - der Tiefe-Fund zusammen mit dem gleichartigen aus Level 1). Keine
  Spiellogik geaendert, nur Dokumentation.

- [x] 2026-10-05 · P2 · Komfort-Schalter FLACKERSCHUTZ/WACKELN wirken jetzt · `727f73e` ·
  Betraf alle acht Level: S.blitz/S.ruettel (in Level 5 zusaetzlich das Stroboskop
  S.flacker) wurden roh gezeichnet statt durch FX.blitz()/FX.wackel() geschickt. An
  jeder der acht Lesestellen jetzt durchgereicht, der Pegel-Wobble ('wack') blieb
  unberuehrt (anderer Effekt). Gemessen (Software-Canvas, index.html): FX.blitz(1)
  1,000 ohne Flackerschutz, 0,120 mit; FX.wackel(6) 6,00 ohne, 3,00 mit. Alle vier
  Pruefungen gruen (kampf.test.js einmal durch einen bestehenden, unabhaengigen Flake
  rot, danach fuenfmal in Folge 22/0).

- [x] 2026-10-05 · P2 · Analyse nachholen: Level 1 · `9508e31` · Erster von acht Teilen
  des aufgeteilten Analyse-Punkts. Ein Analyse-Agent hat index.html und die elf
  geladenen Engine-Dateien vollstaendig gelesen; Kernfunde stichprobenhaft gegen-
  geprueft (grep auf FX.blitz/FX.wackel, TIEFE_PRO_SEITE, flagcheck.js fuer
  HAUSMEISTER, S.variante-Code - alle bestaetigt). Neuer Abschnitt „Level 1" in
  PLAYTEST.md mit sechs belegten Funden (toter Tiefen-Code, nie gelesene
  HAUSMEISTER-Zuneigung, zwei ungenutzte TUNE-Werte, wirkungsloser Sprung,
  hartcodierte Wurf-Physik, ein wirkungsloser Ausschluss in einer Spielart). Ein
  siebter, projektweiter Fund (FLACKERSCHUTZ/WACKELN ohne Wirkung) gehoert nicht zu
  Level 1 allein - als eigener neuer P2-Punkt unter „Offen" eingetragen. Keine
  Spiellogik geaendert, nur Dokumentation.

- [x] 2026-10-05 · P2 · Level 4: Jab und Schwung im Ausholen unterscheidbar · `926e612` ·
  Beide Angriffsarten nutzten dieselbe Windup-Sprite (SPR.bossWind). Neue
  SPR.bossWindJab: enger an den Schultern, mit sichtbarer roter Faust statt blossem
  Torso. Zeichenfunktion waehlt jetzt per `b.art==='jab'` zwischen beiden. Gemessen
  (Software-Canvas, Zeichenketten verglichen): 6 von 72 Zeichen zwischen bossWind und
  bossWindJab unterschiedlich (vorher 0, identisch). Alle vier Pruefungen gruen.

- [x] 2026-10-05 · P2 · Lektionen: Uebungspuppe fuer Rolle in Level 8 · `d62c683` ·
  Dritter und letzter Teil (Konter Level 4 `2e60b48`, Block Level 3 `59d5066`). Neuer
  Schritt in LEKTIONEN['level8.html'] mit `puppe:'rolle'`, gleiche Taste wie der
  bestehende SPRUNG-Schritt (Space - ausserhalb des Kampfes Sprung, im Kampf Rolle,
  siehe `rolleGedrueckt` in level8.html). `PUPPE_ARTEN.rolle` stand schon seit dem
  Block-Punkt, keine weitere Logikaenderung noetig. Gemessen per Simulation
  (node tools/nachttest.js level8): Lektion jetzt mit 4 statt 3 Schritten, LEER
  erledigt den neuen Schritt nur waehrend die Puppe ausholt/schlaegt. Alle vier
  Pruefungen gruen.

- [x] 2026-10-05 · P2 · Lektionen: Uebungspuppe fuer Block in Level 3 · `59d5066` ·
  Zweiter Teil (erster: Konter Level 4, siehe unten), vorher in zwei Punkte geteilt, weil
  beides zusammen ueber ~15 Minuten ging. `puppe`-Schritt-Typ in nacht/lehre.js verall-
  gemeinert: `PUPPE_ARTEN` haelt je Art (konter/block/rolle) Taste und Zeitfenster.
  Level 3s SHIFT-Schritt war bisher optional und zaehlte bei jedem Druck - jetzt
  `puppe:'block'`, nicht mehr optional, erledigt erst waehrend die Puppe ausholt/schlaegt.
  tools/nachttest.js generalisiert: prueft fuer 'block' (anders als 'konter') folgerichtig
  keinen Fruehdruck-Fehlschlag, weil deren Fenster von Anfang an offen ist. Gemessen per
  Simulation (node tools/nachttest.js level3): Lektion ok, SHIFT erledigt den Schritt nur
  waehrend ausholen/schlag. Alle vier Pruefungen gruen.

- [x] 2026-10-05 · P2 · Lektionen: Uebungspuppe fuer Level 4, nur Konter · `2e60b48` ·
  Neuer Schritt-Typ `puppe` in nacht/lehre.js, wie am 4.10. geplant: eine stillstehende
  `kaempfer()`-Instanz (ausholenDauer 1,2s) holt in `Z.takt()` endlos aus, `Z.taste()`
  zaehlt ein E nur, wenn `imKonterfenster(s._puppe,KAMPF.konterAnteil)` wahr ist - alles
  hinter `typeof kaempfer`/`typeof kaempferTakt`-Wachen, da fuenf von acht Leveln
  kampf.js nicht laden. Level 4s eigene Boss-Phasenlogik (`starteAngriff`/`bossPhase`)
  blieb unberuehrt. Die generische Lektionspruefung in tools/nachttest.js druckte bisher
  jede Taste sofort - ergaenzt um einen Fruehdruck-Check (darf den Puppe-Schritt nicht
  erledigen) und ein Takten bis ins Fenster (muss ihn erledigen). Gemessen per Simulation:
  Druck vor dem Fenster laesst `LEHRE.erledigt[i]` false, Druck ab zT>=0,792s (Fenster-
  anfang bei ausholenDauer*(1-konterAnteil)) setzt es true - beides jetzt automatisch in
  nachttest.js geprueft. Alle vier Pruefungen gruen (auch die fuenf Seiten ohne kampf.js).

- [x] 2026-10-05 · P1 · Club-Decke, vierter Schritt: Banner jetzt auch ueber Klos und
  Hinterausgang · `2981c28` · Die Rueckwand-Banner-Schleife (Bar/Raucherecke, `3243c27`)
  lief bisher nur bis x=1065 - kleinster Eingriff: dieselbe Schleife bis x=1400 verlaengert,
  keine neue Zeichenroutine. Der urspruengliche Messweg (56,7 %/59,4 % bei Kamera auf
  x=1150/x=1300) war nicht mehr rekonstruierbar (Vergleichslaeufe mit S.x-Settle und
  direktem S.kamX ergaben andere Werte als die alte Notiz) - eigene, dokumentierte Methode
  verwendet: S.kamX direkt gesetzt (1150 bzw. 1300), Spieler per S.x=-500 ausserhalb des
  Bildes (sonst verzerrt der Spieler-Umriss die Zeilenstatistik), modus:'spiel', ein
  draw()-Aufruf. Gemessen damit: leere Bildzeilen 70,0 % -> 27,2 % (kamX=1150) bzw.
  86,7 % -> 32,2 % (kamX=1300) - beide jetzt unter 50 %. Alle vier Pruefungen gruen,
  flagcheck.js unveraendert bei 7 verloren.

- [x] 2026-10-04 · P2 · Level 1: H-Meldung heisst nicht mehr HANDY · `6ce23e2` ·
  H (index.html, S.stumm) und das Engine-Handy (T, nacht/handy.js) sind zwei echte,
  unterschiedliche Mechaniken, keine tote Dopplung - H macht das eigene Handy beim
  Nachrichtenempfang unhoerbar/ohne Laerm (echte Schleich-Konsequenz ueber laerm() in
  nachricht()), T oeffnet das Engine-Handy mit den HANDY_DREHBUCH-Nachrichten der Nacht.
  Index.html laedt beide Module gleichzeitig - die Verwechslung war echt. Eine
  Zusammenlegung haette die Laerm-Konsequenz in die gemeinsame, levelneutrale
  nacht/handy.js tragen muessen - zu gross fuer einen Punkt. Kleinster sicherer Schritt:
  nur die Meldung bei H heisst jetzt TON AUS/TON AN statt HANDY STUMM/HANDY LAUT;
  S.stumm/nachricht()/laerm() unveraendert. Alle vier Pruefungen gruen.

- [x] 2026-10-04 · P2 · Level 1: Titelbild zeigt nur noch vier Grundtasten · `08af616` ·
  Sieben Tastenzeilen waren eine Bedienungsanleitung zum Lesen. Gemessen (Software-Canvas,
  Zeilen 95-160): die Ueberlappung aus der Beschreibung gab es nicht mehr (sieben sauber
  getrennte Zeilen y 100-152) - nur die Zeilenzahl verfehlte das Ziel. Lampe (Q) und Wurf
  (R) kommen schon als eigene Schritte in der Lektion (nacht/lehre.js, opt:true), H ist
  nur Audio. Jetzt nur noch A D/SHIFT/W S/E (vier Zeilen, deckungsgleich mit der
  Touch-Fassung). Gemessen: y 100-128, vier getrennte Zeilen. Alle vier Pruefungen gruen.

- [x] 2026-10-04 · P2 · Club: Sophie reagiert auf Pegel, Lena ist ansprechbar · `b6a6d00` ·
  Sophie hatte als einzige der drei keine Pegel-Bedingung (Mia/Kira schon) - neue Wahl ab
  pegel:55, gleiche Schwelle wie Mia, fuehrt zu einer eigenen Abfuhr. Lena stand seit der
  ersten Fassung neben der Tanzflaeche, aber naechstesZiel() kannte sie nicht - neuer
  LENA_BAUM (zwei kurze Zweige, keine Werte-Aenderung), als 'lena' verdrahtet. Ein erster
  Versuch mit tu:{mag:['LENA',6]} haette eine neue, nie gelesene Beziehung angelegt
  (flagcheck.js 9->10) - wieder entfernt. Gemessen per Headless-Lauf: Sophie bei Pegel 60
  zeigt die neue Wahl; naechstesZiel() bei Lena liefert {art:'lena'}. Alle vier Pruefungen
  gruen, flagcheck.js unveraendert bei 7 verloren/9 Beziehungen.

- [x] 2026-10-04 · P2 · Club: eine Abfuhr spricht sich jetzt im Gespraech herum · `0e73e3a` ·
  Der Ruf-Abschlag wirkte schon, aber keine andere Figur erwaehnte eine Abfuhr. Neuer
  Knoten startAbfuhr in allen drei Baeumen (MIA/SOPHIE/KIRA_BAUM), eine Zeile dann normal
  weiter zu start; redeMit() waehlt ihn, sobald eine ANDERE der drei schon einen Korb
  gegeben hat, nur einmal pro Figur. tools/nachttest.js: startAbfuhr zur Liste der von
  aussen betretenen Knoten ergaenzt (wie tanzGut/tanzSchlecht). Gemessen per Headless-
  Baumdurchlauf: Mia abblitzen lassen, danach startet das Gespraech mit Sophie bei
  startAbfuhr statt bei start. Alle vier Pruefungen gruen, flagcheck.js unveraendert
  bei 7 verloren.

- [x] 2026-10-04 · P2 · Level 2: Titelbild bringt keine wirkungslose Taste mehr bei · `c04f355` ·
  SPRUNG/LEER stand als Steuerung auf dem Titelbild, aber Level 2 ist flach (keine Tiefe,
  keine Hindernisse) - Springen hatte nie eine Spielwirkung. "WASD" als Sammelbegriff hatte
  dasselbe Problem: nur A/D bewegen, W/S (Tiefe) tun hier nichts. Die Lektion
  (nacht/lehre.js) lehrte beides schon vorher nicht. Titelbild zeigt jetzt nur noch A D
  (LAUFEN) und E (REDEN, SUCHEN, TRINKEN); der Sprung selbst bleibt im Code, wird nur nicht
  mehr beworben. Alle vier Pruefungen gruen.

- [x] 2026-10-04 · P2 · Level 2: mobilKontext() - Knopf zeigt an, was E tut · `794c62b` ·
  Ohne eigenes mobilKontext() griff der ALLGEMEIN-Fallback aus nacht/mobil.js - der Knopf
  hiess immer AKTION. Jetzt dieselbe Vorrangregel wie die echte Aktionsaufloesung in
  update() (Personen vor Moebeln, das Naehere gewinnt), plus Titel/Intro/Cutscene/Ende/
  Pause/Kampf/Gespraech. Gemessen per Headless-Lauf: REDEN bei Max Ferdi, NEHMEN am
  Kuehlschrank, TRINKEN an den Getraenken, SPIEGEL am Spiegel, SUCHEN/LEER am Tisch je
  nach S.durchsucht, WEITER waehrend des Mitnehmen-Gespraechs, KONTER im Kampf - vorher
  ueberall AKTION. Alle vier Pruefungen gruen.

- [x] 2026-10-04 · P1 · Club-Decke: Banner an der Rueckwand ueber Bar und Raucherecke · `3243c27` ·
  Dritter Schritt gegen die leere obere Bildhaelfte im Club, nach Lautsprecherreihe und
  Discokugeln. War zweimal blockiert (siehe „Blockiert"), weil der Zufallslauf diesen
  Teil des Levels nie erreichte - seit `66ecc5f` (Tastenmix-Punkt oben) geht das. Erster
  Versuch nur ein halb so hoher Rahmen (y 38-105) - kam auf 48,4 % statt der
  geforderten hoechstens 48, weil die Wand darueber und darunter leer blieb. Banner
  jetzt ueber die volle Wandhoehe (y 20 bis TIEFE.hinten). Gemessen (node
  tools/nachttest.js level5): leere Bildzeilen 46,5 % (gefordert hoechstens 48 %).
  Alle vier Pruefungen gruen, flagcheck.js unveraendert bei 7 verloren.

- [x] 2026-10-04 · P2 · nachttest.js: Zufallslauf in Level 5 kommt jetzt durch den ganzen Level · `66ecc5f` ·
  Tastenmix fuer den 60-s-Spiellauf war fast ausgeglichen (2x KeyD gegen 1x KeyA, dazu
  sieben Tasten ohne Seitwaertswirkung) - im Schnitt nur 10% der Hoechstgeschwindigkeit
  nach rechts. Erster Versuch (`c1e717e`, KeyD 5x) war in einem Wegwerf-Skript ohne
  draw()-Aufrufe gemessen und daher falsch: draw() zieht selbst aus Math.random()
  (Bildzittern), das im Nachttest an denselben Seed gekoppelt ist wie die
  Tastenauswahl - ohne draw() lief die Zufallsfolge anders als im echten
  `node tools/nachttest.js`. Mit dem echten Skript blieb derselbe Tastenmix bei
  x=639,8 nach 59 s haengen. KeyD jetzt 9x statt 2x (17 statt 10 Eintraege), KeyA
  weiterhin 1x, mit dem echten `node tools/nachttest.js level5` gemessen: x
  ueberschreitet 900 bei 41,4 s, Lauf endet bei x=1354 (Modi jetzt sogar
  spiel/mini/cutscene/ende - der Lauf kommt bis zum Ausgang). Macht den
  Club-Decke-Punkt (siehe „Blockiert" unten) wieder pruefbar. Alle vier Pruefungen
  weiterhin gruen, „verloren" bei flagcheck.js unveraendert bei 7.

- [x] 2026-10-03 · P2 · Bus: Fahrschein rettet nur noch eine Kontrolle, nicht die Fahrt · `a13acb2` ·
  Zwei zusammenhängende Fehler zugleich erledigt: (1) S.ticket machte für den Rest der
  Fahrt komplett unverwundbar (Sichtkegel aus, Verdacht eingefroren) statt nur die eine
  Kontrolle zu retten - jetzt steigt der Verdacht normal, bei 100 rettet das Ticket
  einmal (kein Leben weg, verbraucht) und die nächste Kontrolle trifft normal.
  (2) `ticket:flag('busTicket')` beim Levelstart ließ einen einmal gekauften Fahrschein
  jeden Neustart überleben - ticket startet jetzt immer `false`. Gemessen per
  Headless-Lauf: 1. erzwungene Kontrolle mit Ticket hp 3→3 (Ticket verbraucht),
  2. Kontrolle hp 3→2 (normal getroffen); nach neuesSpiel() mit weiterhin gesetztem
  flag('busTicket') ist S.ticket jetzt false statt true. Alle vier Prüfungen grün.

- [x] 2026-10-03 · P2 · Phase-3-Jab-Reaktionszeit: Konterfenster hat jetzt eine Mindestbreite · `add3dd5` ·
  Bei Pegel 100 und in Phase 3 schrumpfte das Fenster auf 0,085 s (unter jeder
  menschlichen Reaktionszeit). Neue TUNE.fensterMinSek (0,28s) hebt fensterAnteil
  so weit an, dass ausholenDauer*fensterAnteil nie darunter fällt. Betrifft nur
  schwung/jab, ramme bleibt unblockbar ohne Fenster. Gemessen: kleinste Fensterbreite
  über alle Phasen/Angriffe bei Pegel 100 vorher 0,085s, nachher exakt 0,280s
  (gefordert ≥0,28s). Alle vier Prüfungen grün.

- [x] 2026-10-03 · P2 · Pegel verengt das Konterfenster unsichtbar: Befund war veraltet ·
  nicht gebaut, kein Code geändert außer dem Fix oben. zeichneAusholbalken() in
  nacht/hud.js liest b.fensterAnteil direkt - dieselbe Quelle wie konterVersuch() in
  nacht/kampf.js. Balken und echtes Fenster stimmen schon überein, vermutlich seit der
  Kampfsprache-Vereinheitlichung (Commit `781b327`). Gemessen (Pegel 80, Jab): Balken-
  Fensterstart 0,420s vs. echter Fensterstart 0,423s - Differenz nur Pixel-Rundung.

- [x] 2026-10-03 · P2 · Level 4: Leertaste startet jetzt wirklich · `044eef1` ·
  Space war nur an die Ausweichrolle gebunden, nie an druckAktion() - das Titelbild
  versprach „E ODER LEERTASTE", aber nur E/Enter starteten. Jetzt wie in level3.html
  (druckSprung): Space löst außerhalb des Kampfes druckAktion() aus. Nebenbefund: der
  Nachttest drückt am Anfang Leertaste zum Starten - das lief bisher ins Leere, der
  „Nichtstun"-Lauf von Level 4 blieb auf dem Titelbild stehen (daher die bisherigen
  „0 Ereignisse"). Löst nebenbei den P3-Punkt „Wer nichts tut, wird nie getroffen" auf
  (siehe unten). Gemessen: nachttest.js level4 Nichtstun 300s vorher 0 Ereignisse (auf
  dem Titelbild), nachher 3 Ereignisse, letztes bei 9s (echter Kampf). Alle vier
  Prüfungen grün.

- [x] 2026-10-03 · P3 · Level 4: untätiger Spieler verliert in 9 s · (im selben Fund wie `044eef1`) ·
  Frage war nicht beantwortbar, weil der Nichtstun-Lauf bisher auf dem Titelbild
  steckte (siehe Fund oben). Nach der Space-Korrektur gemessen: S.hp 3 → 0 nach dem
  Intro-Skip bis Sekunde 9, S.modus wird 'ende', S.gewonnen=false. Ein untätiger
  Spieler verliert also zuverlässig - kein Softlock, kein zeitloser Kampf.

- [x] 2026-10-03 · P1 · Obere Bildhälfte Level 8 (Heimweg): Sterne, Mond, durchgehende Häuserreihe · `82c14c9` ·
  320 statt 30 Sterne (dichter verteilt, sonst reisst keine Zeile die Kanten-Schwelle),
  ein Mond gegenüber der Sonne, beide bis t=0,7 statt 0,6 sichtbar, und eine lückenlose
  Häuserreihe mit Fenstern statt einzelner Häuser mit 50-px-Lücken. Die lückenlose Reihe
  hätte die Sonne verdeckt, solange sie tief steht - zeichneSonne() läuft deshalb jetzt
  nach der Häuserreihe, nicht davor. Pixelprobe: Sonnenfarbe bei licht=0/30/60/75/100
  trifft exakt die erwarteten Werte (z. B. #fff4c2 bei licht=0), nicht mehr verschluckt.
  Gemessen (nachttest.js, 60 s Zufallslauf): leere Bildzeilen 76 % → 64 % (gefordert
  höchstens 66 %). Alle vier Prüfungen grün.

- [x] 2026-10-03 · P1 · Obere Bildhälfte Level 7 (Späti): Regal und Leuchtreklame · `a03bfed` ·
  Zwei Regalreihen mit Waren und eine leuchtende OFFEN-Reklame im Schaufenster, in der
  Ladenwand (x 300-520). Wie bei Level 6 liegt die Deko in der Bildmitte (y 70-108),
  nicht am oberen Rand, wegen der permanenten Vignette (mindestens 50 % Deckkraft).
  Gemessen (nachttest.js, 60 s Zufallslauf): leere Bildzeilen 73 % → 59 % (gefordert
  höchstens 63 %). Alle vier Prüfungen grün.

- [x] 2026-10-03 · P1 · Obere Bildhälfte Level 6 (Afterhour): Wanddeko (Plakate/Spinde) · `56f7b97` ·
  Deckenleuchten (y 23-29) blieben wirkungslos: die Vignette in zeichneFlur liegt mit
  mindestens 50 % Deckkraft permanent über dem Bild und schluckt dort fast jeden
  Kontrast (gemessen 68,685 % vor wie nach dem ersten Versuch, identisch bis auf drei
  Nachkommastellen). Näher an der Bildmitte (y 70-92, eine Sorte, wiederholt über die
  Flurbreite) bleibt genug Kontrast übrig. Gemessen (nachttest.js, 60 s Zufallslauf,
  Nachkommastellen temporär ausgegeben): 68,685 % → 58,494 % (gefordert höchstens
  59 %). Alle vier Prüfungen grün. Hinweis für Level 7/8: vor Deckenlicht-artigen
  Elementen prüfen, ob die jeweilige Zeichenfunktion eine ähnliche Vignette/Abdunklung
  am oberen Bildrand hat.

- [x] 2026-10-03 · P1 · Obere Bildhälfte Level 2 (Wohnung): Bilderrahmen, Regal, Wandverkleidung · `bcad605` ·
  Drei wiederholte Muster über die Breite (x 14-890) in zeichneWohnung(). Gemessen
  (nachttest.js, 60 s Zufallslauf): leere Bildzeilen 71 % → 49 % (gefordert höchstens
  55 %; die alte Referenz 65 % war vor dem Umbau der Mitnehmen-Wahl gemessen). Alle
  vier Prüfungen grün.

- [x] 2026-10-02 · P1 · Club-Decke: Discokugel und Lichtsäulen über der Tanzfläche · `c91cee8` ·
  Vier Discokugeln (Schachbrettmuster) mit gestreiften Lichtsäulen darunter, nur
  über x 170-620. Gemessen (nachttest.js, 60 s Zufallslauf): leere Bildzeilen
  65 % → 53 % (gefordert höchstens 58 %). Alle vier Prüfungen grün.

- [x] 2026-10-02 · P1 · Club-Decke: Lautsprecherreihe über die ganze Breite · `13ef962` ·
  Lautsprecher-Saeule mit Gitterstreifen, alle 50 px wiederholt ueber 1400 px
  Levelbreite in zeichneClub(). Gemessen (nachttest.js, 60 s Zufallslauf): leere
  Bildzeilen 77-78 % → 65 % (gefordert höchstens 68 %). Alle vier Prüfungen grün.

- [x] 2026-10-02 · P1 · Club, Klos: Befund war veraltet, Punkt gestrichen ·
  nicht gebaut, kein Spielcode geändert. WASCHBECKEN (x=1120) existiert seit der
  ersten Fassung von Level 5 (Commit `0a47a28`), lange vor dem Fund „vier von
  sechs Bereichen leer". Gemessen per Headless-Lauf: naechstesZiel() bei x=1120
  liefert {art:'wasser'}, E senkt den Pegel messbar (50,0 → 31,95) und zeigt
  „KALTES WASSER INS GESICHT". Klos hat also schon eine echte, wirksame
  Interaktion - der Befund war veraltet.

- [x] 2026-10-02 · P1 · Club, Hinterausgang: Kisten und ein Lieferant · `ad78867` ·
  Fuenf vier-hoch gestapelte Kisten (reichen in die leere Wand hinein) plus
  LIEFERANT (x=1250, Handlanger-Umriss) mit einem erklaerenden Satz. Gemessen mit
  Wegwerf-Software-Canvas auf den Hinterausgang-Ausschnitt: leere Bildzeilen 77.2 %
  auf 69.4 % (Differenz 7.8 Punkte, gefordert mindestens 5). nachttest.js grün.

- [x] 2026-10-02 · P1 · Club, Raucherecke: zwei Stehende mit je einem Satz · `39e80cb` ·
  RAUCHER1 (x=900) und RAUCHER2 (x=1010), vorhandener Tanzer-Umriss eingefaerbt, je
  ein Satz per E, kein Baum. Gemessen per Headless-Lauf: naechstesZiel() liefert an
  beiden Stellen das jeweils eigene Ziel mit dem richtigen Satz; nachttest.js grün.

- [x] 2026-10-02 · P1 · Club, Eingang: Garderobe zum Ansprechen · `0c6e875` ·
  GARDEROBE (x=70, SPR.theke), GARDEROBE_BAUM mit zwei Sätzen, ruf+1, einmal nutzbar.
  Gemessen per Headless-Lauf: naechstesZiel() am Eingang vorher {art:'garderobe'},
  ruf 50→51 · danach naechstesZiel() dort null, ruf bleibt 51. nachttest.js grün
  (5 Bäume/51 Knoten, vorher 4/48).

- [x] 2026-10-02 · P1 · Club-Uhr: Ambient-Ereignisse gegen die 193-s-Stille · `afea7a1` ·
  TUNE.CLUB_EREIGNISSE (8 Sätze), Zufallsbeutel ohne direkte Wiederholung, ab Sekunde 20
  alle ~25 s über ambientTakt(dt). Gemessen (Nichtstun 300 s): vorher 4 Ereignisse,
  letztes bei 107 s · nachher 16 Ereignisse, letztes bei 295 s (gefordert: mindestens 12,
  letztes nach 270 s).

- [x] 2026-10-01 · P1 · Nachttest: Software-Canvas für Pixelmessung · `307b659` ·
  leere Bildzeilen (60-s-Zufallslauf, Mittelwert): Wohnung 65 % (Referenz 66, Diff 1) ·
  Club 78 % (73, Diff 5) · Afterhour 69 % (72, Diff 3) · Späti 73 % (77, Diff 4) ·
  Heimweg 76 % (77, Diff 1) — alle innerhalb der geforderten 8 Punkte. Keine echte
  Browser-Messung, sondern ein eigener Software-Rasterizer (fillRect/drawImage/Pfade/
  Verläufe), gegen die Browser-Referenz aus PLAYTEST.md kalibriert.

- [x] 2026-10-01 · P1 · Bus: Ablenkung zieht Kontrolleure auf den Spieler zu ·
  `5dbf1c1` · Gemessen (Spieler reglos bei x=325, 8 s Ablenkung ab Trigger):
  Abstand des naechsten Kontrolleurs vorher 85 px, sank auf 0 und loeste Alarm
  (erwischt) aus · nachher (mit Fix) 289/317/322/338/668 px, kein Alarm in 8 s.

- [x] 2026-10-01 · P1 · Club: Ausgang öffnet erst mit einem Grund · `297f845` ·
  abgespalten von „Club zum Ort machen" (siehe Blockiert). Gemessen per Headless-Lauf:
  frischer Levelstart, direkt zum Ausgang, E gedrückt -> Modus blieb vorher 'cutscene'
  (sofort offen), jetzt bleibt er 'spiel'. Nach einer Interaktion (Wasser am
  Waschbecken) -> E am Ausgang wechselt zu 'cutscene'.

- [x] 2026-10-01 · P1 · Level 2: Mitnehmen-Wahl kommt nach dem Kampf · `b524a82` ·
  Wahl steht jetzt am Levelanfang, `aktiveAufgaben()` filtert danach. Gemessen per
  Headless-Lauf: bei „klein" sind nur jacke+ausweis aktiv, Kampf/Cutscene lösen schon
  danach aus, Crew danach [MORITZ, MAX FERDI]; bei „alle" bleibt alleFertig() mit nur
  jacke+ausweis false, nach allen vieren true, Crew danach [MORITZ, MAX FERDI, FINN,
  DAVID]. DER SCHLÄFER/DER TELEFONIERER heißen jetzt FINN/DAVID, mit je drei Sätzen
  nach dem Aufwecken/Holen.

- [x] 2026-10-01 · P2 · Bus: blinkendes E über den Verstecken erscheint nie · `ba1890b`
  · Zeichenroutine nutzte eine eigene hartkodierte Tiefenprüfung (<=0.3) statt
  tiefeNah() wie naheVersteck(). Da S.tiefe im Bus (Tiefe aus) bei gangTiefe (0.72)
  steht und alle Verstecke t 0.10-0.20 haben, war die Prüfung nie erfüllt. Gemessen:
  Bedingung für das E an Versteck v1 war false, ist jetzt true - naheVersteck() fand
  den Spot beide Male.
