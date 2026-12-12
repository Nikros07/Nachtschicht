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

- [ ] **P2 · Handy hochkant, Groesse GROSS: Stick ueberlappt den Sprung-Knopf** — in Ruhestellung 68-71 px Ueberdeckung bei 360x640, 375x667, 390x844 (MITTEL ohne Ueberlappung); gemessen 12.12. mit test/mobil.test.js-Rechnung. Layoutfrage (Stick kleiner oder Sprung hoeher?), darum nicht blind gebaut. Wo: nacht/mobil.js (rechneAnordnung) · Fertig wenn: eine Pruefung „Stick ueberlappt keinen Knopf“ in test/mobil.test.js ist fuer alle Hochkant-Faelle gruen und ein Screenshot bei 390x844 GROSS zeigt keine Ueberdeckung.

*Regel für alles Folgende: ein Punkt = höchstens ~15 Minuten, ein Bereich, eine Messzahl. Ist er größer, vorher teilen.*

### P2
- [ ] **P3 · Level 6: Scheitern-Stinger verdrahten** — Level 6 hat keinen Scheiterpfad
  (wegknicken startet neu). Erst relevant, wenn ein Scheitern dazukommt. Wo: level6.html
  (levelGeschafft, traumEnde) · Fertig wenn: Scheiter-Pfad vorhanden und MUSIK.stinger('fail') ruft.
- [ ] **P3 · Level 4: Ton, Pixel und Handy der neuen Elemente ungeprueft** — Combo-Popups,
  PERFEKT-Popup, PHASE-Ansage (textGlowC Groesse 3), Musik-Abschnittswechsel phase2/phase3.
  Wo: level4.html (zeichneAnsage, Konter-Block in kampf()) · Fertig wenn: im Browser gehoert und
  auf Handy-Breite (375 px) gesehen, keine Ueberlappung der PHASE-Ansage mit dem Lebensbalken.
  **Stand 03.11.:** headless Chromium: PHASE-Ansage ueberlappt nichts (PC, 812x375, 375x812); PERFEKT!-Popup laeuft durch den Ansagesatz -> neuer Punkt. Ton weiter ungeprueft.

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
- [ ] **P2 · Gesprächsleiste quer: mehr als 3 lange Antworten scrollen** — begrenzt auf 45 % der Höhe, bei 4 Antworten nur 45 px je Antwort.
  Wo: nacht/mobil.js (Gesprächsleiste) · Fertig wenn: bei 4 langen Antworten (667x375) alle sichtbar, jede mindestens 44 px, ohne Scrollen.
  **Stand 03.11.:** VORBEREITET, im Browser teils geprueft: quer ab 4 Antworten 4 Spalten (talkMass in mobil.js), Rechnung n3-mobil-layout.js; headless Chromium 667x375: alle 4 Knoepfe sichtbar, 157x67 px. Am echten Telefon ungeprueft.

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
- [ ] **P3 · iPad quer: Extra-Knoepfe ragen noch ins Bild** — seit 29./30.10. rutscht das Bild auf
  Tablets quer nach oben (Klasse `mobil-leiste`, ab 100 px Resthoehe); Aktion, Sprung, Blocken und
  Stick liegen bei 1180x820 und 1133x744 (iPad mini, Knoepfe dort kleiner: 81 px) ganz in der Leiste.
  Nur die Level-Extras (mb-x1/mb-x2) ragen 30-55 px ins Bild. Wo: nacht/mobil.js (platziere, Zweig
  leiste) · Fertig wenn: im Browser bei beiden Groessen (?touch=1) auch mb-x1/mb-x2 nicht ueber dem
  Canvas und keine Knoepfe ueberlappen sich - ohne dass sie weiter als ~300 px vom rechten Rand liegen
  (Daumen). Braucht Browser.
  **Stand 03.11.:** VORBEREITET: im Zweig leiste liegen x1/x2 jetzt in der Leiste (rechneAnordnung, LEISTE_TASTE 48). headless Chromium 1180x820/1133x744: Hauptknopf, Zwei, Block, Stick unter dem Bild. Echtes iPad ungeprueft.

- [ ] **P3 · Handy: LEICHTER/SCHWERER blitzen im ersten Bild** — vor dem ersten Takt sind beide kurz über dem Hinweistext zu sehen, danach ausgeblendet.
  Wo: nacht/mobil.js (Titelbild-Knöpfe) · Fertig wenn: im ersten Bild nach dem Laden (667x375) sind sie nicht sichtbar.
  **Stand 03.11.:** VORBEREITET: #mb-x1/#mb-x2 starten mit visibility:hidden, erst nach platziere() sichtbar. Erstes Bild am Telefon ungeprueft.
