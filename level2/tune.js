/* ============================================================================
   NACHTSCHICHT - LEVEL 2: BEI MORITZ

   Bewusst KEIN zweites Schleich-Level. In Level 1 geht es darum, nicht
   gesehen zu werden. Hier geht es darum, eine Meute in Bewegung zu kriegen.

   >>> ALLE REGLER STEHEN HIER OBEN. <<<

   DATEIEN: level2/tune.js (TUNE, P) -> daten.js (Font-Reste, Sprites, Klang, Wohnung, Aufgaben)
   -> logik.js (Musik, Zustand, Eingabe, Intro, update, Kampf, Cutscene) -> zeichnen.js
   (draw, Wohnung als Bild, HUD, Schleife). Klassische <script src> in level2.html, in
   dieser Reihenfolge; alle Namen sind global wie zuvor.
   ========================================================================== */
const TUNE = {
  /* (1) BEWEGUNG */
  gehTempo:       104,
  beschleunigung: 900,
  bremsung:      1250,
  luftKontrolle:   0.55,
  gravitation:    920,
  sprungKraft:   -240,
  kurzsprung:      0.45,
  coyoteMs:        95,
  puffermMs:      130,

  /* (2) KAMERA */
  kameraTraegheit: 6.5,
  blickVoraus:    26,

  /* (3) DER PEGEL - neu in diesem Level, und er bleibt dir erhalten */
  pegelMax:       100,
  proSchluck:      16,
  pegelAbbau:       0.4,   // pro Sekunde, sehr langsam
  mutAb:           35,     // ab hier traust du dich Sachen
  davidMut:         9,     // oder so viel Mut (3x PERFEKT) reicht fuer David
  wackelnAb:       55,     // ab hier faengt das Bild an zu schwanken
  langsamAb:       70,     // ab hier wirst du spuerbar langsamer
  blackoutBei:    100,
  raumNameY:       96,     // Hoehe des Raumnamens an der Wand: unter HUD (Pegel/MUT bis y=23, Aufgabenliste bis y=57)

  /* (4) DIE UHR - um 22:00 faehrt der Bus */
  startMinute:   21*60+10,
  endMinute:     22*60,
  levelSekunden: 190,

  /* (4b) TIEFE - die Wohnung ist ein Raum, kein Gang */
  tiefeHinten:   128,
  tiefeVorne:    150,
  tiefeTempo:    1.0,
  tiefeWelt:      52,

  /* (5) REDEN UND SUCHEN */
  reichweite:      15,     // wie nah du an Leuten und Sachen sein musst
  suchDauer:        0.6,

  /* (6) DER KRACHER AM ENDE */
  gegnerTreffer:    3,     // so oft musst du kontern
  gegnerWindup:     0.75,  // Vorwarnzeit - grosszuegig, ist der erste Kampf
  /* Anteil des Ausholens, in dem ein Konter zaehlt.
     0.45 von 0.75 s = 338 ms; Neulinge drueckten frueh und gewannen 1 %. */
  konterFenster:    0.45,
  lernWindupFaktor: 1.5,  // das allererste Ausholen ist langsamer (bis zum ersten gelungenen Konter)
  gegnerSchlag:     0.2,
  gegnerPause:      1.1,
  leben:            3,

  /* (7) NEU IN DIESEM LEVEL: Durchstreichen, Einschenken, Rang */
  durchstrichSek:   0.4,   // so lang waechst die Linie durch eine erledigte Aufgabe
  schenkTempo:      0.75,  // Fuellstand des Glases je Sekunde (voll = 1)
  schenkZone:       [0.68,0.88], // loslassen hier = PERFEKT; drueber = VERSCHUETTET
  schenkPerfektAnteil: 0.5, // PERFEKT gibt diesen Anteil von proSchluck als Pegel
  schenkMut:        3,     // PERFEKT gibt +3 Mut (Zaehler S.mut, nur im Endbild)
  /* Rang: je Kriterium linear. gut = volle Punkte, schlecht = keine. */
  rang:{
    zeitGut:110, zeitSchlecht:180,      // Sekunden bis Busabfahrt-Ende; 30 Punkte
    fehlGut:0,   fehlSchlecht:8,        // Fehlgriffe beim Suchen; 30 Punkte
    versteckGut:2, versteckSchlecht:0,  // erledigte versteckte Aufgaben; 15 Punkte
    kassiertGut:0, kassiertSchlecht:3,  // kassierte Treffer im Kampf; 25 Punkte
  },
  /* (8) DIE WOHNUNG ALS ORT - alle Zahlen in Bildpunkten (Bild 320x180, Boden y=142, Wand y 20-142).
     Frei halten: HUD y 0-23, Aufgabenliste x 0-110 y 22-57 (mit Unterlage), Raumname y=raumNameY,
     Figuren und Dinge y ~100-150, Gespraechskasten ab y=136. Das Gross-Mobiliar steht an der Wand HINTER
     den kleinen Moebel-Sprites (DINGE), nie davor und nie auf deren x. */
  ort:{
    streifenAbst: 8, streifenB: 3,          // Streifentapete: Abstand / Breite
    punktAbst:    9,                        // Punktetapete
    fliesenOben: 20, fliesenH: 7, fliesenB: 12,
    sockelH:      4,                        // Sockelleiste ueber dem Boden
    schachB: 14, schachH: 6,                // Schachbrettboden
    sterne:      10,                        // Sterne je Fenster
    stadtLicht:  .32,                       // Anteil beleuchteter Fenster in den Haeusern
    /* Licht - langsam, ueber FX.hz gedeckelt; FX.ruhig() = still */
    kette:{ x0:132, x1:398, y:27, haenge:5, bogenB:66, abst:9, farben:['neon','gold','neon2','gruen'],
            glowR:11, glowA:.20, glowAtem:.12, hz:.35 },
    tvA:  .12, tvAtem:.07, tvHz:.3,         // Fernsehlicht
    partyA: .07, partyAtem: .05, partyHz: .5,  // altes Partylicht, vorher sin(t*6) und zu hell
    flur:{
      leisteX:50, leisteY:62, leisteB:46,
      jacken:[[52,24,'jackeA'],[62,28,'jackeB'],[72,22,'jackeC']], muetzeX:84,
      spiegel:[100,66,16,32],
      tuer:[34,118,8],                       // x, Oberkante des Rahmens, Breite (Sprite SPR.tuer bei x=34)
      schuhe:[[96,0,'schuhA',0],[103,0,'schuhB',1],[110,0,'schuhC',0],[99,3,'schuhD',1],[106,3,'schuhE',0],[114,2,'schuhA',1],[119,0,'schuhD',0],[116,5,'schuhB',0]],
      brettX:14, brettY:84,
    },
    wohn:{
      poster:[[140,42,20,28,'LIVE','posterA','posterB'],[240,52,20,22,'ROCK','posterC','posterB']],
      fenster:[340,44,38,44,7,1,1],          // x, y, b, h, Zufallssamen, Vorhang, Mond
      regal:[166,46,38,56],
      buecher:['posterA','posterC','posterD','gruenPflanze','sofaHell','dim'],
      sofa:[236,110,40],                     // Rueckenlehne x, y, Breite (Sprite sofa steht bei x=250)
      tv:[286,80,32,22], boardY:112,         // Bildschirm x,y,b,h; Oberkante der Anrichte
      teppich:[296,144,70,9],
      tischFlaschen:[[331,6,'flGruen'],[333,4,'flBraun']], glasX:335,
    },
    kueche:{
      schrankX:456, schrankY:30, schrankB:142, schrankH:22, schrankT:18,
      fenster:[514,60,34,32,11,0,0],
      uhr:[476,70],
      kuehl:[426,54,24,28],                  // x, y, b, Hoehe Gefrierfach (Sprite kuehl steht bei x=430)
      platte:[452,110,146], unterT:20,
      pizza:[458,26],                        // x, Breite
      flaschen:[[490,9,'flGruen'],[495,7,'flBraun'],[499,10,'flGruen'],[570,8,'flBraun'],[575,6,'dosenBlau'],[580,9,'flGruen']],
      kiste:[582,14,10],                     // x, Breite, Hoehe (am Boden)
    },
    moritz:{
      poster:[[608,42,22,28,'DERBY','posterC','posterB'],[768,52,20,26,'BASS','posterA','posterB']],
      schalX:636, schalB:54, schalY:36,
      bett:[628,100,28],
      schrank:[694,62,26],
      regal:[742,66,22],
      buecher:['posterD','posterC','posterA','dim','blauTrikot','gruenPflanze'],
      fenster:[724,58,12,30,13,0,1],
      teppich:[640,144,110,9],
    },
    bad:{
      dusche:[852,40,32,86], spiegel:[810,58,22,32], becken:[808,110,28],
      handtuchX:842, handtuchY:70, papierX:794, papierY:104, matteX:812, matteB:20,
    },
    balkon:{ seed:5, sterne:16, mondX:62, mondY:30, licht:.28,
             skyline:[[10,40,'nachtStadt2'],[0,26,'nachtStadt']],
             kastenX:8, kastenB:30, lichtY:115, lichtAbst:9 },
  },
};

