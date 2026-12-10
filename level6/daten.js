/* ============================================================================
   NACHTSCHICHT - LEVEL 6: AFTERHOUR - level6/daten.js
   Daten: Font, Sprites, Klang, Musik, Flur (Orte, Dinge, Erinnerungen, Aufgaben, Echos), Gespraeche im Traum.
   Teil von level6.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   ========================================================================== */

/* ==========================================================================
   3x5 BITMAP-FONT
   ========================================================================== */


/* ==========================================================================
   BILD-CACHE
   ========================================================================== */


/* ==========================================================================
   SPRITES
   ========================================================================== */
const KEY={ k:'#08060f', s:'#e8b088', h:'#2a1c14', t:'#3ad1a0', p:'#2b2b48',
  d:'#4a3a58', z:'#5a4632', b:'#6b4a2a', g:'#ffd447', j:'#3d2f22', w:'#f2f0ff',
  /* LEA - die einzige Figur hier, die in echten Farben bleibt */
  R:'#ff3d8b', C:'#42d9ff' };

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

  /* LEA - trifft man im Club, bleibt die ganze Nacht klar */
  lea:['..RRR..','.RsssR.','.sssss.','..sss..','..sss..','..CsC..','.CCCCC.',
       'k.CCC.k','.CCCCC.','..CsC..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],

  spind: ['zzzzzzzz','z......z','z..g.g.z','z......z','z......z','z..g.g.z','z......z','z......z','zzzzzzzz'],
  tisch: ['zzzzzzzz','z......z','dd....dd','d......d','d......d','d......d'],
  regal: ['zzzzzzz','zbbbbbz','zzzzzzz','zbbbbbz','zzzzzzz','zbbbbbz','zzzzzzz','ddddddd'],
  tafel: ['zzzzzzzzzz','zjjjjjjjjz','zj.w..w.jz','zjjjjjjjjz','zzzzzzzzzz'],
  sofa:  ['.bbbbbbbbbb.','bddddddddddb','bddddddddddb','bbbbbbbbbbbb','b..........b'],
  wand:  ['zz','zz','zz','zz','zz','zz','zz','zz','zz','zz','zz','zz','zz','zz'],
  tuer:  ['zzzzzzzz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjgjz',
          'zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zzzzzzzz'],
};

/* ==========================================================================
   AUDIO
   ========================================================================== */


const SFX={
  schritt: ()=>piep(90+Math.random()*18,.03,'triangle',.014),
  sprung:  ()=>piep(430,.06,'square',.03),
  landen:  ()=>piep(150,.05,'triangle',.026),
  reden:   ()=>piep(480+Math.random()*160,.04,'sine',.024),
  fund:    ()=>{ piep(760,.09,'sine'); setTimeout(()=>piep(1140,.11,'sine'),90); setTimeout(()=>piep(1520,.16,'sine'),190); },
  nichts:  ()=>piep(200,.09,'sine',.028),
  erledigt:()=>{ piep(600,.08,'sine'); setTimeout(()=>piep(900,.12,'sine'),90); },
  sieg:    ()=>{ [520,660,880,1100].forEach((f,i)=>setTimeout(()=>piep(f,.16,'sine'),i*130)); },
};
/* Musik: der Traum-Song (nacht/songs.js). Die Muedigkeit ist die Spannung:
   je weniger Wachheit, desto mehr Ebenen. Auf dem Sofa der zweite Abschnitt. */
function musik(){
  if(typeof MUSIK==='undefined') return;
  MUSIK.spiele('traum');
  MUSIK.spannung(Math.max(0,Math.min(1,1-S.kondition/100)));
  const ab=(S.ruht||S.modus==='schwarz')?'B':'A';
  if(S.musikAb!==ab){ S.musikAb=ab; MUSIK.abschnitt(ab); }
  const handy=!!(window.HANDY&&HANDY.offen);
  const karte=typeof kapitelAktiv==='function'&&kapitelAktiv();
  MUSIK.daempfen(S.modus==='pause'||handy||karte);
}

/* ==========================================================================
   AUFBAU
   ========================================================================== */

const BODEN=142;


/* ==========================================================================
   DER FLUR - ein einziger, linearer Gang. Keine Etagen, keine Treppen.
   Die Unordnung liegt im Bild, nicht in der Navigation: immer nur
   links oder rechts, nie eine Sackgasse.
   ========================================================================== */
