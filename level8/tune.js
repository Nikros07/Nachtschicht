/* ============================================================================
   NACHTSCHICHT - LEVEL 8: HEIMWEG (FINALES LEVEL)

   Die letzte Etappe der Nacht. Der Weg gegen den Anfuehrer der Gruppe endet
   in einem vollen Nahkampf (KAMPF8, starteGrossenKampf) - der eigentliche
   Endgegner bleibt aber die Sonne selbst. Der Himmel wird waehrend des
   ganzen Levels sichtbar heller, das ist gleichzeitig die Uhr UND die
   Niederlage: erreicht das Licht 100, bist du auf offener Strasse erwischt
   worden. Schatten (Baeume, Haeuser, eine Unterfuehrung) bremsen die Sonne,
   Hindernisse (Muelltonnen, Jogger, ein Muellwagen) kosten dir Zeit und
   zusaetzlich Licht, wenn du sie nicht ueberspringst.

   Dieses Level hat KEIN Level 9. Sieg fuehrt zurueck zu index.html
   ("ganzes Spiel neu starten"), nicht zu einem naechsten Level.

   >>> ALLE REGLER STEHEN HIER OBEN. <<<

   DATEIEN: level8/tune.js (TUNE, KAMPF8, P) -> daten.js (Sprites, Tabellen, Texte) -> logik.js
   (Zustand, Eingabe, Wettlauf, Finale, Enden, Kampf, update) -> zeichnen.js (Kulisse, draw,
   Schleife). Klassische <script src> in level8.html, in dieser Reihenfolge; alle Namen sind
   global wie zuvor.
   ========================================================================== */
