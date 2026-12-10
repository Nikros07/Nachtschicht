/* ============================================================================
   NACHTSCHICHT - LEVEL 5: CLUB

   Drinnen jetzt. Zwei Dinge tragen dieses Level: das Stroboskop, das die
   Sicht regelmaessig fast auf null bringt (aber bewusst kein hartes
   Weiss-Blitzen - siehe TUNE (6)), und das Ansprechen-Minispiel: ein
   Marker faehrt ueber eine Leiste, E im gruenen Fenster treffen, ein paar
   Runden davon gewinnen. Erfolg gibt kurz Confidence (schneller, groesserer
   Radius, das naechste Fenster leichter). Misserfolg macht kurz geknickt
   (langsamer, kleinerer Radius), bis man sich faengt.

   Kein Sprung in diesem Level - die Tanzflaeche ist eben, das spart eine
   ganze Klasse Bugs (Coyote-Zeit, Sprungpuffer) die hier niemand braucht.
   >>> ALLE REGLER STEHEN HIER OBEN. <<<

   DATEIEN: level5/tune.js (TUNE, P) -> daten.js (Font, Sprites, Audio, Club-Aufbau, Gespraeche)
   -> logik.js (Speicherstand, Zustand, Eingabe, Intro, Gespraeche, Marvin, Kloppe, Tanz, update,
   Cutscene) -> zeichnen.js (Kulisse, draw, HUD, Schleife). Klassische <script src> in
   level5.html, in dieser Reihenfolge; alle Namen sind global wie zuvor.
   ========================================================================== */