const LEVEL_B=1600;
const ORTE=[
  { von:0,    bis:140,  name:'FLUR',        wand:'#241c30', boden:'#170f20', glanz:P.glanzLila },
  { von:140,  bis:340,  name:'RAUM 101',    wand:'#2c2440', boden:'#1c1730', glanz:P.glanzLila },
  { von:340,  bis:520,  name:'CHEMIE',      wand:'#1d3028', boden:'#12201a', glanz:P.glanzGruen },
  { von:520,  bis:700,  name:'RAUM 101',    wand:'#332a4a', boden:'#221c38', wiederholt:true, glanz:P.glanzLila },
  { von:700,  bis:880,  name:'TURNHALLE',   wand:'#3a2822', boden:'#221612', glanz:P.glanzOrange },
  { von:880,  bis:1080, name:'BIBLIOTHEK',  wand:'#34203a', boden:'#1f1526', glanz:P.glanzOrange },
  { von:1080, bis:1260, name:'KELLER',      wand:'#161420', boden:'#0c0910', glanz:P.glanzBlau },
  { von:1260, bis:1440, name:'EINE KUECHE', wand:'#3a3024', boden:'#201c16', glanz:P.glanzOrange },
  { von:1440, bis:1600, name:'FLUR',        wand:'#241c30', boden:'#170f20', glanz:P.glanzLila },
];
const ortBei=x=>ORTE.find(o=>x>=o.von&&x<o.bis)||ORTE[0];
const GLITCH_NAMEN=['RAUM ???','????','FALSCH.','DAS HIER NICHT.'];
const raumName=o=>Math.sin(S.t*3+o.von)>0.985?pick(GLITCH_NAMEN):o.name;

/* Erinnerungen zum Finden - feste Plaetze, keine Zufallssuche. Ein
   surreales Level, das ZUSAETZLICH random ist, waere nicht mehr lesbar. */
const DINGE=[
  { x:200, t:0.10, art:'spind',      moebel:'spind' },
  { x:430, t:0.14, art:'labortisch', moebel:'tisch' },
  { x:960, t:0.08, art:'buecher',    moebel:'regal' },
];
const ERINNERUNGEN={
  spind:      'DU UND MORITZ. ZU SPAET WIE IMMER.',
  labortisch: 'DER FEUERALARM. DU WARST DAS.',
  buecher:    'HIER HAST DU MAL GESCHLAFEN. IM UNTERRICHT.',
};
const AUFGABEN=[
  { id:'spind',      text:'ERINNERUNG: RAUM 101' },
  { id:'labortisch', text:'ERINNERUNG: CHEMIE' },
  { id:'buecher',    text:'ERINNERUNG: BIBLIOTHEK' },
];
const alleErinnerungen=()=>AUFGABEN.every(a=>S.erledigt[a.id]);

/* Sofas: der einzige Ort, an dem die Erschoepfung zurueckgeht - und der
   Punkt, an dem man nach dem Wegknicken aufwacht. */
const SOFAS=[ { x:70, t:0.16 }, { x:790, t:0.12 }, { x:1340, t:0.18 } ];

/* Drei schwebende Erinnerungs-Lichter, 34-38 px ueber dem Boden. Mit dem
   Schwebesprung erreichbar. Beruehren = Wachheit (lichtBeruehrt). */
const LICHTER=[
  { id:'licht1', x:250,  t:0.12, hoehe:36 },
  { id:'licht2', x:520,  t:0.10, hoehe:38 },
  { id:'licht3', x:1010, t:0.14, hoehe:34 },
];

/* TRAUMLOGIK. Eine Regel, die man lernen kann: am Ende des zweiten
   Raum 101 steht eine Wand. Wer weitergeht, steht wieder am Anfang
   desselben Raums - bis man weiss, was im Chemieraum passiert ist. */
const SCHLEIFE={ x:698, zurueck:540, braucht:'labortisch' };

/* Tueren an der Rueckwand. Eine davon luegt. */
const TUEREN=[
  { x:1056, t:0.05, name:'RAUS?', ziel:TUNE.tuerLuegtZiel, luegt:true },
  { x:1420, t:0.05, name:'FLUR', ziel:1470, luegt:false },
];