const TUNE = {
  lichtProUmweg:    4,   // so viel weiter ist die Sonne pro Umweg auf der Karte
  /* (1) BEWEGUNG - etwas ruhiger als Level 2, das ist der letzte lange Weg */
  gehTempo:       100,
  beschleunigung: 950,
  bremsung:      1300,
  luftKontrolle:   0.55,
  gravitation:    920,
  sprungKraft:   -235,
  kurzsprung:      0.45,
  coyoteMs:        95,
  puffermMs:      130,

  /* (2) KAMERA */
  kameraTraegheit: 6.5,
  blickVoraus:    26,

  /* (3) DER PEGEL - was vom Abend noch uebrig ist, baut hier weiter ab.
     Kein Blackout mehr in diesem Level - der Gegner ist die Sonne, nicht
     der Alkohol. Der Pegel ist hier nur noch Flavor/Erschwernis (Wackeln,
     Tempo), keine eigene Niederlage. */
  pegelAbbau:      1.0,
  wackelnAb:       55,
  langsamAb:       85,

  /* (4) DIE SONNE - der Endgegner. Steigt immer, im Schatten langsamer. */
  lichtDauerBasis: 65,     // Sekunden bis 100% Sonne bei voller Belichtung (vorher 55)
  schattenFaktor:   0.35,  // Baeume/Haeuser: die Sonne waechst nur so schnell
  tunnelFaktor:     0.12,  // Unterfuehrung schuetzt noch deutlich mehr
  hindernisStrafe:  5,     // Lichtsprung bei einem Treffer (vorher 9)
  hindernisRuettel: 5,
  hindernisKnockback: 55,

  /* (5) HINDERNISSE */
  hindernisRadius:  9,     // wie nah du dran sein musst, um zu treffen
  hindernisHoehe:  9,      // so hoch muss dein Sprung sein, um drueberzukommen (vorher 13)
  warnAbstand:    90,      // ab so viel Abstand blinkt das ! vor einem Hindernis (vorher fest 40)
  joggerAmplitude: 10,
  joggerTempo:      1.6,

  /* (6) DIE WELT */
  levelBreite:   5200,
  zielPuffer:      40,

  /* (7) ABBIEGUNGEN - die Crew biegt unterwegs ab. Tschuess rufen ist freiwillig
     und kostet Sonne: die Figur steht abbiegeKosten Sekunden still (die Sonne
     steigt in der Zeit ganz normal weiter). Nur wenn die Sonne noch mehr als
     abbiegeVorsprung Sekunden entfernt ist, kommt ueberhaupt ein Fenster. */
  abbiegeBei:       [0.15,0.30,0.45,0.60,0.75],   // Anteile von ZIEL_X, ein Slot je Abbieger
  abbiegeFenster:     2.0,
  abbiegeFensterKira: 3.0,   // wer im Club Tschuess statt Bis gleich gesagt hat
  abbiegeKosten:      1.5,
  abbiegeVorsprung:   8,
  abbiegeReserve:     4,     // Sekunden Sonne, die nach dem Abschied bis zum Ziel noch uebrig sein muessen
  abbiegeAbstand:    30,     // so weit hinter dir steht die Figur am Strassenrand
  abbiegeBeziehung:   4,

  /* (8) FINALE UND ABSPANN */
  finaleSchrittMin: 3.4,     // kuerzeste Dauer einer Finale-Karte
  finaleBasis:      2.2,     // Grunddauer, dazu je Zeichen
  finaleJeZeichen:  0.09,
  finaleFrei:       0.4,     // so lange sperrt eine Karte das Wegtippen
  ueberspringen:    0.7,     // E halten, dann kommt der Abspann
  abspannFrei:      0.4,

  /* (9) NEUSTART AM ABSCHNITT - Scheitern im Wettlauf startet am Wettlauf neu
     (Licht vom damaligen Start). Kampf: false = Niederlage wie bisher, der Heimweg
     geht weiter (Story-Zweig "MIT BLAUEM AUGE" bleibt erhalten). true = Kampfniederlage
     ist Scheitern, NOCHMAL startet direkt den Kampf (ohne Gespraech). */
  kampfNiederlageEndet: false,

  /* (10) PHASEN-ANSAGE UND MUSIK */
  zeitlupeFaktor:   0.3,     // Rundenwechsel im Kampf: Spielzeit auf diesen Anteil ...
  zeitlupeSek:      0.8,     // ... fuer so viele Sekunden
  ansageSek:        1.5,     // Dauer der grossen RUNDE-Ansage
  popupBeiAnsage:   false,   // true: Popups auch waehrend der RUNDE-Ansage (sie liefen sonst durch den Satz)
  popupAnsageY0:     50,     // Ansagebereich: Popups in y von ...
  popupAnsageY1:    105,     // ... bis hier werden waehrend der Ansage verschluckt
  ansageSatz2:      'DIE ANDEREN KOMMEN DAZU.',
  ansageSatz3:      'JETZT FLIEGT WAS.',
  arenaNameY:        86,     // grosser Arenaname beim Arenawechsel; waehrend einer RUNDE-Ansage aus (sie stuende sonst auf dem Satz bei y=96)
  tempoBasis:       112,     // Song-Tempo; auf dem Weg kommt Licht * tempoJeLicht dazu
  tempoJeLicht:     40,
  spannungKampf:    0.8,     // Musik-Spannung im Kampf (0..1)

  /* (11) RANG - Summe 100. Je Kriterium linear zwischen "schlecht" und "gut".
     Gemessen (n3-level8-rang.js, Bot springt perfekt): Start-Licht 0 + 4/4 Abschiede + Frieden/gewonnen = 82 = A;
     Start-Licht 40 ohne Abschiede = 51 = C. Zeit des Bots 45-51 s (immer volle 15 Punkte), S unter 100 nicht erreicht. */
  rang:{
    licht:    {schlecht:100, gut:20,  punkte:40},   // Sonne bei Ankunft: weniger ist besser
    kampf:    {frieden:30, gewonnen:30, verloren:8}, // Ergebnis des Kampfes (fest)
    tschuess: {punkte:15},                           // Anteil der Abbieger, dem du Tschuess gesagt hast
    zeit:     {schlecht:180, gut:80, punkte:15},     // Sekunden auf dem Weg: weniger ist besser
  },
};

/* Stellschrauben des grossen Endkampfs (gehoeren zum TUNE-Block; das Verhalten steht unten bei DER GROSSE FIGHT). */
const KAMPF8 = {
  /* (1) DER ANFUEHRER */
  anfuehrerHp:      7,
  anfuehrerReich:  19,
  schwungWindup: 0.95, schwungSchlag: 0.22,
  jabWindup:     0.62, jabSchlag:     0.14,
  rammeWindup:   0.72, rammeSchlag:   0.28,
  wurfWindup:    0.85, wurfSchlag:    0.16,
  pause:         1.0,
  pauseKuerzerProPhase: 0.20,
  windupKuerzerProPhase:0.05,
  konterAnteil8: 0.45,   // Konterfenster im Finale (vorher KAMPF.konterAnteil 0.34)

  /* (2) HANDLANGER - ab Phase 2, sie kreisen dich ein */
  handlangerAb:     2,
  handlangerAnzahl: 2,

  /* (3) FLASCHEN - ab Phase 3, kommen geflogen */
  flascheTempo:   122,
  wurfAb:          58,   // ab dieser Entfernung wirft er statt zu schlagen
  flascheSchaden:   1,

  /* (4) DEINE CREW - wer dich mag, geht dazwischen */
  hilfeIntervall: 4.0,   // Sekunden zwischen zwei Einmischungen (vorher 5.5)
  hilfeBetaeubung: 1.0,

  /* (5) ARENA */
  arenaLinks:   18,
  arenaRechts:  22,
  tiefeHinten: 118,
  tiefeVorne:  152,
  gehTempo:     78,

  /* (6) NIEDERLAGE - kein Spielende, nur ein schwererer Heimweg */
  lichtStrafeBeiNiederlage: 10,
};

