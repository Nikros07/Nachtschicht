/* ============================================================================
   NACHTSCHICHT - LEVEL 2: BEI MORITZ - level2/daten.js
   Daten: Farbschluessel, Sprites, Klang-Tabelle, Orte, Dinge, Leute, Plauschzeilen, Kartons, Aufgaben (mit kleinen Aufgaben-Helfern).
   Teil von level2.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Zugriffe auf andere Dateien: TUNE und P (tune.js) und die Engine.
   ========================================================================== */

/* ==========================================================================
   3x5 BITMAP-FONT
   ========================================================================== */


/* ==========================================================================
   BILD-CACHE
   ========================================================================== */


const KEY={ k:'#08060f', s:'#e8b088', h:'#2a1c14', t:'#3ad1a0', p:'#2b2b48', w:'#f2f0ff',
  g:'#ffd447', n:'#ff3d8b', c:'#42d9ff', r:'#ff4d4d', d:'#4a4363', b:'#6b4a2a',
  o:'#a8681f', e:'#20182e', l:'#ffe08a', v:'#c8324a', m:'#7a2d3d', a:'#1a1626',
  j:'#3d2f22', u:'#8c94ad', q:'#2e3350', z:'#5a4632',
  /* Moritz: dunkle Haare, weiss-blaues Trikot */
  H:'#1d150e', T:'#eef2ff', B:'#2f6fd0' };


/* ==========================================================================
   SPRITES
   ========================================================================== */