const TUNE = {
  /* (1) BEWEGUNG - flache Tanzflaeche, kein Sprung noetig */
  gehTempo:       100,
  beschleunigung: 850,
  bremsung:      1200,

  /* (2) KAMERA */
  kameraTraegheit: 6.5,
  blickVoraus:    24,

  /* (3) DER PEGEL - laeuft aus Level 2 weiter und bleibt erhalten */
  pegelMax:       100,
  proSchluck:      14,   // normaler Schluck an der Theke, ohne Minispiel
  exProSchluck:    22,   // Auf-Ex getroffen: ordentlich Pegel auf einmal
  exMissSchluck:    6,   // Auf-Ex verpatzt: nur ein kleiner Schluck
  pegelAbbau:       0.5,
  mutAb:           35,   // etwas Pegel macht das Ansprechen leichter
  wackelnAb:       55,
  langsamAb:       70,
  blackoutBei:    100,
  raumNameFarbe:'#ffffff2a',   // Raumname an der Wand (Alpha etwas hoeher als vorher: er liegt jetzt ueber Dekor)
  raumNameY:       58,   // Hoehe des Raumnamens an der Wand: unter der Deckenreihe (Lautsprecher y 21-51) und dem HUD (Status-Zeilen bis y=45)
  neustartPegelMax: 60,  // Neustart nie mit mehr Pegel - sonst endet jeder Neustart sofort im Blackout

  /* (4) DIE UHR */
  startMinute:   22*60+50,
  endMinute:     25*60,     // um eins geht das Licht an
  levelSekunden: 600,       // Gespraeche halten die Uhr an - das ist reine Laufzeit

  /* (5) REICHWEITE */
  reichweite:      15,

  /* (6) STROBOSKOP - bewusst KEIN echtes Blitzen im Bildwiederholtakt.
     Ein Zyklus dauert mehrere Sekunden: lange Verdunklung, kurzes
     helles Nachglimmen. Kein reines Weiss auf vollem Bildschirm. */
  strobeZyklus:      5.0,
  strobeDauer:       1.1,   // wie lange pro Zyklus verdunkelt wird
  strobeMaxDunkel:   0.80,  // Deckkraft der Verdunklung, nie ganz 1
  strobeFlackerDauer:0.18,  // kurzes helles Nachglimmen danach
  strobeFlackerMax:  0.16,  // gedaempft, kein harter weisser Blitz
  strobeGefahrAb:    0.65,  // ab dieser Dunkelheit droht Anrempeln

  /* (7) ANREMPELN - Kollision mit Tanzenden, wenn man nichts sieht */
  stolpernDauer:     0.5,
  rempelRadius:      5,  // so nah muss man an Tanzenden sein, um anzurempeln (vorher fest 8)

  /* (8) ANSPRECHEN-MINISPIEL - Marker faehrt ueber eine Leiste hin und her */
  ansprechRunden:    3,    // so viele Treffer braucht ein Erfolg
  ansprechFenster:   30,   // Breite des guten Fensters
  ansprechBonus:      9,   // groesseres Fenster mit MORITZ in der Crew
  ansprechMutBonus:   5,   // etwas Pegel macht mutiger
  ansprechTempo:    140,   // Tempo des Markers
  ansprechFehlerMax:  3,   // so viele Fehlversuche sind erlaubt
  minigameBreite:    90,   // Breite der Leiste

  /* (9) AUF-EX-MINISPIEL - gleiche Mechanik, an der Theke, nur ein Versuch */
  exBreite:         26,
  exTempo:         150,

  /* (10) CONFIDENCE / GEKNICKT */
  confidenceDauer:      9,
  confidenceTempo:      1.35,
  confidenceReichweite: 1.6,
  confidenceFensterBonus: 6,  // der Listenpunkt nannte "mehr Schaden" - hier: das naechste
                               // Ansprechen faellt fuer die Dauer leichter
  geknicktDauer:        7,
  geknicktTempo:        0.6,
  geknicktReichweite:   0.6,

  /* (11) TIEFE - der Club ist ein Raum. Die Bar steht an der Rueckwand. */
  tiefeHinten:   122,
  tiefeVorne:    154,
  tiefeWelt:      48,
  tiefeTempo:    1.0,
  redeTiefe:     0.30,  // so genau muss man vor jemandem stehen
  barTiefe:      0.35,  // an die Bar kommt nur, wer hinten steht

  /* (12) MARVIN - der Rivale. Er geht dieselben Leute an. Steht er lang
     genug bei jemandem, mit dem du noch nicht geredet hast, ist sie weg. */
  marvinKommtNach:  45,   // Sekunden bis er auftaucht
  marvinTempo:      16,
  marvinNimmt:     15,   // so lange muss er ungestoert bei ihr stehen
  marvinPause:     5.0,
  marvinStellt:     22,   // so nah, dann stellt er dich

  /* (13) KLOS - kaltes Wasser drueckt den Pegel */
  wasserPegel:     -18,
  wasserPause:      25,

  /* (14) DIE KLEINE SCHLAEGEREI */
  kloppeLeben:       7,
  kloppeReich:      17,
  marvinHp:          4,
  flitzerVerzug:    2,  // Sekunden, bis der Flitzer von hinten dazukommt

  /* (15) ABFUHR - spricht sich rum */
  abfuhrRuf:        -6,

  /* (16) CLUB-AMBIENTE - ohne das ist der Club nach Marvins letzter Frau
     193 s lang still (siehe PLAYTEST.md). Durchsagen/DJ-Saetze fuellen die
     Lücke, unabhaengig davon, was der Spieler tut. */
  ambientAb:        20,   // erstes Ereignis nach so vielen Sekunden
  ambientAlle:      25,   // danach alle ~25 s eins
  CLUB_EREIGNISSE: [
    'DER DJ WECHSELT DEN TRACK',
    'DIE BASSBOXEN WERDEN LAUTER',
    'LICHT GEHT KURZ AUS UND WIEDER AN',
    'EIN GLAS GEHT ZU BRUCH',
    'DURCHSAGE: GARDEROBE SCHLIESST BALD',
    'DIE MENGE AUF DER FLAECHE JOHLT',
    'NEBELMASCHINE LAEUFT AN',
    'JEMAND RUFT NACH EINEM SHOT',
    'SEMIH: KENN ICH. DEN AUCH. SEINEN BRUDER.',
  ],

  /* (17) TANZEN IM TAKT - Rhythm Heaven. Auf der Tanzflaeche loest E (oder der
     Hauptknopf) TANZEN aus, wenn kein anderes Ziel in Reichweite ist. Gewertet
     wird der Abstand zum naechsten Viertel (MUSIK.schlag()). */
  tanzFenster:      0.10,  // Sekunden bis zum Schlag, die noch als Treffer zaehlen
  tanzBpm:          126,   // eigene Uhr, wenn kein Ton laeuft (MUSIK.schlag() ist dann null)
  tanzPose:         0.18,  // so lange bleibt die Tanzpose nach einem Treffer
  tanzRufAlle:      8,     // so viele Treffer in Folge: Ruf-Bonus und ON FIRE
  tanzRuf:          3,     // Ruf-Bonus dafuer
  tanzHitBasis:     0.2,   // Wucht des Hitstops: Basis plus je Treffer in Folge
  tanzHitJe:        0.08,

  /* (18) EREIGNISSE WIRKEN - WarioWare. Die Club-Ereignisse oben bekommen Wirkung.
     Ein- und Ausblenden in Sekunden, damit nichts flackert. */
  ereignisEin:      0.4,
  ereignisAus:      0.6,
  ereignisArt: {
    'LICHT GEHT KURZ AUS UND WIEDER AN': 'licht',
    'NEBELMASCHINE LAEUFT AN':           'nebel',
    'DER DJ WECHSELT DEN TRACK':         'dj',
    'JEMAND RUFT NACH EINEM SHOT':       'shot',
  },
  lichtAusDauer:    4,      // Sekunden stark abgedunkelt
  lichtAusDunkel:   0.85,   // Deckkraft der Verdunklung, nie ganz 1
  nebelDauer:       6,      // Sekunden halbe Sicht
  nebelRadius:      62,     // Sichtkreis um den Spieler in Pixeln (halbe Sichtweite)
  djDauer:          16,     // Sekunden anderer Groove (Abschnitt dj)
  shotDauer:        10,     // Sekunden Theke gratis
  shotPause:        0.6,    // zwischen zwei Gratis-Schluecken
  shotSchluck:      18,     // Pegel je Gratis-Schluck

  /* (19) RANG - Summe 100. Je Kriterium linear zwischen schlecht und sehr gut. */
  /* (19) DER ORT - Club-Kulisse. Alles in Bildpunkten (Bild 320x180, Wandfuss = tiefeHinten).
     Bewegtes im Takt / mit Helligkeit nur ueber FX (hoechstens 3 Hz, ruhig = Standbild). */
  ort:{
    paneelB:       18,   // Wandpaneele: Fugenabstand
    tuer:          [10,70,24],            // Eingangsportal: x, Oberkante y, Breite (Raumname liegt darueber, y 58-62)
    garderobe:     [44,50,9],             // Kleiderstange: x, Breite, Anzahl Jacken
    jacken:        ['#6a2a3a','#2a3a6a','#3a3a44','#5a4a2a','#2a5a4a'],
    polaroids:     [[104,70,'#c26a8a'],[116,74,'#6a9ac2'],[128,68,'#c2b26a'],[140,73,'#6ac29a']],
    seilPfosten:   [150,164],             // Samtseil am Eingang
    neonEingang:   [30,47,100],           // Leuchtlinie: x ab Bereichsbeginn, y, Breite (unter dem HUD)
    kachel:        [14,8],                // Tanzflaechen-Kachel: Breite, Hoehe
    fliesen:       ['#22102a','#0c1628','#2a0e22','#082226'],   // gedaempfte Neonfarben (Luma < 0.1), damit Figuren davor lesen
    glimmFarben:   ['#ff3d8b','#42d9ff','#ffd447','#48e08a'],
    glimmJeN:       4,    // jede n-te Kachel glimmt
    glimmHz:       .7,    // langsames Glimmen (FX.hz klemmt auf 3, Flackerschutz 2)
    glimmMin:      .03,   // Alpha-Spanne der glimmenden Kacheln
    glimmMax:      .09,
    waschlicht:    [[176,90,'255,61,139'],[270,76,'120,80,255'],[340,100,'66,217,255'],[445,90,'255,210,80'],[536,84,'255,61,139']],
    waschH:         34,   // Hoehe des Wand-Waschlichts am Sockel (hinterleuchtet die Menge)
    waschA:        .30,
    traverse:      [24,4],                // Lichttraverse: y, Hoehe
    lampen:        [{x:204,rgb:'255,61,139',farbe:'#c2306e',ph:0},{x:262,rgb:'66,217,255',farbe:'#2a9ec4',ph:1.4},
                    {x:322,rgb:'255,210,80',farbe:'#c9a232',ph:2.6},{x:470,rgb:'66,217,255',farbe:'#2a9ec4',ph:.7},
                    {x:530,rgb:'255,61,139',farbe:'#c2306e',ph:2},{x:590,rgb:'255,210,80',farbe:'#c9a232',ph:3.4}],
    strahlB:        44, strahlH:110,      // Strahl: Breite unten, Hoehe
    strahlA:       .045,  // Strahl-Deckkraft je Stufe (Spitze 5x, Mitte 2x; additiv, nie hell genug fuer die Figuren)
    schwenk:       .30,   // Schiefe (Seitenversatz je Pixel Tiefe) der schwenkenden Strahlen
    schwenkHz:     .3,    // Schwenkfrequenz in Hz
    kugeln:        [290,520],
    kugelKette:     6,
    tuerme:        [176,328,446,586],     // Lautsprechertuerme: linke Kante
    turmB:          22, turmH:54,
    ledWand:       [352,40,86,52],        // x, y, Breite, Hoehe
    eqN:            10, eqHz:1.2, eqSegmente:16,
    dj:            {x:395,b:70,podest:6,tisch:9,dju:0,leds:8},
    ledHz:         1.5,   // Pult-LEDs wechseln hoechstens so oft
    menge:         {reihen:[{fuss:-6,x0:8,abst:13},{fuss:-2,x0:14,abst:13}],
                    farben:['#0a0714','#120c20','#0e0a1a'], vorn:['#2e2248','#3a2a54','#2a1e40']},
    dunst:         [{x:270,y:98,b:220,h:44,rgb:'180,140,255',a:.16,drift:14,ph:0},
                    {x:480,y:104,b:240,h:40,rgb:'120,200,255',a:.12,drift:16,ph:2},
                    {x:960,y:92,b:230,h:54,rgb:'200,190,170',a:.24,drift:10,ph:1},
                    {x:700,y:112,b:200,h:30,rgb:'255,190,120',a:.10,drift:8,ph:3}],
    dunstTempo:    .25,   // rad/s: ein Zyklus gut 25 s
    rauch:         {n:6,x0:872,abst:30,y0:118,h:46,b:30,bh:14,tempo:5,a:.18},
    regal:         {x:636,y:66,b:204,h:42,regale:3},
    flaschen:      ['#2f8a4a','#b8662a','#4a7ac2','#a82c4a','#c9a232','#7a4ac2','#2a9ec4'],
    flaschenAbst:   6,
    baerLampen:    [668,742,816], lampH:12,
    theke:         [640,210,11],          // x, Breite, Hoehe
    hocker:        [668,712,770,812],
    rauchFenster:  [884,70,36,26],
    laterne:       [976,48],
    aschen:        [950,1040],
    kloKachel:      8,
    spiegel:       [1100,64,36,26],
    roehre:        [1086,24,70],
    kloTueren:     [1072,1166],
    waschPfeife:   [1119,90],
    rohre:         [30,100],
    kaefig:        [1240,1300],
    notausgang:    [1342,64,18,9],
    /* Raucherecke, Klos, Hinterausgang: Boden und Dekor (vorgezeichnet; nur Glut und Neon ueber FX) */
    decke:         {3:[10,'#c8501e22'],4:[14,'#c8f0f018'],5:[8,'#48e08a18']},   // Deckenband je Bereich: Streifenbreite, Farbe
    pflaster:      [11,5,'#ffffff12'],    // Raucherecke-Boden: Steinbreite, Bandhoehe, Aufhellung jedes zweiten Steins
    stehtische:    [934,1004],            // Raucherecke: x der Stehtische
    plakate:       [[928,40,'#c2306e'],[1016,44,'#2a9ec4'],[1040,40,'#c9a232']],   // x, y, Farbe
    rauchNeon:     [894,34,'RAUCHEN','#ff3d8b'],   // Neonschrift: x, y, Text, Farbe
    rauchNeonA:    [.55,.9],              // Alpha-Spanne des Neons
    rauchNeonHz:   .5,
    raucher:       [[928,'#080c0b'],[1010,'#080c0b']],   // Stehende am Tisch: x, Farbe (je mit Glut)
    glut:          [[933,114],[1015,114]],   // Zigarettenglut: x, y
    glutHz:        .8,
    kloFliese:     [12,'#ffffff0e'],      // Klos: Schachbrett-Boden, Kantenlaenge, Aufhellung
    becken:        [1102,1114,1126],      // Waschbeckenreihe: x
    kloSchilder:   [[1064,'HERREN'],[1161,'DAMEN']],
    kloSchildY:    47,                    // Hoehe der Tuerschilder (ueber dem Raumnamen)
    schlange:      [1146,1156],           // Wartende vor der Damentoilette: x
    graffiti:      [[1074,80,'#ff3d8b'],[1170,88,'#42d9ff']],   // Kritzel auf den Kabinentueren: x, y, Farbe
    beton:         [22,'#ffffff0d'],      // Hinterausgang: Plattenbreite, Aufhellung jeder zweiten Platte
    container:     [1208,40,26],          // Muellcontainer: x, Breite, Hoehe
    kisten:        [[1264,0],[1278,0],[1271,1],[1368,0],[1382,0]],   // Getraenkekisten: x, Lage (0 unten)
    hintertuer:    [1340,22,48],          // angelehnte Tuer: x, Breite, Hoehe (Strassenlicht im Spalt)
  },

  rang: {
    flirtSchlecht:  0.5,    // Flirt-Wert: ja = 1, nummer = 0,85, nett = 0,35 (je Frau, Summe)
    flirtSehrGut:   2.8,
    tanzSchlecht:   1,      // beste Tanz-Combo
    tanzSehrGut:    8,
    rufSchlecht:    20,     // Ruf am Ende
    rufSehrGut:     80,
    zeitSchlecht:   400,    // Spielzeit in Sekunden, weniger ist besser
    zeitSehrGut:    150,
  },
};

const P = {
  ink:'#08060f', weiss:'#f2f0ff', dim:'#8d86a8', dunkel:'#4a4363',
  neon:'#ff3d8b', neon2:'#42d9ff', gold:'#ffd447', rot:'#ff4d4d', gruen:'#48e08a',
  boden:'#20182a', bodenKante:'#4a3a58',
  fuge:'#07050d', stahl:'#2a2a38', stahlLicht:'#5a5a74', box:'#15101f', messing:'#b8923e',
  holz:'#5a3a22', holzLicht:'#8a5c34', glas:'#4a7a88', samt:'#a8203c',
};
