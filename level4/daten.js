/* ============================================================================
   NACHTSCHICHT - LEVEL 4: DIE SCHLANGE - level4/daten.js
   Daten: Farbschluessel, Sprites, Klang-Tabelle, Texte und Tabellen (Plausch, Dennis, Kappe, Intro, Szenen), Koerper-Vorlagen und Aufstellung der Wartenden.
   Teil von level4.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Nur Tabellen und Konstanten - beim Laden greift nur TUNE (tune.js) und IS_TOUCH (Engine) zu.
   ========================================================================== */

const KEY={ k:'#08060f', s:'#e8b088', h:'#2a1c14', w:'#f2f0ff',
  g:'#ffd447', n:'#ff3d8b', c:'#42d9ff', r:'#ff4d4d', d:'#4a4363', p:'#2b2b48',
  o:'#a8681f', e:'#20182e', u:'#8c94ad', z:'#5a4632',
  /* Tuersteher: schwarzer Anzug, Glatze, Sonnenbrille */
  b:'#191420', x:'#0c0a12', y:'#c99a6a',
  /* Wartende: gedaempft, damit die Spielfigur (weisses Hemd) heraussticht.
     A-F Jacken, G-J Haare, S Haut, P Hose, K Schuhe, L Handylicht */
  A:'#3a2f5c', B:'#5c2e4a', C:'#2e4a5c', D:'#4a4a38', E:'#52305c', F:'#2e5c4a',
  G:'#14100c', H:'#4a2c18', I:'#7a5a2e', J:'#6a6a78',
  S:'#a37458', P:'#1e1c34', K:'#0d0a16', L:'#9aeaff' };


/* ==========================================================================
   SPRITES
   ========================================================================== */
const KOPF=['..hhh..','.hsssh.','.sssss.','..sss..'];
const SPR={
  /* Spieler - Grundstellung, Konter-Ausfallschritt, Treffer-Ruecklage */
  steh:[...KOPF,'..ttt..','.ttttt.','k.ttt.k','..ttt..','..ppp..','..p.p..','.pp.pp.','.kk..kk'],
  konter:[...KOPF,'..ttt....','.tttttss.','k.ttt.ss.','..ttt....','..ppp....','..p.p....','.pp.pp...','.kk..kk..'],
  treffer:[...KOPF,'..ttt..','k.ttttt','..ttt.k','..ppp..','..pp...','.pp....','kk.....'],

  /* Tuersteher - breite Schultern, Glatze, Sonnenbrille, schwarzer Anzug */
  bossKopf:['.yyyyy.','yyxxxyy','.yyyyy.','..yyy..'],
  bossSteh:['.bbbbb..','bbwbbbbb','kbbbbb.k','.bbbbb..','..bpb...','..p.p...','.pp.pp..','kk...kk.'],
  /* Schwung holt breit aus (Arm weit zurueck, Silhouette verbreitert sich
     nach links) - Jab bleibt eng am Koerper, die Faust zeigt schon nach
     vorn (rotes 'r' tief in der Reihe). Vorher dieselbe Reihe fuer beide -
     siehe NACHT-TODO.md: "nach dem zweiten Konter ist alles gesehen". */
  bossWind:    ['bb.bbbb..','bwbbbbbb.','kbbbbb..k','.bbbbb...','..bpb....','..p.p....','.pp.pp...','kk...kk..'],
  bossWindJab: ['.bbbbb...','bwbbbb...','kbbbbbr.k','.bbbbb...','..bpb....','..p.p....','.pp.pp...','kk...kk..'],
  bossSchlag:['.bbbbb..bb','bbwbbbbbrr','kbbbbb...k','.bbbbb....','..bpb.....','..p.p.....','.pp.pp....','kk...kk...'],

  /* Kulisse */
  absperrpfosten:['.ggg.','.ggg.','.ggg.','dddddd'],
};

/* ==========================================================================
   AUDIO
   ========================================================================== */


