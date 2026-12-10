/* ============================================================================
   NACHTSCHICHT - LEVEL 4: DIE SCHLANGE

   Die Gruppe steht vor dem Club, die Schlange zieht sich um die Ecke - und
   vorne steht einer, der euch nicht reinlaesst. Der erste echte Boss im
   Spiel: der Tuersteher. Bewusst EIN Schauplatz, EIN Gegner, keine Laufwege -
   das ist ein reiner Konter-Zweikampf. Die Vorlage fuer "im Ausholen kontern"
   ist der Kracher-Kampf aus level2.html; hier wird sie enger und haerter:
   zwei Angriffsmuster, Konterfenster nur im letzten Drittel des Ausholens,
   und ein Fehlgriff kostet spuerbar Zeit statt nur eine Chance zu verpassen.

   >>> ALLE REGLER STEHEN HIER OBEN. <<<

   DATEIEN: level4/tune.js (TUNE, P) -> daten.js (Sprites, Texte, Tabellen) -> logik.js
   (Zustand, Eingabe, Kampf, update) -> zeichnen.js (Kulisse, draw, Schleife). Klassische
   <script src> in level4.html, in dieser Reihenfolge; alle Namen sind global wie zuvor.
   ========================================================================== */
const TUNE = {
  /* (1) DER TUERSTEHER - zwei Angriffsmuster, damit nicht immer dasselbe
     Timing reicht. SCHWUNG ist der lange, deutlich angekuendigte Haken.
     JAB ist kurz und gemein. */
  bossTreffer:        5,     // so oft musst du kontern, dann liegt er
  bossPause:          0.9,   // Erholung zwischen zwei Angriffen
  schwungWindup:      1.25,  // Ausholzeit SCHWUNG
  schwungSchlag:      0.24,  // wie lange der Treffer selbst dauert
  jabWindup:          0.70,  // Ausholzeit JAB - kuerzer als SCHWUNG
  jabSchlag:          0.16,
  fensterAnteil:      0.34,  // Konterfenster = letztes Drittel des Ausholens
  serieMax:           2,     // max. gleiche Angriffe hintereinander

  /* (2) SPIELER */
  leben:              3,
  fehlschlagErholung: 0.35,  // Strafe fuers verfrueht/falsch gedrueckte E
  unverwundbarNachTreffer: 0.5,
  lernAngriffe:       2,     // die ersten Angriffe sind immer SCHWUNG, solange man noch nie gekontert hat
  autoDrehen:         true,  // beim Druecken dreht man sich zum Tuersteher (sonst gehen Konter ins Leere, wenn er hinter einem steht)

  /* (3) DER PEGEL WIRKT SICH AUFS KONTERN AUS - er wird hier nicht getrunken,
     kommt aber aus Level 2/3 mit und macht das Timing wackliger. */
  pegelFensterStrafeMax: 0.25, // bei Pegel 100: Konterfenster bis zu 25% enger
  fensterMinSek:      0.36,    // echte Sekunden: das Fenster darf nie kuerzer sein, egal wie kurz das Ausholen ist (gilt NACH dem Schwierigkeitsfaktor)
  pegelWackelAb:      35,      // ab hier zittert das Bild sichtbar
  pegelWackelMax:     2.2,

  /* (4) TEMPO STEIGT MIT JEDEM TREFFER LEICHT AN */
  musikBeschleunigung: 0.05,

  /* (5) BEWEGUNG - du stehst nicht mehr fest, vor dem Club ist Platz.
     Die Tiefe ist hier kein Schmuck: der Rammstoss laesst sich NUR durch
     Ausweichen loesen, blocken hilft dagegen nicht. */
  gehTempo:        74,
  arenaLinks:      20,
  arenaRechtsRand: 28,   // Abstand zum rechten Bildrand
  tiefeHinten:    124,   // Boden-Y der hintersten Laufebene
  tiefeVorne:     154,

  /* (6) DER RAMMSTOSS - unblockbar, kommt ab Phase 2 */
  rammeWindup:    0.80,
  rammeSchlag:    0.30,
  rammeAb:           2,  // ab dieser Phase
  rammeTempo:      150,  // er setzt nach, wenn er rammt

  /* (7) PHASEN - er wird ungemuetlicher, je naeher er am Boden ist */
  phase2Ab:         0.66,  // Anteil Rest-Leben
  phase3Ab:         0.33,
  phasePauseKuerzer: 0.15, // pro Phase weniger Verschnaufen
  phaseWindupKuerzer:0.08, // pro Phase kuerzere Vorwarnung

  /* (8) COMBO, PERFEKT, PHASEN-ANSAGE (Scott Pilgrim) */
  perfektAnteil:      0.3333, // Konter im letzten Drittel des Konterfensters = PERFEKT
  comboPopupAb:       2,      // ab dieser Combo steht X2 (X3, ...) ueber dem Boss
  comboStingerAb:     3,      // ab dieser Combo der Stinger 'combo'
  zeitlupeFaktor:     0.3,    // Phasenwechsel: Spielzeit auf diesen Anteil ...
  zeitlupeSek:        0.8,    // ... fuer so viele Sekunden
  ansageSek:          1.5,    // Dauer der grossen PHASE-Ansage
  popupBeiAnsage:     false,  // true: PERFEKT!/X-Popups auch waehrend der Ansage (laufen durch den Satz)
  ansageSatz2:        'JETZT REICHTS.',
  ansageSatz3:        'LETZTE CHANCE.',

  /* (9) MUSIK - Song 'tuer'; jeder Treffer, den DU kassierst, macht sie schneller */
  tempoBasis:         120,    // Song-Tempo (bpm)
  tempoJeTreffer:     4,

  /* (10) RANG - Summe 100. Je Kriterium linear zwischen "schlecht" und "gut". */
  rang:{
    /* Gemessen mit docs/gameplay/messung/n3-level4-rang.js (10 Laeufe je Bot, Seed 1-10): Nachsetzen zaehlt als
       Druck, aber nicht als Konter. Profi mit Nachsetzen kam nur auf Quote 0.58 / Combo 2.9 = 72 Punkte (B/A);
       mit gut 0.7 / 4 sind es 81-83 (A). Anfaenger "lahm" (3 von 10 siegen) 71-74 = B, "mittel" 73-76. */
    konter:  {schlecht:0.2, gut:0.7,  punkte:35},  // Konterquote (Konter / Druecke)
    kassiert:{schlecht:3,             punkte:30},  // Treffer kassiert: 0 = voll, schlecht = 0
    combo:   {schlecht:1,   gut:4,    punkte:20},  // beste Combo
    zeit:    {schlecht:150, gut:60,   punkte:15},  // Sekunden: weniger ist besser
  },
  /* (11) DER ORT - Fassade, Schlange, Kordel, Laterne. Alles Zahlen in Bildpunkten (Bild 320x180).
     Die Wand endet am Laufband (tiefeHinten-2); die Wartenden stehen HINTER der Kordel auf der Wandseite,
     damit sie weder Spieler noch Tuersteher (Laufband y 122-160) noch HUD (y 0-36) verdecken. */
  ort:{
    himmelBis:   26,    // Himmel/Skyline oben, darunter beginnt die Fassade
    ziegelB:     16,    // Ziegel: Breite / Hoehe (nur Struktur, haelt die Wand nicht leer)
    ziegelH:      6,
    tuerX:      236,    // Clubtuer: linke Kante, Breite, Hoehe (Unterkante = Wandfuss)
    tuerB:       30,
    tuerH:       40,
    laterneX:   302,    // Strassenlaterne rechts neben der Tuer
    laterneY:    52,    // Hoehe des Lampenkopfs
    schildY:     37,    // Schildplatte unter dem HUD (HUD belegt y 0-36)
    bassHz:       2,    // Bass-Schimmer der Tuer = Songtempo 120 bpm; FX.hz klemmt, FX.ruhig() = still
    bassStaerke: .10,   // Schwankung der Tuerhelligkeit (Alpha-Anteil), bewusst klein
    skyline:    [[0,9,11],[9,7,16],[16,10,8],[26,8,14],[40,12,19],[56,9,10],[71,8,15],[84,12,9],[101,9,17],[118,10,12],
                 [136,9,8],[150,8,14],[170,12,18],[186,9,10],[205,8,15],[220,12,9],[250,9,17],[262,10,12],[278,12,19],[296,9,11],[308,12,15]],
    fenster:    [[24,40],[44,40],[64,40],[262,40],[282,40]],  // beleuchtete Fenster in der Wand: x, y (je 10x12)
    plakate:    [[96,64,'LIVE','#ff3d8b'],[122,70,'DJ','#42d9ff'],[190,56,'HOUSE','#ffd447'],[204,80,'OPEN','#48e08a']],
    graffiti:   [[28,92,'#42d9ff'],[150,88,'#ff3d8b']],         // Zickzack-Tags: x, y, Farbe
    pfostenAb:   14,    // Absperrpfosten: erster x, Abstand
    pfostenAbst: 46,
    kordelHang:   3,    // Durchhang der Kordel
    /* Die Schlange: zwei Reihen, Fuss-y relativ zur Wandkante. Alles Weitere folgt deterministisch aus dem Index. */
    reihen:     [{fuss:-1, x0:6,  abst:13, n:17},   // vordere Reihe
                 {fuss:-8, x0:12, abst:14, n:16}],  // hintere Reihe (gestaffelt)
    typen:      ['normal','klein','gross','normal'],
    handyJeN:     3,    // jede n-te Person schaut aufs Handy
    wechselMin:  2.2,   // Gewicht verlagern: Wechselzeit in Sekunden (je Person +0.25*(h%7)); langsam, kein Flackern
    handyPuls:   .06,   // Schwankung des Handylichts im Gesicht
    handyBasis:  .14,
    kampfDimm:   .38,   // im Kampf: Schlange dunkler und ohne Bewegung - die Augen gehoeren dem Zweikampf
  },
};

const P = {
  ink:'#08060f', weiss:'#f2f0ff', dim:'#8d86a8', dunkel:'#4a4363',
  neon:'#ff3d8b', neon2:'#42d9ff', gold:'#ffd447', rot:'#ff4d4d', gruen:'#48e08a',
  boden:'#20182a', bodenKante:'#4a3a58',
  /* Ort (Level 4) */
  himmel:'#0b0a1a', skyline:'#120e22', skylineFenster:'#3a2f5c', wand:'#1c1630', wandHell:'#221a3a', fuge:'#120e20',
  gesims:'#0f0c1a', tuerRahmen:'#0c0a14', tuerInnen:'#2a1030', tuerLicht:'#ff8fc4', schildPlatte:'#0d0a18',
  fensterLicht:'#3d2a52', laterne:'#ffd9a0', mast:'#2b2540', chrom:'#b8b0d0', kordel:'#c4285e',
  laneFuge:'#251d35', platte:'#171126', plattenFuge:'#2a2140',
};