/* Echos - Figuren aus Level 1, haengengeblieben. Atmosphaere. */
const ECHOS=[
  { id:'hausmeister', x:40,   t:0.55, name:'ECHO: HAUSMEISTER', tint:'#6b8a5d',
    zeilen:['HAST DU MEINEN SCHLUESSEL GESEHEN.','HAST DU MEINEN SCHLUESSEL GESEHEN.'] },
  { id:'lehrer',      x:180,  t:0.60, name:'ECHO: LEHRER',      tint:'#5d6b8a',
    zeilen:['SETZEN.','SETZEN.','SETZEN.'] },
  { id:'direktor',    x:600,  t:0.50, name:'ECHO: DIREKTOR',    tint:'#8a5d6b',
    zeilen:['ICH KOMME GLEICH VORBEI.','ICH KOMME GLEICH VORBEI.'] },
];

/* Die Nacht als Echo. Wer auftaucht und was er fragt, haengt an dem, was
   heute passiert ist - die Flags aus Level 2 bis 5. Die Antworten gehen
   ins Ende der Nacht ein. */
const NACHTECHOS=[
  { id:'moritz', x:270,  t:0.45, name:'MORITZ', tint:'#7fd1b0' },
  { id:'sie',    x:1000, t:0.50, name:'',       tint:'#ff9fc8' },
  { id:'marvin', x:1170, t:0.40, name:'',       tint:'#9a8ab8' },
];
const LEA={ x:1560, t:0.40, name:'LEA' };
/* Die stehende Wanduhr (Polaroid moment6). Alle Uhren im Traum zeigen 17:30. */
const FOTO6={ x:612, t:0.22 };
const UHREN=[ 90, 300, 612, 790, 1000, 1180, 1330, 1520 ];
const UHR_ZEIT='17:30';

/* Plauschzeilen (Untertitelleiste, nacht/erzaehl.js): Traum-Stimmung. */
const PLAUSCH_ZEILEN=[
  {id:'l6a', wer:'LEA', text:'ICH FOTOGRAFIER NUR.', nach:14},
  {id:'l6c', wer:'LEA', text:'ALLE UHREN SIND STEHENGEBLIEBEN.', nach:70},
];


/* ==========================================================================
   DIE GESPRAECHE IM TRAUM
   ========================================================================== */
/* Ein Baum aus einfachen Zeilen - fuer die alten Echos, die immer nur
   denselben Satz sagen. */
function zeilenBaum(wer,zeilen){
  const b={};
  zeilen.forEach((z,i)=>{ b['z'+i]={ wer, text:z, geh:i+1<zeilen.length?'z'+(i+1):'@ende' }; });
  b.start=b.z0; return b;
}

/* Der Hausmeister aus Level 1 fragt nach dem Schluessel. */
const HAUSMEISTER_ECHO={
  start:{ wer:'HAUSMEISTER', text:'Hast du meinen Schluessel gesehen.',
    wahl:[ { txt:'Hier. Ich bring ihn zurueck.', wenn:{hat:'SCHLUESSEL', flag:'hausmeisterHilft'},
             tu:{flag:'schluesselVersprochen', mag:['HAUSMEISTER',6]}, geh:'gutH' },
           { txt:'Hier. Ich bring ihn zurueck.', wenn:{hat:'SCHLUESSEL', nichtFlag:'hausmeisterHilft'},
             tu:{flag:'schluesselVersprochen', mag:['HAUSMEISTER',6]}, geh:'gut' },
           { txt:'Welchen?', geh:'welchen' },
           { txt:'Ich hab ihn nicht mehr.', wenn:{nichtHat:'SCHLUESSEL'}, geh:'weg' } ], zeit:0 },
  gutH:   { wer:'HAUSMEISTER', text:'Gut gemacht. Dann fehlt nichts.', geh:'sehenK' },
  gut:    { wer:'HAUSMEISTER', text:'Gut. Dann fehlt nichts.',        geh:'sehenK' },
  welchen:{ wer:'HAUSMEISTER', text:'Den mit der roten Wolle.',      geh:'sehen' },
  weg:    { wer:'HAUSMEISTER', text:'Dann sucht er sich selbst.',    geh:'sehen' },
  sehen:  { wer:'HAUSMEISTER', text:'Ich seh die Schule, wenn ihr weg seid.', geh:'@ende' },
  sehenK: { wer:'HAUSMEISTER', text:'Ich seh die Schule, wenn ihr weg seid.', geh:'@kraft20' },
};

