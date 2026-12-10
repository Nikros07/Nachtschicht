/* ============================================================================
   NACHTSCHICHT - LEVEL 7: SPAETI - level7/tune.js
   Alle Regler: der TUNE-Block.
   Teil von level7.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   ========================================================================== */

/* ============================================================================
   NACHTSCHICHT - LEVEL 7: SPAETI

   Ruhepause. Kein Kampf, keine Uhr die dich hetzt. Nach dem Afterhour-Rausch
   braucht die Truppe eine Pause: Wasser und Snacks besorgen, an der Kasse
   bezahlen, kurz mit jedem reden. Der Pegel baut hier spuerbar ab - Kopf
   wird wieder klar, bevor es auf den Heimweg geht.

   >>> ALLE REGLER STEHEN HIER OBEN. <<<
   ========================================================================== */
const TUNE = {
  /* (1) BEWEGUNG - ruhiger Spaziergang, kein Zeitdruck */
  gehTempo:        90,
  beschleunigung: 800,
  bremsung:      1100,
  luftKontrolle:   0.55,
  gravitation:    920,
  sprungKraft:   -220,
  kurzsprung:      0.45,
  coyoteMs:        95,
  puffermMs:      130,

  /* (2) KAMERA */
  kameraTraegheit: 6.5,
  blickVoraus:    22,

  /* (3) DER PEGEL - baut hier deutlich ab. Bewusste Ruhepause zum
     Runterkommen, bevor es Richtung Heimweg geht. */
  pegelAbbau:      1.0,    // pro Sekunde, spuerbar schneller als sonst
  wackelnAb:       55,     // ab hier schwankt das Bild noch
  langsamAb:       70,     // ab hier bist du noch spuerbar langsamer

  /* (4) DIE UHR - reine Erzaehl-Anzeige. Kein Zeitdruck in diesem Level,
     kein Verlieren durch Zeitablauf. */
  startMinute:   3*60+15,
  endMinute:     3*60+45,
  levelSekunden:   75,

  /* (5) REDEN UND EINPACKEN */
  reichweite:      15,     // wie nah du an Leuten und Sachen sein musst

  /* (6) DER AUSGANG - die Ecke Richtung Heimweg */
  ausgangX:       850,

  /* (7) TIEFE */
  tiefeHinten:   120,
  tiefeVorne:    152,
  tiefeWelt:      46,
  tiefeTempo:    1.0,
  redeTiefe:     0.32,

  /* (8) GELD UND PFAND
     Gemessen an den Wegen davor: ohne Ticket, Drinks und Schutzgeld kommt
     man mit 15 Euro an und kauft beides. Wer im Bus bezahlt und im Club
     Runden geschmissen hat, steht mit 0 bis 4 Euro da und muss sammeln. */
  preisWasser:     2,
  preisSnack:      3,
  pfandWert:     0.5,   // pro Flasche
  heinzTempo:     12,   // der alte Pfandsammler - etwas langsamer als du
  heinzStartVerzug: 12, // Sekunden, bevor Heinz loslegt (vorher sofort neben dir)
  heinzGreift:   0.8,   // so lange braucht er zum Aufheben
  snackKondition: 15,   // Essen macht wach

  /* (9) PFANDWURF - Kirmes-Mini an der Kiste. E halten: die Kraft pendelt.
     Loslassen: die Flasche fliegt im Bogen. Trifft die Kraft die Zone, landet sie in der Kiste. */
  wurfPendel:     1.0,          // Hz, so schnell pendelt die Kraftanzeige
  wurfZiel:        60,          // px vom Stand bis zur Mitte der Kiste
  wurfKraftMitte: 0.6,          // bei dieser Kraft landet die Flasche genau in der Mitte
  wurfZone:    [0.42, 0.78],      // Kraft-Bereich, der trifft (gruen auf der Anzeige)
  wurfDauer:      0.8,          // Sekunden Flug
  wurfHoehe:       30,          // Scheitel des Bogens in px
  wurfMax:          5,          // Flaschen je Runde
  wurfPause:        6,          // Abklingzeit nach einer Runde, Sekunden
  wurfGeld:      0.5,           // EUR je Treffer
  wurfLabelY:    26,            // Hoehe der Beschriftung PFANDWURF ueber dem Stand: ueber Kopf der stehenden Figur und der E-Marke
  wurfMinHalt:   0.15,          // kuerzer losgelassen = kein Wurf verbraucht

  /* (10) MUSIK, LISTE, RANG */
  spannung:      0.2,           // Musik-Spannung im Laden
  spannungWurf:  0.6,           // Musik-Spannung beim Pfandwurf
  durchstrichSek: 0.5,          // Listenlinie waechst in so vielen Sekunden
  rang: { liste:{schlecht:1, gut:4}, wurf:{schlecht:0.2, gut:0.6},
          gespr:{schlecht:1, gut:5}, zeit:{schlecht:240, gut:45} },   // S.zeit zaehlt NUR freies Spiel (ohne Gespraeche). Messung n3-level7-rang.js: Bot 19 s => Mensch grob 2-10x; vorher 420/180 war nie spuerbar
  /* (11) DER ORT - der Spaeti, Haeuser, Daemmerung. Alles in Bildpunkten (Bild 320x180, Welt 900 breit).
     Die Wand endet bei tiefeHinten (120); davor liegt die begehbare Flaeche. Warme Fenster stehen oben,
     der Wandfuss (y 104-120) bleibt dunkel, damit Figuren und Einkaufsliste lesbar bleiben.
     Gebacken wird einmal (verlauf-Cache 'ort7'); je Bild kommt nur das Leuchtschild dazu. */
  ort:{
    horizont:     92,                                   // hier endet der Himmel, dahinter die fernen Daecher
    himmelAb:    [0,26,44,60,72,80,86],                 // Startzeile der Himmelsstufen (Farben P.himmel)
    sterne:       { n:36, bis:50, schritt:149 },        // vereinzelte Sterne: Anzahl, unterste Zeile, Streuung
    wolken:      [[40,74,70],[330,70,90],[560,76,60],[770,68,100]],   // duenne Daemmerungsstreifen: x, y, Breite
    glutX:       840,                                   // im Osten (rechts) kommt das erste Licht
    glutStaerke: .30,
    ferne:        { ab:52, spanne:26, breiteMin:18, breiteVar:20, fensterJe:5 },   // Silhouetten ganz hinten
    /* Haeuser links und rechts vom Laden: x, Breite, Dachzeile, Farbe (Index in P.haus) */
    haeuser:     [[0,64,40,0],[64,70,30,1],[134,76,48,2],[210,86,36,0],
                  [524,58,46,1],[582,72,36,2],[654,64,50,0],[718,76,32,1],[794,106,42,2]],
    fensterAbst: [12,14],                               // Raster der Hausfenster: x, y
    fensterGross:[6,8],
    fensterBis:  100,                                   // unterste Fensterzeile (darunter dunkles Erdgeschoss)
    lichtJe:      [3,5],                                // je [x,y]-Hash: 0..2 warm, 3..4 Fernseher-blau, sonst dunkel (von 11)
    /* Der Laden */
    laden:       { x0:296, x1:524, dach:34, markiseY:57, fensterX:306, fensterB:140, fensterY:64, fensterH:42,
                   kuehlX:400, tuerX:456, tuerB:34, tuerY:66,
                   schildX:346, schildB:128, schildY:37, schildH:17,
                   brett:[76,89,102], neonHz:.5, neonStaerke:.10 },   // Leuchtschild pulsiert ueber FX.hz/FX.ruhig
    kisten:      [[458,120],[472,120],[458,113],[472,113],[312,120],[326,120]],   // Getraenkekisten: linke obere Ecke-x, Fuss-y
    muelleimerX:  534,
    rad:         { x:604, n:5, abst:9, bikeX:620 },     // Fahrradstaender: erster Bogen, Anzahl, Abstand, Rad
    laterneX:     690,
    platte:      [30,9],                                // Gehwegplatten: Breite, Hoehe
    bordsteinY:   170,
  },
};