- [ ] **P3 · Optionale Story-Punkte der Aufträge nicht gebaut** — Karte: Pizza-Umweg, Brunnen, Musiker (`docs/launch/auftrag-karte.md`); ~~Level 2: Karte GRUPPE~~ (12.12., `e91cd1b`, als Plauschzeile 3,2 s nach der Wahl); Level 2: Trikot-Meldung und Level 5: Mia-Noten brauchen eine Story-Antwort (siehe NACHT-BERICHT.md vom 12.12., Abschnitt Entscheidungen) - die Routine baut sie erst, wenn Eve geantwortet hat. Karte wartet auf „Umweg 5, 6 und 7 ohne Gegenueber“.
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




- [ ] **P3 · Pruefwerkzeuge: Rest aus dem Architektur-Plan** — 6.4 grosse Seiten aufteilen (erst Level 4), 6.5 globale Namen buendeln, 6.6 Stempel-Merge-Ablauf, 6.7 Doku verschlanken (alte Erledigt-Eintraege nach docs/archiv/). Wo: docs/architektur/PLAN.md · Fertig wenn: je Schritt wie dort beschrieben.
- [ ] **P3 · routinen/nacht.md nennt die alte Pruefliste** — dort stehen Einzelbefehle mit alten Zahlen ("22 bestanden"). Die Routine darf routinen/ nicht aendern; Nick/Eve von Hand: auf `node tools/pruefliste.js` umstellen. Wo: routinen/nacht.md (:35-38, :88) · Fertig wenn: Routine ruft pruefliste.js.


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

- [x] ~~**Nacht 12.12.2026**~~ (claude/nacht, Stempel BUILD 202612120412) —
  P3 Level 4: P pausiert auch in der Schlange · `e575de6` · Kappe-Karte lief in 2 s Pause 1,217 s weiter -> 0 s; test/level4-pause.test.js (11).
  P3 Level 8: Popups waehrend RUNDE-Ansage · bereits erfuellt · gemessen 0 Popups in 182 Ansage-Bildern (Kampf ruft keine Popup-SAFTs).
  P3 Kulissen Level 8: Farben in P · `644fc6a` · ~70 Literale in P, ARENEN.himmel/boden/kante, P.fensterG, P.sandBoden entfernt; n3-level8-kulisse 44/34/36 % vorher = nachher, Bild-sha1 gleich.
  Neu: Level 8 Leertaste in der Pause -> zurueck in den Modus davor · `cd775b8` · vorher landete man im Wettlauf; ohne Rolle beim Fortsetzen.
  Neu: Level 8 E blaettert in der Pause kein Gespraech · `6b8019a` · test/level8-pause.test.js (12).
  P3 Level 6: Erinnerungsliste ueber der Wanduhr · `74b665e` · 3 Zeilen Ueberdeckung -> 2 Zeilen Abstand (Screenshot).
  P3 Level 7: PFANDWURF-Schild ueber Kopfhoehe · `71cb383` · Raumname-Geist war schon seit `9ac1a57` weg.
  Neu: Level 7 ERLEDIGT-Popup rechts der Liste, kein Popup beim Start ohne Crew · `08e8ae7` · Start 2 -> 0 Popups.
  P3 Level 5: hintere Bereiche dichter (Bodenmuster) · `13c97b9` · Raucherecke 27,2 -> 7,8 %, Klos 24,4 -> 7,8 %, Hinterausgang 23,9 -> 6,7 %.
  Neu: ladeStand() prueft den Speicherstand · `7eed94c` · kaputte Typen liessen das Spiel abstuerzen/Mut auf 100 springen; test/nacht.test.js (52).
  Neu: Linkshaender-Stick rechnet mit dem rechten Sicherheitsrand · `5332e01` · 667x375 Rand 47: 4 px im Rand -> frei; test/mobil.test.js (27).
  Neu: Tests komfort (36) und welt (78) · `9b94a99`, `868729e`. n3-mobil-layout.js laeuft ohne alten Commit · `187201f`.
  P3 Story: Level 2 GRUPPE-Zeile · `e91cd1b`. Level 2 S.kartonT -> TUNE.kartonEchoNach · `1aeacb2` · 14,98 s vorher = nachher.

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