const SFX={
  warn:    ()=>piep(880,.07,'square',.05),
  klatsch: ()=>{ rauschen(.09,.13); glissando(220,60,.14,'square',.07); },
  aua:     ()=>{ rauschen(.28,.09); glissando(300,90,.3,'sawtooth',.06); },
  fehl:    ()=>piep(180,.08,'sine',.035),
  nichts:  ()=>piep(220,.09,'sine',.03),
  sieg:    ()=>{ [660,880,1100,1320].forEach((f,i)=>setTimeout(()=>piep(f,.14),i*110)); },
  reden:   ()=>piep(520+Math.random()*180,.04,'square',.025),
};

/* ==========================================================================
   AUFBAU
   ========================================================================== */


const BODEN=142;

/* Plauschzeilen (nacht/erzaehl.js): nur in der Wartephase vor dem Kampf.
   Moritz sagt hier KEINEN Anlauf (es gibt genau vier: L2, L3, L5, L7). */
const PLAUSCH_ZEILEN=[
  {id:'l4a', wer:'MIA',   text:'IHR SEID DIE BUS-TYPEN.', ausloeser:'warten', nach:3},
  {id:'l4b', wer:'ROCKY', text:'WUFF.', ausloeser:'warten', nach:6},
  {id:'l4c', wer:'JONAS', text:'ICH BLEIB NEBEN DIR.', ausloeser:'warten', nach:7, wenn:{flag:'jonasAngstTeilen'}},
];
/* Dennis steht noch in der Schlange, ist noch nicht in der Crew. */
const DENNIS_SCHLANGE={
  start:{ wer:'DENNIS', text:'Eine Stunde. Der kommt nicht rein, wer so aussieht.',
    wahl:[ { txt:'Wir kommen rein.',        tu:{mut:3, ruf:+3, mag:['DENNIS',4]}, geh:'passt' },
           { txt:'Und wenn du recht hast?', tu:{ruf:-4, mag:['DENNIS',4]},        geh:'passt' },
           { txt:'Wir kennen Leute hier drin.', probe:{ruf:45}, tu:{ruf:+4, mag:['DENNIS',6]}, geh:'passt' },
           { txt:'Wir kennen den Tuersteher, Mann.', probe:{ruf:65}, tu:{ruf:+6, mag:['DENNIS',8]}, geh:'passt' },
           { txt:'Wir gehen nicht. Punkt.', probe:{mut:40}, tu:{mut:+4, mag:['DENNIS',6]}, geh:'passt' } ], zeit:10, standard:0 },
  passt:{ wer:'DENNIS', text:'Passt.', geh:'ende' },
  ende:null,
};
const KAPPE_KARTE=()=>{
  if(flag('busKloppeGewonnen')) return 'DER MIT DER KAPPE HAT EIN BLAUES AUGE.|ER STEHT HINTER DIR.';
  if(flag('busGezahlt'))        return 'DER MIT DER KAPPE NICKT DIR ZU.|ER STEHT HINTER DIR.';
  if(flag('busAngeblafft'))     return 'DER MIT DER KAPPE WEICHT DIR AUS.|ER STEHT HINTER DIR.';
  return 'KAPPE: DU SCHON WIEDER.';
};
const KAPPE_DAUER=2.2, WARTE_MIN=9, WARTE_MAX=16, ONKEL_DAUER=2.4;


/* ==========================================================================
   INTRO
   ========================================================================== */
const INTRO=[
  { d:2.2, txt:'22:40. VOR DEM CLUB.' },
  { d:2.4, txt:'DIE SCHLANGE ZIEHT SICH UM DIE ECKE.' },
  { d:2.4, txt:'VORNE STEHT EINER, DER EUCH NICHT REINLAESST.' },
  { d:2.2, txt:'DER TUERSTEHER.' },
  { d:2.6, txt:(IS_TOUCH?'KONTER-KNOPF':'E')+' IM RICHTIGEN MOMENT IM AUSHOLEN - DAS IST KONTERN.' },
];

