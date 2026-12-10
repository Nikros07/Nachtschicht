/* ============================================================================
   NACHTSCHICHT - LEVEL 3: DER NACHTBUS

   Zwei Teile in einem Level: erst ein Sprint zur Haltestelle gegen die Uhr
   (Hindernisse ueberspringen), dann der Bus selbst - ohne Ticket, mit
   Kontrolleuren im Gang. Ausweichen, hinter Sitzen und Gepaeck verstecken,
   bis die Ausstiegstuer erreicht ist.

   >>> ALLE REGLER STEHEN HIER OBEN. <<<
   ========================================================================== */
const TUNE = {
  /* (1) BEWEGUNG */
  gehTempo:       106,
  beschleunigung: 900,
  bremsung:      1250,
  luftKontrolle:   0.55,
  gravitation:    920,
  sprungKraft:   -230,
  kurzsprung:      0.45,
  coyoteMs:        95,
  puffermMs:      130,

  /* (2) KAMERA */
  kameraTraegheit: 6.5,
  blickVoraus:    24,

  /* (3) SPRINT ZUR HALTESTELLE - alte Vorarbeit aus Level 2, hier wiederverwendet */
  sprintSekunden:    34,   // so viel Zeit bleibt, bis der Bus faehrt
  sprintTempo:      118,   // Grundtempo beim Rennen
  sprintRampe:        9,   // das Tempo steigt so pro Sekunde Rennzeit
  hindernisAbstand: 140,   // Abstand zwischen Hindernissen
  hindernisAnzahl:   16,
  hindernisBreite:   12,   // Trefferbreite pro Hindernis
  stolperDauer:      0.4,  // kurzer Tempoverlust nach einem Treffer
  stolperVerlust:    0.55, // Anteil vom Hoechsttempo, der beim Stolpern fehlt

  /* (3b) KULISSE DER STRASSE im Sprint - nur Optik, alles ruhig (nichts blinkt).
     Gemessen: vorher 66 % leere Bildzeilen (tools/nachttest.js level3). */
  kulisse: {
    sterne:       130,    // Anzahl, fest verteilt (Zufallszahl-frei)
    mondX:        0.78,   // Anteil der Bildbreite
    mondY:         26,
    mondR:          9,
    fernBreite:  1400,    // Breite der Silhouetten-Reihe (Parallax 0.25)
    fernFaktor:  0.25,
    nahFaktor:   0.5,
    nahBreite:   1800,    // Breite der Haeuserreihe (Parallax 0.5)
    fensterJede:    3,    // jedes n-te Fenster ist hell (deterministisch)
    laterneAbstand: 210,  // Abstand der Strassenlaternen in Weltpixeln
    laterneHoehe:    44,
    laterneStart:    90,
    haltestelleX:   -150, // Wartehaeuschen: Abstand vom Levelende
    schildX:        -92,  // Haltestellenschild: Abstand vom Levelende
  },

  /* (4) IM BUS - Kontrolleure */
  /* Gemessen: bei 740 Pixeln Laenge war der Bus in sieben Sekunden
     durchlaufen, und der Verdacht kam nie ueber 46 von 100. Ein Level,
     das kuerzer ist als seine eigene Anspannung, kann nicht spannend
     werden. Drei Waggons statt einem - das ist auch der Plan. */
  busLaenge:       1680,
  einstiegX:         24,
  ausstiegX:       1600,
  /* Neu abgestimmt, seit der Bus flach ist: ohne Tiefe gibt es keine
     Fluchtspur mehr an der Rueckwand. Dafuer sieht ein Kontrolleur
     kuerzer, der Verdacht steigt langsamer, und die Verstecke stehen
     dichter - aus Ausweichen wird Timing. */
  sichtWeite:        40,   // wie weit ein Kontrolleur nach vorn sieht
  verdachtProSek:    42,   // Fuellrate im Sichtkegel
  verdachtAbbau:     26,   // Abbau pro Sekunde ausserhalb
  verdachtAbbauVersteckt: 70, // schnellerer Abbau beim Verstecken
  kontrolleurTempo:  24,
  patrouillePause:    0.8,
  versteckReichweite: 26,   // grosszuegig: im Laufen muss man ein Versteck
                            // treffen koennen, ohne stehenzubleiben
  erwischtRueckstoss: 46,  // Ruecksetzung nach einer Kontrolle
  unverwundbarDauer:  1.6,
  leben:               3,

  /* (4b) TIEFE - der Bus ist ein Raum, kein Gang.
     Die Kontrolleure laufen im Gang (gangTiefe) und sehen nach vorn. Wer
     sich in die Sitzreihe druckt (sitzTiefe), kommt an ihnen vorbei -
     vorausgesetzt, der Kegel greift seitlich nicht ueber das ganze Band.
     Dafuer sorgt TIEFE.kegelMax in welt.js. */
  tiefeHinten:   116,    // Boden-Y der Sitzreihe
  tiefeVorne:    148,    // Boden-Y der Gangkante
  tiefeWelt:      46,    // wie tief das Band in Weltmass ist
  tiefeTempo:    1.05,
  kegelOeffnung: 0.42,
  sitzTiefe:     0.26,   // so weit hinten muss man sein, um durchzukommen
  gangTiefe:     0.72,   // dort patrouillieren die Kontrolleure

  /* (4b2) SITZBLOECKE
     Gemessen: wer sich einfach an die Rueckwand druckt, laeuft den ganzen
     Bus in sechs Sekunden durch, Verdacht null. Die Tiefe war damit keine
     Entscheidung, sondern eine Abkuerzung. Deshalb ist die Sitzreihe nicht
     durchgehend: an diesen Stellen stehen Sitze im Weg, und man muss in
     den Gang raus - genau dorthin, wo die Kontrolleure schauen.
     Die Zahl ist die Tiefe, die man dort MINDESTENS haben muss. */
  sitzbloecke: [
    { von: 120, bis: 260, tiefe:0.50 },   // Zone 1
    { von: 350, bis: 470, tiefe:0.52 },   // Zone 2
    { von: 560, bis: 640, tiefe:0.44 },   // Uebergang, ruhiger
    { von: 690, bis: 830, tiefe:0.50 },   // Zone 3
    { von: 900, bis:1040, tiefe:0.52 },   // Zone 4
    { von:1100, bis:1180, tiefe:0.44 },   // Uebergang
    { von:1210, bis:1380, tiefe:0.50 },   // Zone 5
  ],
  kontrolleurPendel: 0.13,   // wie weit sie selbst in der Tiefe wandern
  kontrolleurPendelTempo: 0.45,

  /* (4b3) SIE SETZEN NACH
     Gemessen: der Spieler ist mit 106 Pixeln pro Sekunde viermal so
     schnell wie ein Kontrolleur. Wer einfach durchlaeuft, ist nach einer
     halben Sekunde am Kegel vorbei - der Verdacht kam nie ueber 27 von
     100, egal welche Spur man nimmt. Ein Balken, der sich fuellt und
     sonst nichts, ist keine Bedrohung.
     Also: wer gesehen wird, wird verfolgt. Dann faellt auch der
     Geschwindigkeitsvorteil weg, weil ein Verfolger hinter einem bleibt
     und die naechste Luecke schon besetzt ist. */
  jagdTempo:        64,   // so schnell kommt ein alarmierter hinterher
  jagdDauer:       3.0,   // so lange bleibt er dran, nachdem er dich verlor
  jagdNah:          26,   // ab hier wird es schnell eng
  jagdVerdacht:     14,   // Fuellrate, solange er dran ist. Bewusst so
                          // niedrig, dass eine Verfolgung allein den Balken
                          // NICHT vollmacht - sonst waere jedes Gesehen-
                          // werden automatisch eine Kontrolle, und Weglaufen
                          // haette keinen Sinn.
  jagdVerdachtNah:  50,   // Fuellrate, wenn er direkt neben dir steht. Geradeauslaeufer
                          // ueberlebt NORMAL mit 2 Kontrollen, HART bleibt toedlich.
  vorsichtAb:       40,   // ab diesem Verdacht kommt VORSICHT (vorher fest 70 - danach
                          // blieben 283-733 ms)

  /* (4c) DREI WAGGONS. Die Grenzen sind die Durchgaenge. */
  waggonGrenzen: [540, 1080],

  /* (4d) REDEN, KAUFEN, BREMSEN */
  redeReichweite:  16,
  ticketPreis:      9,   // Euro - das Geld fehlt danach an der Tuer
  ablenkDauer:      8,   // so lange bindet eine Szene die Kontrolleure
  notbremsRuf:    -14,   // was die Notbremse kostet
  notbremsAblenk:  14,   // dafuer laufen alle nach vorn

  /* (4e) DIE KLOPPE IM LETZTEN WAGGON
     Der erste Kampf der Nacht. Klein, weil er die Regeln beibringt:
     zwei Gegner, keine Phasen, kein Zeitdruck. */
  kloppeX:       1508,   // ab hier stehen sie im Weg
  kloppeLeben:      4,   // Treffer, die der Spieler einstecken kann
  kloppeSchaden:    1,
  kloppeReich:     17,
  kloppeTiefe:   0.55,   // Mitte des Gangs - sie stellen sich breit hin
  kloppeGeld:      -6,   // was eine Niederlage kostet

  /* (5) DAS RUCKELN - der Bus faehrt nicht immer ruhig */
  ruckelMin:    4.5,
  ruckelMax:      9,
  ruckelDauer:  0.55,
  ruckelStaerke:  6,
  ruckelVerdachtNachlass: 14, // ein Ruckeln lenkt auch die Kontrolleure ab

  /* (6) DER PEGEL - geerbt aus Level 2, baut sich hier nur langsam weiter ab */
  wackelnAb:    55,
  langsamAb:    70,
  blackoutBei: 100,
  pegelAbbau:    0.5,

  /* (7) KURVEN - alle paar Sekunden kippt der Bus. Vorwarnung mit Pfeil, dann Schub.
     Gegenhalten geht; im Versteck schiebt sie nichts. */
  kurveAlle:        10,    // Sekunden zwischen zwei Kurven (Busszeit)
  kurveVorwarn:      1.0,  // so lange steht KURVE! mit Pfeil im Bild, noch ohne Schub
  kurveSchub:       70,    // Schub in Pixel pro Sekunde in Pfeilrichtung
  kurveDauer:        0.8,  // so lange wirkt der Schub
  kurveTrauma:       0.3,  // Wackeln beim Einsetzen des Schubs

  /* (8) RANG - je Kriterium linear von "schlecht" (0 Punkte) bis "gut" (volle Punkte).
     Summe der pkt = 100. Zeit in Sekunden (Sprint und Bus zusammen). */
  rang:{
    zeit:     {pkt:30, schlecht:120, gut:50},   // ganze Fahrt
    verdacht: {pkt:30, schlecht:100, gut:25},   // hoechster Verdachtswert (0..100)
    erwischt: {pkt:25, schlecht:3,   gut:0},    // Anzahl Kontrollen in der Fahrt
    funde:    {pkt:15, schlecht:0,   gut:1},    // Polaroid gefunden (0 oder 1)
  },
};

const P = {
  ink:'#08060f', weiss:'#f2f0ff', dim:'#8d86a8', dunkel:'#4a4363',
  neon:'#ff3d8b', neon2:'#42d9ff', gold:'#ffd447', rot:'#ff4d4d', gruen:'#48e08a',
  boden:'#20182a', bodenKante:'#4a3a58',
  /* Strassen-Kulisse (Sprint) */
  himmelOben:'#07050f', himmelUnten:'#1d1535', mond:'#d8dcee', fern:'#261c45',
  haus:'#171025', hausDach:'#211833', fenster:'#ffd447', fensterAus:'#2a2240',
  laterne:'#3a3350', haltGelb:'#ffd447', haltDach:'#2b3a66',
};