const MORITZ_ECHO = {
  start:{ wer:'MORITZ', text:'Hast du mich heute eigentlich gefragt, ob ich mitwill? Oder einfach entschieden?',
    wahl:[
      { txt:'Ich hab alle mitgenommen. Das war fuer dich.', wenn:{flag:'gruppeGross'}, geh:'gut', tu:{mag:['MORITZ',6]} },
      { txt:'Ich wollte nur mit dir los. Nicht mit allen.', wenn:{flag:'gruppeKlein'}, geh:'gut', tu:{mag:['MORITZ',6]} },
      { txt:'Ehrlich? Ich hab nicht drueber nachgedacht.',  geh:'ehrlich' },
      { txt:'Du warst doch dabei. Was willst du.',          geh:'kalt', tu:{mag:['MORITZ',-6], ruf:-5} },
      { txt:'Ich hab die Kartons gesehen.', wenn:{flag:'moritzKartonGesehen'}, geh:'karton',
        tu:{flag:'moritzGeheimnis', mag:['MORITZ',6]} },
      { txt:'Ich hab nur an mich gedacht.', probe:{ruf:45}, geh:'ehrlich', tu:{ruf:+4, mag:['MORITZ',8]} },
    ], zeit:10, standard:2 },
  karton:{ wer:'MORITZ', text:"Dann weisst du's. Sag's den anderen nicht. Noch nicht.", geh:'@kraft20' },
  gut:{ wer:'MORITZ', text:'Okay. Dann ist ja gut. Ich pass auf dich auf, wenn du gleich umkippst.',
    tu:{flag:'traumMoritz'}, geh:'@kraft' },
  ehrlich:{ wer:'MORITZ', text:'Wenigstens ehrlich. Das warst du schon immer.',
    tu:{flag:'traumMoritz', mag:['MORITZ',2]}, geh:'@kraft' },
  kalt:{ wer:'MORITZ', text:'Alles klar.', geh:'@ende' },
};

/* Sie - die aus dem Club. Welche es ist, steht im Speicherstand. */
function sieEcho(){
  const ja=['mia','sophie','kira'].find(n=>flag('clubJa_'+n)||flag('schreibt_'+n));
  if(ja){
    const name=ja.toUpperCase();
    return { name, baum:{
      start:{ wer:name, text:'Schreibst du mir morgen? Oder war das nur heute Nacht?',
        wahl:[
          { txt:'Ich schreib dir. Versprochen.',          geh:'ja',   tu:{flag:'versprochen_'+ja, mag:[name,6], ruf:+4} },
          { txt:'Mal sehen.',                              geh:'mal' },
          { txt:'Ich weiss nicht mal, ob ich mich erinnere.', geh:'nein', tu:{mut:-3} },
          { txt:'Ich denk die ganze Zeit an dich.', probe:{ruf:65}, geh:'ja', tu:{ruf:+5, mag:[name,8]} },
        ], zeit:10, standard:1 },
      ja:{ wer:name, text:'Dann halt dich dran.', geh:'@kraft' },
      mal:{ wer:name, text:'Mal sehen. Klar.', geh:'@ende' },
      nein:{ wer:name, text:'Dann erinner dich wenigstens daran.', geh:'@ende' },
    }};
  }
  const abfuhr=['mia','sophie','kira'].some(n=>beziehung(n.toUpperCase())<0);
  if(abfuhr) return { name:'DIE, DIE NEIN GESAGT HAT', baum:{
    start:{ wer:'SIE', text:'Du hast dich nicht getraut. Und dann zu sehr.',
      wahl:[
        { txt:'Ja. War nicht mein Abend.',       geh:'ok', tu:{mut:5, flag:'traumEinsicht'} },
        { txt:'Du hast mich nicht verstanden.',  geh:'@ende' },
      ], zeit:9, standard:1 },
    ok:{ wer:'SIE', text:'Naechstes Mal. Ehrlich gemeint.', geh:'@kraft' },
  }};
  return { name:'NIEMAND', baum:{
    start:{ wer:'NIEMAND', text:'Du hast mit keinem geredet. Wolltest du ueberhaupt?',
      wahl:[
        { txt:'Naechstes Mal.',           geh:'ok', tu:{mut:3} },
        { txt:'Ich war mit den Jungs da.', geh:'@ende' },
      ], zeit:9, standard:1 },
    ok:{ wer:'NIEMAND', text:'Das sagen alle.', geh:'@ende' },
  }};
}

/* Marvin - oder, wenn man ihn nie gesehen hat, nur ein Schatten. Hier
   entscheidet sich, mit welchem Kopf man ins Finale geht. */