const P = {
  ink:'#08060f', weiss:'#f2f0ff', dim:'#8d86a8', dunkel:'#4a4363',
  neon:'#ff3d8b', neon2:'#42d9ff', gold:'#ffd447', rot:'#ff4d4d', gruen:'#48e08a',
  boden:'#20182a', bodenKante:'#4a3a58',
  /* Wohnung (Level 2) */
  leiste:'#1a1424', leisteHell:'#3a2f48', sockel:'#16111f', trenn:'#0d0a14',
  holz:'#7a5532', holzDunkel:'#3a2818', chrom:'#b8b0d0', rahmenGold:'#8a6a2a',
  spiegelGlas:'#3a4a68', spiegelBlitz:'#5a6e92', tuerWand:'#2e2024', matte:'#5a2d3d', matteBad:'#2d5a6a',
  schuhA:'#d84a6a', schuhB:'#e8e4f4', schuhC:'#4a8ad8', schuhD:'#ffd447', schuhE:'#6a5a90',
  jackeA:'#7a2d3d', jackeB:'#2f6fd0', jackeC:'#3a6a48',
  nachtHimmel:'#0b1024', nachtHimmel2:'#121a38', nachtDunst:'#22284a', nachtStadt:'#1a2040', nachtStadt2:'#151b36',
  fensterGelb:'#ffd98a', mond:'#f2f0d0', fensterRahmen:'#0d0a14', stange:'#8a8498', vorhang:'#7a2a4a', vorhangDunkel:'#5a1e38',
  posterRand:'#0d0a14', posterA:'#ff3d8b', posterB:'#2a2060', posterC:'#42d9ff', posterD:'#ffd447',
  draht:'#1a1426', gruenDunkel:'#1e5a38', gruenPflanze:'#3ac078',
  sofaRueck:'#8a2a42', sofaHell:'#b04060', sofaArm:'#6a1e34',
  tvRahmen:'#0c0a12', tvRasen:'#2a8a4a', tvRasen2:'#2f9a52', tvLinie:'#d8f2e0',
  teppich:'#4a2a58', teppichRand:'#6a3a78', glas:'#9ac8e8', flGruen:'#2f8a4a', flBraun:'#8a5a1e', dosenBlau:'#42d9ff',
  kSchrank:'#34424e', kUnter:'#2c3842', kPlatte:'#7a6a58', kPlatteHell:'#a09078', kuehl:'#9aa4b8', kuehlHell:'#c8d0e0',
  karton:'#c89858', karton2:'#b88848', kartonHell:'#e0b878', kiste:'#a85a3a',
  blauTrikot:'#2f6fd0', kissenBlau:'#2f4a8a', teppichBlau:'#1e2a5a',
  duschA:'#3a8aa8', duschB:'#a8e0f0', hellgrau:'#c8cce0', gelaender:'#2a3450',
  listeGrund:'#08060f',
};
