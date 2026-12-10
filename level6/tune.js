/* ============================================================================
   NACHTSCHICHT - LEVEL 6: AFTERHOUR

   Tief in der Nacht. Der Pegel ist hoch (er kommt aus Level 2 und 5 mit),
   und die Schule taucht wieder auf - falsch, verwaschen, ein Flur der sich
   wiederholt, Lehrer die immer denselben Satz sagen.

   Bewusst EIN Flur, keine Etagen, keine Treppen, kein Kampf. Die Distortion
   IST der Inhalt - die Aufgabe darunter bleibt simpel und lesbar: drei
   Erinnerungen finden, dann zu LEA gehen. Jedes interaktive Element bleibt
   ueber eine unverzerrte Overlay-Ebene lesbar (siehe zeichnePrompts/hud),
   egal wie stark die Welt gerade wabert.

   >>> ALLE REGLER STEHEN HIER OBEN. <<<
   ========================================================================== */
const TUNE = {
  /* (1) BEWEGUNG - gleiche Basis wie die anderen Level */
  gehTempo:        96,
  beschleunigung: 850,
  bremsung:      1200,
  luftKontrolle:   0.55,
  gravitation:    920,
  sprungKraft:   -156,     // Schwebesprung: ca. 40 px Hoehe bei traumGrav (v = wurzel(2*g*h))
  kurzsprung:      0.45,
  coyoteMs:        95,
  puffermMs:      130,

  /* (2) KAMERA */
  kameraTraegheit: 6.0,
  blickVoraus:    24,

  /* (3) DER PEGEL - kommt hoch rein, baut hier schneller ab als in Level 2.
     Das ist die Nacht, die langsam vorbei ist. */
  pegelAbbauProSek: 1.3,
  proKlarheit:     14,     // jede gefundene Erinnerung macht sofort ein Stueck nuechterner
  langsamAb:       70,     // ab hier wirst du spuerbar langsamer beim Laufen

  /* (4) VERZERRUNG - der Kern des Levels. Alles hier haengt am Pegel,
     damit die Welt klarer wird, je nuechterner du wirst. */
  basisWelle:      0.6,    // ein bisschen wabert es immer, auch bei Pegel 0
  pegelWelle:      3.4,    // dazu kommt, skaliert mit Pegel/100
  wellenSpeed:     5.5,
  wellenFreq:      0.22,
  farbwaschBasis:  0.04,
  farbwaschPegel:  0.11,
  trailFadeBasis:  0.35,   // wie schnell das Nachbild-Echo verblasst (0-1, hoeher = schneller)
  trailFadePegel:  0.18,   // je hoeher der Pegel, desto laenger haengen Nachbilder in der Luft

  /* (5) SUCHEN UND REDEN */
  reichweite:      20,
  tuerLuegtZiel:  900,     // wohin die luegende Tuer RAUS wirft (vorher 100 = zurueck an den Start)
  suchDauer:        0.6,
  redeTiefe:       0.32,

  /* (6) TIEFE */
  tiefeHinten:    120,
  tiefeVorne:     152,
  tiefeWelt:       46,
  tiefeTempo:     1.0,

  /* (7) ERSCHOEPFUNG - der eigentliche Gegner in diesem Level.
     Gemessen am Weg: 1600 Pixel bei ~90 px/s sind 18 Sekunden reines
     Laufen, dazu die Schleife im Raum 101 und die Wege zurueck. Mit diesen
     Werten reicht eine volle Kondition knapp fuer eine Strecke - wer
     troedelt oder voll ist, braucht die Sofas. */
  konditionAbbau:   1.0,   // pro Sekunde, immer
  konditionPegel:   0.9,   // pro Sekunde zusaetzlich bei Pegel 100
  konditionRennen:  0.5,   // zusaetzlich bei vollem Tempo
  sofaErholung:    24,     // pro Sekunde auf dem Sofa
  aufwachenMit:    45,     // Kondition nach dem Wegknicken
  aufwachenPegelAb: 10,    // Pegel-Abzug beim Aufwachen auf dem Sofa
  schwereAb:       20,     // darunter wird man langsamer und das Bild zieht zu

  /* (8) SCHWEBESPRUNG - im Traum faellt man langsam (Night in the Woods).
     Sprung wie gehabt (Leertaste, am Handy der zweite Knopf SPRUNG).
     Schwerkraft = gravitation * traumGrav. Taste halten = langsames Sinken. */
  traumGrav:       0.33,
  schwebeSink:    18,      // px/s Sinkgeschwindigkeit bei gehaltener Taste

  /* (9) SCHWEBENDE LICHTER - Beruehren = Wachheit */
  lichtWach:       14,     // Wachheit je Licht
  lichtRadius:     12,     // Trefferradius in Pixeln
  lichtKoerper:     6,     // Mitte der Figur liegt so viel ueber den Fuessen

  /* (10) RANG (WERTUNG): Erinnerungen 40, Lichter 25, Wachheit 20, Zeit 15.
     Je Kriterium linear zwischen schlecht und gut. Zeit: gut ist die kleinere. */
  /* (11) KULISSE - traumhafte Waende. Je Raum ein weicher Verlauf, halb durchscheinende
     Erinnerungs-Gegenstaende (art 'e') und Spuren der Afterhour (art 's'), dazu ruhig
     treibender Staub. Alles wird einmal gebacken (verlauf-Cache 'ort6'), nur der Staub
     lebt. Freihalten: y 20-56 (Raumname, Listen); Uhren darunter, y 58-69, Tueren/Sofas/Sprites auf dem Boden.
     Pro Ding: art, x, y (obere linke Ecke), dazu w/h/n je nach Art. */
  kulisse:{
    uhrY:         58,    // Oberkante der Wanduhren: unter Erinnerungsliste (bis y 41) und Raumname (y 50-55)
    ueberblend:   46,    // Breite des weichen Uebergangs zwischen zwei Raeumen (px, je Seite)
    obenDunkel:   .5,    // Deckenschatten (Alpha) ganz oben an der Wand
    glanzAlpha:   .17,   // Lichtfleck mitten in jedem Raum
    glanzRadius:  96,
    erinnerungAlpha: .36,  // Schulgegenstaende, halb durchscheinend
    spurAlpha:    .6,      // Afterhour-Spuren (Matratze, Lichterkette ...)
    staub:{ anzahl:42, tempo:2.4, schweb:5, steig:1.6, alpha:.34, pegelPlus:.6 },
    dinge:[
      // FLUR (Anfang)
      { art:'lichterkette', x:8,    x2:134,  y:62 },
      { art:'flaschen',     x:20,   y:112, n:3 },
      { art:'lautsprecher', x:112,  y:98 },
      // RAUM 101: Tafel mit Kreide
      { art:'kreidetafel',  x:156,  y:64, w:76, h:34, seed:1 },
      { art:'matratze',     x:306,  y:96 },
      // CHEMIE: Periodentafel, Kolben
      { art:'periodentafel',x:358,  y:62 },
      { art:'kolben',       x:446,  y:84 },
      { art:'kolben',       x:466,  y:92, klein:1 },
      { art:'flaschen',     x:496,  y:112, n:2 },
      // RAUM 101 (zweites Mal): dieselbe Tafel, anders vollgekritzelt
      { art:'kreidetafel',  x:534,  y:64, w:62, h:34, seed:1 },
      { art:'lautsprecher', x:664,  y:98 },
      // TURNHALLE: Basketballkorb, Sprossenwand
      { art:'korb',         x:728,  y:62 },
      { art:'sprossenwand', x:806,  y:62, w:44, h:56 },
      { art:'flaschen',     x:862,  y:112, n:2 },
      // BIBLIOTHEK: Buecherregal
      { art:'regal',        x:892,  y:60, w:70, h:58 },
      { art:'lichterkette', x:968,  x2:1044, y:66 },
      // KELLER: Rohre
      { art:'rohre',        x:1084, y:60, w:172, v:84 },
      { art:'matratze',     x:1104, y:96 },
      { art:'lautsprecher', x:1226, y:98 },
      // EINE KUECHE (Afterhour pur)
      { art:'lichterkette', x:1266, x2:1400, y:62 },
      { art:'flaschen',     x:1286, y:112, n:3 },
      // FLUR (Ende)
      { art:'lautsprecher', x:1448, y:98 },
      { art:'lichterkette', x:1478, x2:1594, y:64 },
    ],
  },

  rang:{ erinnerungSchlecht:0, erinnerungGut:3,
         lichtSchlecht:0,      lichtGut:3,
         wachSchlecht:20,      wachGut:80,
         zeitSchlecht:600,     zeitGut:240 },
};

const P = {
  ink:'#08060f', weiss:'#f2f0ff', dim:'#8d86a8', dunkel:'#4a4363',
  neon:'#ff3d8b', neon2:'#42d9ff', gold:'#ffd447', rot:'#ff4d4d', gruen:'#48e08a',
  boden:'#20182a', bodenKante:'#4a3a58',
  /* Kulisse (Traum) */
  staub:'#d8d0f0', glas:'#8fd8c8', holz:'#a8845a', rohr:'#7a7490', orange:'#e8803a',
  kreide:'#ece8f6', tafelGruen:'#1f3a32', matratze:'#8a78b8', flasche:'#6fb89a',
  glanzGruen:'72,224,138', glanzLila:'160,110,255', glanzOrange:'255,150,70', glanzBlau:'66,217,255',
};