function marvinEcho(){
  if(!flag('marvinKennt')) return { name:'EIN SCHATTEN', baum:{
    start:{ wer:'SCHATTEN', text:'Ich warte am Ende der Nacht auf dich.', geh:'@ende' } }};
  const gerufen=flag('marvinNachgerufen');
  return { name:'MARVIN', baum:{
    start:{ wer:'MARVIN', geh:'angst',
      text:gerufen?'Du hast gerufen. Ich hab es gehoert.'
                  :'Ihr habt mich nach der sechsten nicht mehr gefragt. Ich hab gewartet.' },
    angst:{ wer:'MARVIN', text:'Du hast Angst vor mir. Ich seh das.',
      wahl:[
        { txt:'Ja. Und?',                 geh:'zugegeben', tu:{mut:6, flag:'angstZugegeben'} },
        { txt:'Nein.',     wenn:{mut:50}, geh:'hart',      tu:{mut:3} },
        { txt:'Lass mich in Ruhe.',       geh:'@ende',     tu:{mut:-4, ruf:-4} },
        { txt:'Ich hab Angst. Aber ich bleib.', probe:{mut:45}, geh:'zugegeben', tu:{mut:4} },
      ], zeit:9, standard:2 },
    zugegeben:{ wer:'MARVIN', text:'...Dann bist du ehrlicher als ich.', geh:'@kraft' },
    hart:{ wer:'MARVIN', text:'Wir werden sehen.', geh:'@ende' },
  }};
}

/* Lea fuehrt und stellt die Frage der Nacht. */
const LEA_FRAGE={
  start:{ wer:'LEA', text:'Ich hab euch den ganzen Abend fotografiert. Seite 9.', geh:'frage' },
  frage:{ wer:'LEA', text:'Warum rennst du die ganze Nacht?',
    wahl:[ { txt:'Weil danach alles anders ist.', tu:{flag:'traumEinsicht', mag:['LEA',8]}, geh:'a' },
           { txt:'Ich renn nicht.',               tu:{mag:['LEA',3]}, geh:'b' },
           { txt:'Keine Ahnung.',                 tu:{mag:['LEA',3]}, geh:'c' },
           { txt:'Ich will hier raus. Wirklich.', probe:{ruf:65}, tu:{ruf:+4, mag:['LEA',6]}, geh:'a' } ], zeit:0 },
  a:{ wer:'LEA', text:'Wenn du stehenbleibst, ist es vorbei. Stimmt nicht.', geh:'a2' },
  a2:{ wer:'LEA', text:"Aber ich versteh's.", geh:'uhr' },
  b:{ wer:'LEA', text:'Okay. Dann sitzt du ganz ruhig da.', geh:'uhr' },
  c:{ wer:'LEA', text:'Das ist auch eine Antwort.', geh:'uhr' },
  uhr:{ wer:'LEA', text:'Die Schule hat jeden Abend um halb sechs zu.', geh:'uhr2' },
  uhr2:{ wer:'LEA', text:'Auch heute. Das ist nicht schlimm.', geh:'echt' },
  echt:{ wer:'LEA', text:'Das hier ist nicht echt. Aber du bist es.', geh:'@fertig' },
};
/* Wer drei Polaroids hat, hoert zuerst von den Fotos. */
const LEA_FRAGE_SEITE=Object.assign({},LEA_FRAGE,{start:{ wer:'LEA', text:'Du hast meine Fotos gefunden. Mindestens drei. Gut.', geh:'frage' }});
const LEA_NOCH_NICHT = {
  start:{ wer:'LEA', text:'Du siehst noch ganz verwaschen aus. Hol dir erst deine Erinnerungen.', geh:'@ende' },
};

/* Nach einem Traumgespraech, das gut ausgeht, bekommt man Kraft zurueck -
   das ist der Grund, mit den Echos ueberhaupt zu reden. */
function traumEnde(e){
  if(e==='@kraft'){
    S.kondition=Math.min(100,S.kondition+30);
    meldung('DU FUEHLST DICH WACHER',1.8); SFX.erledigt();
  }
  if(e==='@kraft20'){
    S.kondition=Math.min(100,S.kondition+20);
    meldung('DU FUEHLST DICH WACHER',1.8); SFX.erledigt();
  }
  if(e==='@fertig'){
    /* Die ehrliche Antwort auf Leas Frage macht wach (+30), wie ein gutes Echo. */
    if(flag('traumEinsicht')&&!S.leaVorher) S.kondition=Math.min(100,S.kondition+30);
    starteCutscene();
  }
}