/* ==========================================================================
   CUTSCENE + ENDE
   ========================================================================== */
const SZENEN=[
  { d:1.0, txt:'' },
  { d:2.2, txt:'*ER GEHT ZU BODEN*' },
  { d:2.2, txt:'TUERSTEHER: ...OKAY. OKAY.' },
  { d:3.2, txt:'TUERSTEHER: ICH STEH HIER ACHT STUNDEN.|ICH SEH EUCH ALLE KOMMEN. UND GEHEN.' },
  { d:2.4, txt:'TUERSTEHER: ...JONAS? DU BIST IM KINO.', wenn:{flag:'jonasDabei'} },
  { d:2.0, txt:'DU: DARF ICH JETZT' },
  { d:2.2, txt:'*ER TRITT ZUR SEITE*' },
  { d:2.4, txt:'EINER AUS DER SCHLANGE KOMMT MIT' },
  { d:2.4, txt:'DENNIS: RESPEKT. ICH KOMM MIT REIN.' },
  { d:3.2, txt:'DENNIS: NICHT BEEINDRUCKT SEIN.|ICH BOXE, DAMIT ICH NICHT MUSS.' },
  { d:1.2, txt:'' },
  { d:2.6, txt:'DENNIS IST JETZT DABEI' },
  { d:2.6, txt:'ER BOXT UND HAT EUREN RUECKEN IM CLUB' },
  { d:2.2, txt:'ROCKY BELLT EINMAL. MEHR NICHT.' },
  { d:2.2, txt:'LEVEL 4 GESCHAFFT' },
];

/* ==========================================================================
   DER ORT: Fassade, Kordel, Schlange (alles aus TUNE.ort; statische Teile einmal gebacken)
   ========================================================================== */
const WAND_FUSS=TUNE.tiefeHinten-2;
/* Koerper-Vorlagen der Wartenden: J Jacke, P Hose, S Haut, K Schuhe, L Handy. Zwei Standbilder je Person (Gewicht links/rechts). */
const WARTE_KOERPER={
  normal:{ a:['..JJJ..','.JJJJJ.','S.JJJ.S','..JJJ..','..PPP..','..P.P..','.PP.PP.','.KK.KK.'],
           b:['..JJJ..','.JJJJJ.','S.JJJ.S','..JJJ..','..PPP..','..PP...','.PP.P..','.KK.K..'] },
  klein: { a:['..JJJ..','.JJJJJ.','S.JJJ.S','..PPP..','..P.P..','.PP.PP.','.KK.KK.'],
           b:['..JJJ..','.JJJJJ.','S.JJJ.S','..PPP..','..PP...','.PP.P..','.KK.K..'] },
  gross: { a:['..JJJ..','.JJJJJ.','S.JJJ.S','.JJJJJ.','..JJJ..','..PPP..','..P.P..','.PP.PP.','.KK.KK.'],
           b:['..JJJ..','.JJJJJ.','S.JJJ.S','.JJJJJ.','..JJJ..','..PPP..','..PP...','.PP.P..','.KK.K..'] },
};
/* Die Schlange aus TUNE.ort.reihen - Zufall nur beim Aufbau, nie je Bild (Hash aus dem Index). */
const WARTENDE=(function(){
  const O=TUNE.ort, liste=[];
  O.reihen.forEach((rh,ri)=>{
    for(let i=0;i<rh.n;i++){
      const h=(i*37+ri*11+5)%97;
      liste.push({ x:rh.x0+i*rh.abst, fuss:WAND_FUSS+rh.fuss, reihe:ri,
        typ:O.typen[h%O.typen.length], jk:'ABCDEF'[(h>>1)%6], hr:'GHIJ'[h%4],
        handy:(h%O.handyJeN)===0, spiegel:(i%5===2||i%5===3),
        ph:(h%17)/17*6.28, per:O.wechselMin+(h%7)*.25 });
    }
  });
  return liste.sort((a,b)=>b.reihe-a.reihe||a.x-b.x);   // hintere Reihe zuerst
})();
