/* ============================================================================
   NACHTSCHICHT - LEVEL 1: DIE SCHULE
   Kein Endlos-Runner mehr. Ein gebautes Level mit Etagen, Raeumen und Zielen.
   Der alte Modus liegt unveraendert in runner.html.

   >>> ALLE REGLER STEHEN HIER OBEN. <<<

   DATEIEN: level1/tune.js (TUNE) -> daten.js (Palette, Sprites, Klang-Tabelle, Levelbau,
   Tabellen) -> logik.js (Musik, Zustand, Eingabe, Intro, Hilfen, update, Raeume, Lehrer,
   Spind, Direktor, Cutscene) -> zeichnen.js (Kamera, draw, Kulisse, HUD, Schleife).
   Klassische <script src> in index.html, in dieser Reihenfolge; alle Namen sind global wie zuvor.
   ========================================================================== */
const TUNE = {
  /* (1) BEWEGUNG - mit Beschleunigung statt an/aus */
  gehTempo:       104,   // Hoechstgeschwindigkeit
  beschleunigung: 900,   // wie schnell du auf Tempo kommst
  bremsung:      1250,   // wie schnell du stehst, wenn du loslaesst
  luftKontrolle:   0.55, // wie gut du in der Luft lenkst
  gravitation:    920,
  sprungKraft:   -252,
  kurzsprung:      0.45, // Taste loslassen macht den Sprung kleiner
  coyoteMs:        95,   // Gnadenfrist nach Kantenabgang
  puffermMs:      130,   // zu frueh gedrueckt zaehlt trotzdem

  /* (2) KAMERA */
  kameraTraegheit: 6.5,  // hoeher = folgt schneller
  blickVoraus:    26,    // Kamera schaut in Laufrichtung voraus

  /* (2b) SCHLEICHEN - langsam, dafuer sehen sie dich spaeter */
  schleichTempo:    0.42,  // Anteil vom normalen Gehtempo
  schleichSicht:    0.5,   // Anteil der Sichtweite eines Lehrers

  /* (2c) HINWEISE - Zettel, die die Suche eingrenzen */
  zettelAnzahl:     2,     // erster nennt die Etage, zweiter den Raum

  /* (2e) DEIN HANDY - Licht, Story und Risiko in einem Geraet */
  akkuStart:      100,
  akkuProSek:       3.4,   // wie schnell die Taschenlampe den Akku frisst
  lampeRadius:     58,     // wie weit du im Dunkeln siehst
  lampeSichtBonus:  1.7,   // so viel weiter sehen Lehrer dich mit Licht
  vibrationVerdacht:0.6,   // wie viel Verdacht eine Vibration ausloest
  vibrationWeite:  74,

  /* (2f) ABLENKEN - was werfen, damit sie woanders hinschauen */
  wurfWeite:       96,
  wurfAbkuehlung:   6,
  laermWeite:     130,     // so weit hoeren Lehrer ein Geraeusch
  suchTempo:       40,     // Tempo, wenn sie einem Geraeusch nachgehen

  /* (2g) DIE DUNKLE ETAGE */
  dunkleEtage:      2,     // im zweiten Stock sind die Roehren kaputt
  dunkelRadius:    34,     // was du dort ohne Licht siehst

  /* (2h) DIE UHR - um halb sechs schliesst der Hausmeister endgueltig ab */
  startMinute:  16*60+40,
  endMinute:    17*60+30,
  levelSekunden:  165,     // Echtzeit bis dahin (war 240 - viel zu grosszuegig)
  zeitstrafe:      10,     // so viele Sekunden kostet dich ein Erwischtwerden

  /* (2d) DER DIREKTOR - langsam, sieht weit, gibt nicht auf */
  chefTempo:       19,
  chefJagdTempo:   54,
  chefSicht:       90,
  chefJagdDauer:    4,
  chefEtagenWechsel:16,    // Sekunden, bis er die Etage wechselt
  chefStartEtage: 2,  // Etage (0 = Erdgeschoss), auf der der Direktor startet - vorher stand er neben dem Ausgang
  chefStartX: 600,

  /* (3) LEHRER */
  lehrerTempo:     26,
  jagdTempo:       62,
  sichtWeite:      82,
  sichtHoehe:      22,
  verdachtProSek:   1.5, // wie schnell der Verdachtsbalken fuellt (NORMAL 667 ms bis zur Jagd)
  verdachtAbbau:    0.9,
  jagdDauer:        3.2, // wie lange er nach Sichtverlust weitersucht
  fangDistanz:       8,

  /* (4) SPIELER */
  leben:            3,

  /* (9) LEHRER-ROUTINEN - regelmaessig zu einem festen Ort. Dort schauen
     sie weg. Das Fenster ist planbar: man sieht, wohin er geht. */
  routinePauseMin: 14,     // Sekunden Patrouille zwischen zwei Routinen
  routinePauseMax: 26,

  /* (10) KELLER - Sicherung raus, Flur dunkel */
  stromAusDauer:   22,
  stromAusSicht:  0.5,     // so weit sehen Lehrer im Dunkeln noch

  /* (11) SPIND MIT CODE */
  codeGeld:        12,     // Euro - zaehlt im Club und am Spaeti
  codeLaerm:      0.7,     // Anteil der Laermweite bei falschem Code
  unverwundbarMs:1400,

  /* (5) SUCHEN UND VERSTECKEN */
  suchDauer:       0.75, // wie lange eine Durchsuchung braucht
  spindAbkuehlung: 10,   // Sekunden, bis du dich wieder verstecken darfst
  spindReichweite: 11,   // wie nah du am Spind stehen musst

  /* (5b) TIEFE - der Flur ist jetzt eine Flaeche, kein Strich.
     tiefeBand ist die Hoehe des Laufbandes in Pixeln, tiefeWelt das
     Mass, mit dem der Sichtkegel rechnet: je groesser, desto mehr
     bringt ein Schritt nach hinten. */
  tiefeBand:       13,
  tiefeWelt:       52,
  tiefeTempo:     1.0,
  kegelOeffnung: 0.5,    // wie weit sich der Blick mit der Entfernung oeffnet
  tuerTiefe:     0.42,   // so weit hinten muss man fuer Tuer und Spind

  /* (5c) DAS HANDY - liegt eingezogen im Lehrerzimmer. Freiwillig, aber
     ohne das bleibt die restliche Nacht stumm. */
  handyRaum:  'LEHRERZIMMER',
  handyMoebel:      1,   // welches Moebel im Raum (0-basiert)

  /* (12) FLUCHT NACH DEM SCHLUESSEL - wie Pizza Time: hast du den Schluessel,
     schliesst der Hausmeister in fluchtSek Sekunden ab. Ablauf = Scheitern. */
  fluchtSek:      35,      // Sekunden vom Schluessel bis zum Abschliessen
  fluchtTempo:   1.25,     // so viel schneller werden die Lehrer waehrend der Flucht
  fluchtWarnSek: 10,       // darunter blinkt der Countdown rot
  musikNahe:    150,       // ab so viel Abstand zum naechsten Lehrer steigt die Spannung der Musik
  /* (13) RANG - je Kriterium linear zwischen schlecht und gut (Sekunden, Alarme, Herzen, Anteil) */
  rang:{ zeitGut:75, zeitSchlecht:160, alarmSchlecht:3, fundeGut:0.75 },

  /* (6) OPTIK */
  flackern:      true,
  staub:         true,
  /* (6b) NACHT-KULISSE - Fenster, Pinnwaende, Fussleisten, Himmel ueber dem Dach, Keller darunter.
     Alles ruhig und statisch (kein Flackern). Gemessen: tools/nachttest.js index, leere Bildzeilen. */
  kulisse:       true,
  fensterRaster: 120,    // Abstand der Wandfelder (Fenster/Pinnwand), versetzt zu den Lampen (60+120k)
  fensterX0:     120,    // erstes Wandfeld
  fensterMond:   0.07,   // Deckkraft des Mondlichtflecks unter den Fenstern
  fensterFern:   0.32,   // Deckkraft der Kulisse auf fremden Etagen
  hudFrei:         24,   // fremde Etagen zeichnen oben bis hier keine Fenster (Herzen, Ziel, Uhr bleiben frei)
  fussleiste:    true,
  dachHoehe:     70,     // Himmelsstreifen ueber dem obersten Flur
  kellerHoehe:   64,     // Fundament unter dem Erdgeschoss
  /* (6c) RAUM-KULISSE - Klassenzimmer, Labor, Bibliothek ... je Raumtyp vorgezeichnet (raumKulisse).
     Gemessen: docs/gameplay/messung/n3-level1-raum.js (leere Bildzeilen je Raum, vorher 66-84 %). */
  raum:{ wandUnten:108,    // hier endet die Rueckwand, davor liegt der Boden (Raum-Spielebene bei y 136)
         reiheFern:116,    // Standlinie der hinteren Tischreihe (klein)
         reiheNah:126,     // Standlinie der vorderen Tischreihe
         mondAlpha:0.11,   // Deckkraft der Mondlichtflecken auf dem Boden
         mondLaenge:44,    // so tief fallen sie in den Raum
         mondSchraeg:0.55, // Pixel Versatz je Zeile (Mond steht links oben)
         kontaktSchatten:0.4 }, // dunkler Streifen unter den durchsuchbaren Moebeln
  vignetteStaerke: 0.58, // Abdunkelung am Bildrand (vorher 0.72 - das untere Drittel war fast schwarz)
};