const KOPF=['..hhh..','.hsssh.','.sssss.','..sss..'];
const geh=b=>[...KOPF,'..ttt..',...b];
const SPR={
  steh: geh(['.tttttt','k.ttt.k','..ttt..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk']),
  geh:[
    geh(['.tttttt','k.ttt.k','..ttt..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk']),
    geh(['tttttt.','k.ttt.k','..ttt..','..ppp..','..ppp..','..pp.p.','..pp..p','.kk..kk']),
    geh(['.tttttt','k.ttt.k','..ttt..','..ppp..','..p.p..','.p...p.','.p...p.','kk...kk']),
    geh(['tttttt.','k.ttt.k','..ttt..','..ppp..','..ppp..','.p.pp..','p..pp..','.kk.kk.']),
  ],
  sprung:[...KOPF,'k.ttt.k','.tttttt','..ttt..','..ttt..','..ppp..','.pp.pp.','.p...p.','kk...kk'],
  fall:  [...KOPF,'..ttt..','ktttttk','..ttt..','..ppp..','..p.p..','.pp.pp.','.p...p.','.k...k.'],
  suchen:[...KOPF,'..ttt..','.ttttts','k.ttt.s','..ttt..','..ppp..','..p.p..','.pp.pp.','.kk..kk'],
  konter:['..hhh....','.hsssh...','.sssss...','..sss....','..ttt....','.ttttssss',
          'k.ttt....','..ttt....','..ppp....','..p.p....','..p.p....','.pp.pp...','.kk..kk..'],

  /* MORITZ - dunkle Haare, groesser, weiss-blaues Fussballtrikot */
  moritz:['..HHH..','.HsssH.','.sssss.','..sss..','..sss..','..TBT..','.TTBTT.',
          'kTTBTTk','.TTBTT.','..TBT..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],
  moritzGeh:['..HHH..','.HsssH.','.sssss.','..sss..','..sss..','..TBT..','TTBTT..',
             'kTTBTTk','.TTBTT.','..TBT..','..ppp..','..ppp..','..pp.p.','..pp..p','.kk..kk'],
  /* MAX FERDI - aus Level 1, Sportler */
  max:['..hhh..','.hsssh.','.sssss.','..sss..','..ccc..','.ccccc.','k.ccc.k','..ccc..',
       '..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],
  /* Der Schlaefer auf dem Sofa */
  schlaefer:['..........','..hhh.....','.hsssh....','.sssss....','.vvvvvvvv.','.vvvvvvvv.',
             '..pppppp..','..kk..kk..'],
  /* Der Telefonierer auf dem Balkon */
  telefon:['..hhh..','.hsssh.','.sssssg','..sss.g','..mmm..','.mmmmm.','k.mmm..','..mmm..',
           '..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],
  /* Der Kracher am Ende */
  kracher:['..ddd..','.dkkkd.','.dsssd.','..ksk..','..sss..','.vvvvv.','vvvvvvv','k.vvv.k',
           '..vvv..','..mmm..','..m.m..','.mm.mm.','.kk..kk'],
  kracherAus:['..ddd....','.dkkkd...','.dsssd...','..ksk....','..sss....','.vvvvvss.',
              'vvvvvvvss','k.vvv....','..vvv....','..mmm....','..m.m....','.mm.mm...','.kk..kk..'],

  /* Einrichtung */
  sofa:  ['.vvvvvvvvvv.','vvvvvvvvvvvv','vvvvvvvvvvvv','v..........v','v..........v','.dd......dd.'],
  tisch: ['zzzzzzzz','z......z','dd....dd','d......d','d......d','d......d'],
  kuehl: ['uuuuuuu','u.....u','u....gu','uuuuuuu','u.....u','u.....u','u....gu','u.....u','uuuuuuu','ddddddd'],
  spuele:['uuuuuuuu','u......u','u.dddd.u','u.dddd.u','uuuuuuuu','d......d','d......d'],
  bett:  ['..wwwwwwww..','.wwwwwwwwww.','zzzzzzzzzzzz','zzzzzzzzzzzz','z..........z','d..........d'],
  schrank:['zzzzzzzz','z......z','z..g.g.z','z......z','z......z','z..g.g.z','z......z','z......z','zzzzzzzz'],
  regal: ['zzzzzzz','zbbbbbz','zzzzzzz','zbbbbbz','zzzzzzz','zbbbbbz','zzzzzzz','ddddddd'],
  spiegel:['uuuuuuu','uwwwwwu','uwwwwwu','uwwwwwu','uwwwwwu','uuuuuuu'],
  box:   ['dddddd','d.gg.d','dg..gd','dg..gd','d.gg.d','dddddd','dddddd'],
  tuer:  ['zzzzzzzz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjgjz','zjjjjjjz','zjjjjjjz',
          'zjjjjjjz','zjjjjjjz','zjjjjjjz','zzzzzzzz'],
  jacke: ['.ddddd.','dddddddd'.slice(0,7),'dd.d.dd','dd.d.dd','.dd.dd.','.d...d.'],
  ausweis:['ggggggg','g.....g','g.ss..g','g.ss..g','g.....g','ggggggg'],
  flasche:['..gg..','..gg..','.gggg.','.gwgg.','.gggg.','.gggg.','..gg..'],
  dose:  ['.ccc.','.cwc.','.ccc.','.ccc.','.ccc.'],
  /* Musikanlage im Wohnzimmer (Aufgabe MUSIK LAUTER): Lautsprecher links und rechts */
  anlage:['ddddddddd','dkkkkkkkd','dkccckkkd','dkccckkkd','dkkkkkkkd','dkkkkgkkd','ddddddddd'],
};

/* ==========================================================================
   AUDIO
   ========================================================================== */


const SFX={
  schritt:()=>piep(95+Math.random()*20,.03,'triangle',.016),
  sprung: ()=>piep(430,.06,'square',.032),
  landen: ()=>piep(160,.05,'triangle',.028),
  reden:  ()=>piep(520+Math.random()*180,.04,'square',.025),
  fund:   ()=>{ piep(880,.08); setTimeout(()=>piep(1320,.1),80); setTimeout(()=>piep(1760,.15),170); },
  nichts: ()=>piep(220,.09,'sine',.03),
  schluck:()=>{ glissando(300,160,.22,'sine',.05); rauschen(.1,.03); },
  erledigt:()=>{ piep(660,.08); setTimeout(()=>piep(990,.12),85); },
  warn:   ()=>piep(880,.07,'square',.05),
  klatsch:()=>{ rauschen(.09,.13); glissando(220,60,.14,'square',.07); },
  aua:    ()=>{ rauschen(.28,.09); glissando(300,90,.3,'sawtooth',.06); },
  sieg:   ()=>{ [660,880,1100,1320].forEach((f,i)=>setTimeout(()=>piep(f,.14),i*110)); },
};
/* ==========================================================================
   AUFBAU
   ========================================================================== */


const BODEN=142;


/* ==========================================================================
   DIE WOHNUNG
   ========================================================================== */
const LEVEL_B=980;
const ORTE=[
  { von:0,   bis:130, name:'FLUR',        wand:'#2f2840', wand2:'#372e4c', tapete:'streifen', boden:'#2a2030', boden2:'#3a2c3c', belag:'schach' },
  { von:130, bis:400, name:'WOHNZIMMER',  wand:'#3a2a46', wand2:'#44305a', tapete:'streifen', boden:'#2c2030', boden2:'#382838', belag:'parkett' },
  { von:400, bis:600, name:'KUECHE',  nameX:458,  wand:'#2e3c48', wand2:'#374858', tapete:'fliesen',  boden:'#202c34', boden2:'#2a3844', belag:'schach' },
  { von:600, bis:790, name:'MORITZ ZIMMER',wand:'#2b2c4a', wand2:'#363860', tapete:'punkte',  boden:'#1e2238', boden2:'#262c48', belag:'teppich' },
  { von:790, bis:890, name:'BAD',         wand:'#2a4250', wand2:'#34566a', tapete:'fliesen',  boden:'#1c303c', boden2:'#26404e', belag:'fliese' },
  { von:890, bis:980, name:'BALKON',      wand:'#141a2c', wand2:'#141a2c', tapete:'',         boden:'#1a2030', boden2:'#242c44', belag:'deck' },
];
const ortBei=x=>ORTE.find(o=>x>=o.von&&x<o.bis)||ORTE[0];

/* Dinge zum Anfassen. aktion bestimmt, was passiert. */
const DINGE=[
  { x:250, art:'sofa',    label:'SOFA',        moebel:'sofa',   h:6  },
  { x:330, art:'tisch',   label:'TISCH',       moebel:'tisch',  h:6  },
  { x:430, art:'kuehl',   label:'KUEHLSCHRANK',moebel:'kuehl',  h:10 },
  { x:500, art:'getraenk',label:'GETRAENKE',   moebel:'flasche',h:7  },
  { x:545, art:'spuele',  label:'SPUELE',      moebel:'spuele', h:7  },
  { x:640, art:'bett',    label:'BETT',        moebel:'bett',   h:6  },
  { x:700, art:'schrank', label:'SCHRANK',     moebel:'schrank',h:9  },
  { x:750, art:'regal',   label:'REGAL',       moebel:'regal',  h:7  },
  { x:820, art:'spiegel', label:'SPIEGEL',     moebel:'spiegel',h:6, hoch:true },
  { x:180, art:'box',     label:'BOX',         moebel:'box',    h:7  },
  { x:370, art:'anlage',  label:'ANLAGE',      moebel:'anlage', h:7  },
  /* Zimmer-Funde: eigene Zeichnung (zeichneFund), kein Sprite. */
  { x:670, art:'pinnwand',label:'PINNWAND',    moebel:null, eigen:true, markY:62 },
  { x:770, art:'kartons', label:'KARTONS',     moebel:null, eigen:true, markY:BODEN-19 },
];

/* Die Leute. jeder hat eine Bedingung, bevor er mitkommt. */
const LEUTE=[
  { id:'max',    x:150, name:'MAX FERDI', spr:'max',
    zeilen:['ALTER ENDLICH','ICH BIN SCHON SEIT NER STUNDE FERTIG','MACH HIN, BUS GEHT UM ZEHN'],
    fertig:true },
  { id:'moritz', x:606, name:'MORITZ', spr:'moritz', gross:true,
    zeilen:['ICH FIND MEINEN AUSWEIS NICHT','OHNE KOMM ICH DA NIE REIN','SUCH MAL MIT'],
    braucht:'ausweis',
    danach:['DU BIST EIN HELD','LOS GEHTS'] },
  { id:'schlaefer', x:256, name:'FINN', spr:'schlaefer', liegt:true,
    zeilen:['...','ZZZZZ','...'],
    braucht:'dose',
    danach:['WAS','WIE SPAET IST ES','OKAY OKAY ICH KOMM SCHON'] },
  { id:'telefon', x:920, name:'DAVID', spr:'telefon',
    zeilen:['NEIN DU HOERST MIR NICHT ZU','...','SEKUNDE JA'],
    brauchtMut:true,
    danach:['JA GUT. AUFGELEGT.','WAR SOWIESO LANGWEILIG.','LASS GEHEN'] },
];

/* Plauschzeilen (Untertitelleiste, nacht/erzaehl.js). Pflichtinfo steht nie
   hier. Je Zeile hoechstens 44 Zeichen inkl. 'WER: '. */
const PLAUSCH_ZEILEN=[
  {id:'l2a', wer:'MORITZ',    text:'ICH HAB AUFGERAEUMT. FRAG NICHT.', nach:8},
  {id:'l2b', wer:'MAX FERDI', text:'ALTER WO BLEIBT DER REST', nach:30, wenn:{nichtFlag:'gruppeKlein'}},
  {id:'l2c', wer:'FINN',      text:'ZZZZZ... ICH HAB ALLES GEHOERT.', ausloeser:'finnWach'},
  {id:'l2d', wer:'DAVID',     text:'JA GUT. AUFGELEGT.', ausloeser:'davidAb'},
  {id:'l2e', wer:'MORITZ',    text:'DER BUS FAEHRT UM 22:00. KEIN DRUCK.', nach:55},
  /* Anlauf 1 an der Tuer; bei gruppeKlein steht die Langform im Mitnehmen-Echo. */
  {id:'l2t1', wer:'MORITZ',   text:'DU, ICH MUSS DIR WAS...', ausloeser:'tuer', prio:2, wenn:{nichtFlag:'gruppeKlein'}},
  {id:'l2t2', wer:'',         text:'*ES KLINGELT*', ausloeser:'tuer', prio:1},
  {id:'l2f',  wer:'MORITZ',   text:'DIE KARTONS WAREN NUR ZEUG. JA.', ausloeser:'kartonNach'},
];

/* Kartons in Moritz' Zimmer. Einmalig; die Wirkung steckt in 'tu'. */
const KARTONS={
  start:{ wer:'', text:'Zwei Kartons. Nicht beschriftet.',
    wahl:[ { txt:'Was ist da drin?', tu:{flag:'moritzKartonGesehen', mag:['MORITZ',4]}, geh:'zeug' },
           { txt:'Egal. Weiter.', tu:{ruf:-3}, geh:'ende' },
           { txt:'Ich reiss den Karton einfach auf.', probe:{mut:40}, tu:{flag:'moritzKartonGesehen', mag:['MORITZ',7]}, geh:'zeug' },
           { txt:'Du kannst mir sagen, was los ist.', probe:{ruf:45}, tu:{ruf:+4, mag:['MORITZ',+6]}, geh:'zeug' } ], zeit:0 },
  zeug:{ wer:'MORITZ', text:'Zeug. Muss mal aussortiert werden.', geh:'ende' },
  ende:null,
};

/* Was du finden musst. schlaefer/telefon sind nur aktiv, wenn die Wahl am
   Levelanfang (MITNEHMEN) die beiden ueberhaupt mitnimmt - siehe aktiveAufgaben(). */
const AUFGABEN=[
  { id:'jacke',  text:'DEINE JACKE FINDEN' },
  { id:'ausweis',text:'MORITZ AUSWEIS FINDEN' },
  { id:'schlaefer',text:'FINN WECKEN' },
  { id:'telefon',text:'DAVID VOM TELEFON HOLEN' },
];
function aktiveAufgaben(){
  return AUFGABEN.filter(a=>{
    if(a.id==='telefon') return flag('gruppeGross');
    if(a.id==='schlaefer') return !flag('gruppeKlein');
    return true;
  });
}
/* Versteckte Aufgaben: stehen als ??? in der Liste, bis man sie erledigt. Sie
   gehoeren nicht zu "ALLE BEREIT" - nur zur Spannung, zum Rang und zur Liste. */
const VERSTECKT=[
  { id:'musik',   text:'MUSIK LAUTER',   ort:'anlage' },   // E an der Anlage
  { id:'zudecken',text:'FINN ZUDECKEN',  ort:'finn' },     // E bei Finn nach dem Wecken
];
function alleAufgaben(){ return [...aktiveAufgaben(),...VERSTECKT]; }
function erledigtAnteil(){
  const liste=alleAufgaben();
  return liste.filter(a=>S.erledigt[a.id]).length/Math.max(1,liste.length);
}
/* Eine Aufgabe ist erledigt: Haken, Durchstreich-Linie, Erfolgs-Saft. Mehr als
   einmal zaehlt sie nicht. Gibt true zurueck, wenn sie gerade erledigt wurde. */
function erledige(id){
  if(S.erledigt[id]) return false;
  S.erledigt[id]=true; S.striche[id]=0;
  const i=alleAufgaben().findIndex(a=>a.id===id);
  if(SAFT_OK()&&i>=0) SAFT.erfolg(14+Math.round(textW(alleAufgaben()[i].text)/2),22+i*7,'ERLEDIGT');
  return true;
}
/* Saft und Schirmkoordinaten. Die Welt scrollt: x ist Welt-x minus Kamera. */