const P = {
  ink:'#08060f', weiss:'#f2f0ff', dim:'#8d86a8', dunkel:'#4a4363',
  neon:'#ff3d8b', neon2:'#42d9ff', gold:'#ffd447', rot:'#ff4d4d', gruen:'#48e08a',
  boden:'#20182a', bodenKante:'#4a3a58',
  /* Kulisse des Endkampfs (gedaempft, damit Kaempfer und Balken vorne bleiben) */
  fensterG:'#ffd447', lampe:'#ffe9a0', hausDunkel:'#141224', hausMittel:'#1e1a30',
  stein:'#3a2326', steinFuge:'#2a1a1d', stahl:'#2b2a3c', stahlHell:'#4a4863',
  container:'#2a4a38', baustelle:'#e0873a', beton:'#3a3640', sandBoden:'#4a3a28',
  /* Farben der Endkampf-Kulisse (malStrasse8/malHinterhof8/malBaustelle8 und Helfer). *RGB = 'r,g,b' fuer glut8/kegel8. */
  fensterRGB:'255,212,71',
  fensterAn:'rgba(255,212,71,.5)',
  kanteHell10:'rgba(255,255,255,.1)',
  kran:'#171220',
  reifen:'#0a0912',
  tonneRille:'rgba(0,0,0,.35)',
  lichtLaterneRGB:'255,233,160',
  lichtTuerRGB:'255,200,90',
  kanteHell12:'rgba(255,255,255,.12)',
  kanteHell07:'rgba(255,255,255,.07)',
  kanteHell05:'rgba(255,255,255,.05)',
  fensterKreuz:'rgba(0,0,0,.45)',
  schattenMittel:'rgba(0,0,0,.3)',
  lichtMorgenRGB:'255,160,80',
  felge:'#5a5878',
  autoScheibe:'#3a4766',
  zaun:'#2a2230',
  autoKarosserie:'#25263e',
  zaunSaum:'#1a1420',
  schachtDunkel:'#0c0a14',
  hofDunkelOben:'rgba(8,6,15,.7)',
  hofDunkelUnten:'rgba(8,6,15,.1)',
  pfuetze:'rgba(60,90,120,.25)',
  morgenDunst:'rgba(255,160,80,.08)',
  fensterAus:'rgba(0,0,0,.28)',
  plattenFuge:'rgba(0,0,0,.25)',
  reifenSpur:'rgba(0,0,0,.22)',
  warnlichtRGB:'224,135,58',
  mondRGB:'216,220,238',
  sternHell:'#ffffff99',
  sternDunkel:'#ffffff44',
  scheinwerfer:'#ffd44799',
  sonne:'#f0a860',
  mischerTrommel:'#e0873a99',
  mond:'#d8dcee',
  dampf:'#c8c4e0',
  himmelMorgenUnten:'#b8603e',
  mischerRand:'#a05a28',
  warnstreifenHell:'#8a8478',
  sandhaufen:'#6a5236',
  warnstreifenDunkel:'#6a4322',
  himmelMorgenMitte:'#5a3358',
  tonneDeckel:'#4a4863',
  baustellenKante:'#4a3720',
  gullyRippe:'#3a3050',
  tuerKlinke:'#3a3046',
  bordstein:'#3a2f4e',
  baustellenBodenOben:'#3a2c1c',
  kranHaken:'#3a2a30',
  geruestBrett:'#3a2a22',
  tonneViolett:'#34303e',
  hofBodenKante:'#2e3a32',
  dachKanteHell:'#2e2638',
  tonneGruen:'#2c3a34',
  rohbauStuetze:'#2c2832',
  himmelHofUnten:'#2a2a44',
  fallrohr:'#2a2634',
  ferneStadt:'#2a1c30',
  himmelNachtUnten:'#2a1a40',
  strasseOben:'#241d30',
  containerDeckel:'#1c3a2b',
  hofBodenOben:'#1c241f',
  baustellenBodenUnten:'#1c150e',
  himmelMorgenOben:'#1b1a38',
  containerRand:'#18281f',
  fensterAusHof:'#14121e',
  strasseUnten:'#14101c',
  tuerRahmen:'#14101a',
  himmelHofOben:'#101a30',
  hofBodenUnten:'#101612',
  mondSchatten:'#0f1030',
  himmelNachtOben:'#0b0f2a',
};
