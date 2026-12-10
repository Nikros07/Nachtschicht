/* ============================================================================
   NACHTSCHICHT - LEVEL 3: DER NACHTBUS - level3/daten.js
   Daten: Bitmap-Font, Farbschluessel, Sprites, Klang, Hindernisse, Kontrolleure, Verstecke, Fahrgaeste, Gespraeche.
   Teil von level3.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Reihenfolge der Abschnitte wie zuvor im Inline-Skript.
   ========================================================================== */

/* ==========================================================================
   3x5 BITMAP-FONT
   ========================================================================== */


/* ==========================================================================
   BILD-CACHE
   ========================================================================== */


/* ==========================================================================
   FARBEN FUER DIE SPRITES
   ========================================================================== */
const KEY = {
  k:'#08060f', s:'#e8b088', h:'#2a1c14', t:'#3ad1a0', p:'#2b2b48', w:'#f2f0ff',
  g:'#ffd447', n:'#ff3d8b', c:'#42d9ff', r:'#ff4d4d', d:'#4a4363',
  y:'#2b3a66', i:'#161f3c', v:'#c8324a', b:'#6b4a2a', z:'#5a4632',
  u:'#8c94ad', e:'#20182e', q:'#12101c',
};

/* ==========================================================================
   SPRITES
   ========================================================================== */
const KOPF=['..hhh..','.hsssh.','.sssss.','..sss..'];
const geh=b=>[...KOPF,'..ttt..',...b];
const KKOPF=['..iii..','.isssi.','.sssss.','..sss..'];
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
  versteckt:['..hhh..','.hsssh.','.sssss.','..ttt..','.ttttt.','..ppp..','.pp.pp.'],

  /* Kontrolleur - dunkelblaue Uniform, Muetze, Goldabzeichen */
  kontrolleur:[...KKOPF,'..yyy..','y.yyy.y','..ygy..','..y.y..','..y.y..','.yy.yy.','.kk..kk'],

  /* Fahrgaeste - drei Silhouetten, damit man sie auseinanderhaelt */
  sitzend:  ['..hhh..','.hsssh.','.sssss.','..ggg..','.ggggg.','..p.p..','..k.k..'],
  breit:    ['..hhh..','.hsssh.','.sssss.','.vvvvv.','vvvvvvv','.vv.vv.','.kk.kk.'],
  schmal:   ['..hhh..','.hsssh.','.sssss.','..ccc..','.ccccc.','..p.p..','..k.k..'],
  automat:  ['dddddd','duuuud','duuuud','dggggd','dddddd','d....d','dddddd'],
  bremse:   ['.rrrr.','rrrrrr','.r..r.','.r..r.','.dddd.'],

  /* Einrichtung im Bus */
  sitz:  ['vvvvvvvv','vvvvvvvv','vv.vv.vv','kk.kk.kk'],
  gepaeck:['.bbbb.','bbbbbb','bzzzzb','bbbbbb'],
  stange:['.u.','.u.','.u.','.u.','.u.','uuu'],
  tuerBus:['iiiiiiii','iuiuiuiu','iuiuiuiu','iuiuiuiu','iuiuiuiu','iuiuiuiu','iiiiiiii'],

  /* Hindernisse beim Sprint */
  muelltonne:['.dddd.','d....d','d....d','d....d','dddddd'],
  poller:['.uu.','.uu.','.gg.','.uu.','.uu.','uuuu'],
  pfuetze:['..cccc..','cccccccc'],
};

/* ==========================================================================
   AUDIO
   ========================================================================== */


const SFX={
  schritt: ()=>piep(95+Math.random()*20,.03,'triangle',.016),
  sprung:  ()=>piep(430,.06,'square',.032),
  landen:  ()=>piep(160,.05,'triangle',.028),
  stolper: ()=>{ rauschen(.12,.05); piep(140,.08,'sawtooth',.03); },
  fund:    ()=>{ piep(880,.08); setTimeout(()=>piep(1320,.1),80); setTimeout(()=>piep(1760,.15),170); },   // Polaroid
  verstecken:()=>piep(220,.05,'sine',.03),
  auftauchen:()=>piep(340,.05,'sine',.03),
  warn:    ()=>piep(880,.07,'square',.05),
  erwischt:()=>{ rauschen(.2,.08); glissando(300,90,.3,'sawtooth',.06); },
  ruckel:  ()=>{ rauschen(.3,.1); piep(70,.25,'sawtooth',.05); },
  einstieg:()=>{ piep(660,.08); setTimeout(()=>piep(990,.12),90); },
  verpasst:()=>{ rauschen(.3,.09); glissando(260,70,.3,'sawtooth',.06); },
  sieg:    ()=>{ [660,880,1100,1320].forEach((f,i)=>setTimeout(()=>piep(f,.14),i*110)); },
  nichts:  ()=>piep(220,.09,'sine',.03),
};
/* Musik (nacht/musik.js): hier nur die Wahl nach dem Spielzustand. Sprint: Song "sprint",
   die Spannung waechst bis zum Bus. Bus: Song "bus", Spannung = Verdacht, Abschnitt
   "alarm" ab 70 %. Gedaempft bei Pause, Handy und Kapitelkarte. Draw ruft das, nicht
   update: update steht still, solange das Handy offen ist. */
function musik(){
  if(typeof MUSIK==='undefined') return;
  if(S.modus==='titel'){ MUSIK.stop(); return; }
  const imSprint=S.modus==='sprint'||S.modus==='intro';
  MUSIK.spiele(imSprint?'sprint':'bus');
  const v=Math.max(0,Math.min(1,S.verdacht/100));
  MUSIK.spannung(imSprint?Math.min(1,S.sprintZeit/TUNE.sprintSekunden):v);
  MUSIK.abschnitt(!imSprint&&v>0.7?'alarm':null);
  const an=S.modus==='pause'||!!(window.HANDY&&window.HANDY.offen)
          ||(typeof kapitelAktiv==='function'&&kapitelAktiv());
  if(S.daempfAn!==an){ S.daempfAn=an; MUSIK.daempfen(an); }
}

/* Saft (nacht/saft.js) nur, wenn die Engine geladen ist - sonst passiert hier nichts. */
function mitSaft(fn){ if(typeof SAFT!=='undefined') fn(SAFT); }
/* Erschuetterung: das alte Wackeln (S.ruettel) ist jetzt Saft-Trauma. */
function erschuettern(n){ mitSaft(s=>s.trauma(Math.min(1,n/12))); }

/* ==========================================================================
   AUFBAU
   ========================================================================== */


const BODEN=142;


/* ==========================================================================
   LEVEL-DATEN
   ========================================================================== */
/* -- Teil 1: der Sprint -- */
const SPRINT_B = 180 + TUNE.hindernisAnzahl*TUNE.hindernisAbstand + 160;
function erzeugeHindernisse(){
  const arr=[];
  for(let i=0;i<TUNE.hindernisAnzahl;i++)
    arr.push({ x:180+i*TUNE.hindernisAbstand, art:pick(['muelltonne','poller','pfuetze']), getroffen:false });
  return arr;
}

/* -- Teil 2: der Bus -- */
const BUS_B      = TUNE.busLaenge;
const EINSTIEG_X = TUNE.einstiegX;
const TUER_X     = TUNE.ausstiegX;

/* Drei Kontrolleure, jeder patrouilliert seine eigene Zone im Gang. */
function erzeugeKontrolleure(){
  /* Jeder haelt seinen Waggon. Die Tiefe streut leicht, damit nicht alle
     auf derselben Linie stehen und dieselbe Luecke lassen. */
  return [
    { x:190, minX: 100, maxX: 300, blick: 1, pauseT:0, t:0.70, heimT:0.70, heim: 190, alarm:0 },
    { x:410, minX: 340, maxX: 490, blick:-1, pauseT:0, t:0.62, heimT:0.62, heim: 410, alarm:0 },
    { x:760, minX: 670, maxX: 860, blick: 1, pauseT:0, t:0.74, heimT:0.74, heim: 760, alarm:0 },
    { x:970, minX: 890, maxX:1070, blick:-1, pauseT:0, t:0.66, heimT:0.66, heim: 970, alarm:0 },
    { x:1300,minX:1200, maxX:1400, blick: 1, pauseT:0, t:0.70, heimT:0.70, heim:1300, alarm:0 },
  ];
}
/* Verstecke - manche liegen in einer Patrouillenzone (riskant, Timing noetig),
   manche in einer Luecke dazwischen (sicherer Rueckzugsort). */
/* Dichter gesetzt, seit die Tiefe weg ist: ein Versteck muss von jeder
   Stelle aus erreichbar sein, sonst ist ein Alarm gleichbedeutend mit
   einer Kontrolle. */
const VERSTECKE=[
  { id:'v1',  x:  96, art:'sitz',    t:0.18 },
  { id:'v2',  x: 230, art:'gepaeck', t:0.12 },
  { id:'v3',  x: 330, art:'sitz',    t:0.20 },
  { id:'v4',  x: 480, art:'gepaeck', t:0.10 },
  { id:'v5',  x: 600, art:'sitz',    t:0.16 },
  { id:'v6',  x: 720, art:'gepaeck', t:0.12 },
  { id:'v7',  x: 860, art:'sitz',    t:0.18 },
  { id:'v8',  x: 990, art:'gepaeck', t:0.10 },
  { id:'v9',  x:1110, art:'sitz',    t:0.16 },
  { id:'v10', x:1240, art:'gepaeck', t:0.12 },
  { id:'v11', x:1360, art:'sitz',    t:0.18 },
  { id:'v12', x:1450, art:'gepaeck', t:0.10 },
];

/* ==========================================================================
   WER SONST NOCH IM BUS SITZT
   Jeder Eintrag ist ein Ort im Raum (x und Tiefe) plus ein Gespraechsbaum.
   Die Baeume stehen weiter unten - hier steht nur, wer wo sitzt.
   ========================================================================== */
const FAHRGAESTE=[
  { id:'automat',     name:'AUTOMAT',   x:  60, t:0.14, spr:'automat', ding:true },
  { id:'betrunkener', name:'DER LAUTE', x: 330, t:0.30, spr:'breit'   },
  { id:'frau',        name:'DIE FRAU',  x: 610, t:0.24, spr:'sitzend' },
  { id:'notbremse',   name:'NOTBREMSE', x: 880, t:0.10, spr:'bremse', ding:true },
  { id:'jonas',       name:'JONAS',     x:1240, t:0.28, spr:'schmal'  },
];


/* ==========================================================================
   DIE GESPRAECHE IM BUS
   Drei Fahrgaeste, drei verschiedene Arten, an den Kontrolleuren
   vorbeizukommen - keiner davon ist noetig, jeder ist ein anderer Preis.

   Schrift: der 3x5-Font kann keine Umlaute. ae/oe/ue/ss ausschreiben.
   ========================================================================== */

/* DER LAUTE. Wer ihn anstachelt, bekommt das groesste Zeitfenster im Level
   und zahlt mit Ruf - man schickt jemanden vor, der es nicht mitbekommt. */
const BETRUNKENER = {
  start:{ wer:'DER LAUTE', text:'Eyyy. Setz dich. Ich erzaehl dir was.',
    wahl:[
      { txt:'Die kontrolleure suchen dich.',  geh:'aufgestachelt' },
      { txt:'Lass mal, ich muss weiter.',     tu:{ruf:-3}, geh:'abgewimmelt' },
      { txt:'Hast du einen fahrschein?',      geh:'schein' },
      { txt:'Erzaehl.',                       wenn:{mut:40}, geh:'geschichte' },
      { txt:'Du kennst mich doch, Alter.',    probe:{ruf:45}, tu:{ruf:4, mag:['DER LAUTE',6]}, geh:'geschichte' },
    ], zeit:9, standard:1 },

  aufgestachelt:{ wer:'DER LAUTE', text:'MICH? MICH SUCHEN SIE? DIE SOLLEN MAL HERKOMMEN!',
    tu:{ruf:-6, flag:'busSzene'}, geh:'ende' },

  abgewimmelt:{ wer:'DER LAUTE', text:'Alle muessen immer weiter. Keiner hat zeit.', geh:'ende' },

  schein:{ wer:'DER LAUTE', text:'Fahrschein. Guter witz. Nimm, ich brauch den nicht mehr.',
    tu:{nimm:'ALTER FAHRSCHEIN', mag:['DER LAUTE',5]}, geh:'ende' },

  geschichte:{ wer:'DER LAUTE', text:'Ich war auch mal wie du. Nur schneller.',
    tu:{mut:4}, geh:'ende' },

  ende:null,
};

/* DIE FRAU. Kostet nichts ausser Zeit und sagt dir, wo die Kontrolleure
   stehen - das ist die vorsichtige Loesung fuer Leute, die nicht pokern. */
const FRAU = {
  start:{ wer:'DIE FRAU', text:'Sie sehen aus, als haetten Sie keinen fahrschein.',
    wahl:[
      { txt:'Hab ich auch nicht.',            geh:'ehrlich' },
      { txt:'Doch, klar hab ich einen.',      geh:'gelogen' },
      { txt:'Schoener hund.',                 geh:'hund' },
      { txt:'Ich seh Sie auch oft. Schicht?', probe:{ruf:65}, tu:{mag:['DIE FRAU',7], flag:'busTipp'}, geh:'schicht' },
    ], zeit:8, standard:0 },

  ehrlich:{ wer:'DIE FRAU', text:'Dachte ich mir. Zwei vorne, zwei in der Mitte, einer ganz hinten.',
    tu:{flag:'busTipp', ruf:3}, geh:'ende' },

  gelogen:{ wer:'DIE FRAU', text:'Natuerlich. Dann zeigen Sie ihn doch gleich vor.',
    tu:{ruf:-2}, geh:'ende' },

  hund:{ wer:'DIE FRAU', text:'Der heisst Rocky. Er faehrt auch schwarz. Und er mag keine Kappen.',
    tu:{mag:['DIE FRAU',8], flag:'busTipp'}, geh:'schicht' },

  schicht:{ wer:'DIE FRAU', text:'Ich komm von der Schicht. Ich seh euch oefter. Immer um die Zeit.',
    geh:'ende' },

  ende:null,
};

/* JONAS. Der Zuwachs fuer die Crew. Er kommt nur mit, wenn ihm die Nacht
   gross genug klingt - deshalb haengt der beste Weg am Mut. */
const JONAS_GESPRAECH = {
  start:{ wer:'JONAS', text:'Alter. Was machst du denn hier?',
    wahl:[
      { txt:'Wir gehen feiern. Kommst du mit?', geh:'einladen' },
      { txt:'Fahre nur heim.',                  tu:{ruf:-4}, geh:'abgesagt' },
      { txt:'Weg da, kontrolle.',               geh:'gewarnt' },
      { txt:'Komm, Jonas. Du bist dabei.',      probe:{mut:50}, tu:{mag:['JONAS',4]}, geh:'dabei' },
    ], zeit:8, standard:1 },

  einladen:{ wer:'JONAS', text:'Wo denn hin? Wenn du sagst zu dir nach hause, steig ich aus.',
    wahl:[
      { txt:'Club. Der grosse.',        wenn:{mut:35}, geh:'dabei' },
      { txt:'Weiss noch nicht genau.',  geh:'unsicher' },
    ], zeit:7, standard:1 },

  dabei:{ wer:'JONAS', text:'Na endlich. Ich hab seit drei wochen nichts gemacht.',
    tu:{crew:'JONAS', mut:5, mag:['JONAS',10], flag:'jonasDabei'}, geh:'ende' },

  unsicher:{ wer:'JONAS', text:'Sag bescheid, wenn ihr es wisst. Ich sitz hier.',
    geh:'ende' },

  abgesagt:{ wer:'JONAS', text:'Schade. Gruess die anderen.', tu:{mag:['JONAS',-3]}, geh:'ende' },

  gewarnt:{ wer:'JONAS', text:'Kontrolle? Ich hab ein ticket, du nicht. Viel spass.',
    tu:{mag:['JONAS',-2]}, geh:'ende' },

  ende:null,
};

/* DER AUTOMAT. Kein Gespraech, ein Kaufvorgang - aber derselbe Baum, damit
   die Entscheidung genauso aussieht wie jede andere. */
const AUTOMAT = {
  start:{ wer:'AUTOMAT', text:'EINZELFAHRT ' + TUNE.ticketPreis + ' EURO. BITTE BETRAG EINWERFEN.',
    wahl:[
      { txt:'Kaufen.',                wenn:{geld:TUNE.ticketPreis}, geh:'gekauft' },
      { txt:'Zu teuer. Weiter.',      geh:'ende' },
      { txt:'Draufhauen.',            wenn:{mut:55}, geh:'geschlagen' },
    ], zeit:0 },

  gekauft:{ wer:'AUTOMAT', text:'FAHRSCHEIN ENTNEHMEN. GUTE FAHRT.',
    tu:{geld:-TUNE.ticketPreis, flag:'busTicket', nimm:'FAHRSCHEIN', ruf:2}, geh:'ende' },

  geschlagen:{ wer:'AUTOMAT', text:'STOERUNG. BITTE PERSONAL VERSTAENDIGEN.',
    tu:{ruf:-5, flag:'automatKaputt'}, geh:'ende' },

  ende:null,
};

/* DIE NOTBREMSE. Der Notausgang aus jeder Lage - und der teuerste. */
const NOTBREMSE = {
  start:{ wer:'NOTBREMSE', text:'MISSBRAUCH WIRD BESTRAFT.',
    wahl:[
      { txt:'Ziehen.',     geh:'gezogen' },
      { txt:'Lieber nicht.', geh:'ende' },
    ], zeit:0 },

  gezogen:{ wer:'', text:'Der bus steht. Alle fuenf rennen nach vorn.',
    tu:{ruf:TUNE.notbremsRuf, flag:'notbremse'}, geh:'ende' },

  ende:null,
};

/* Wer welchen Baum hat. Getrennt von den Baeumen, damit die Baeume reine
   Daten bleiben. */
const BAUM_FUER={ betrunkener:BETRUNKENER, frau:FRAU, jonas:JONAS_GESPRAECH,
                  automat:AUTOMAT, notbremse:NOTBREMSE };

/* Der naechste Fahrgast in Reichweite - Abstand zaehlt in BEIDEN Achsen,
   sonst redet man quer durch den halben Bus mit jemandem. */
function naherFahrgast(){
  let bester=null, d0=1e9;
  for(const f of FAHRGAESTE){
    if(!tiefeNah(f.t,S.tiefe)) continue;
    const d=Math.abs(f.x-S.x);
    if(d<TUNE.redeReichweite&&d<d0){ bester=f; d0=d; }
  }
  return bester;
}

/* Was nach einem Gespraech passiert. Die Baeume selbst setzen nur Flags -
   die Folgen im Level stehen hier, an einer Stelle. */
function gespraechFolgen(f,vorher){
  vorher=vorher||{geld:Infinity,bremse:false,szene:false};
  S.geredet[f.id]=true;
  /* Wo der Fahrgast sitzt, in Bildschirmkoordinaten - dort erscheint der Saft. */
  const sx=f.x-S.kamX, sy=bodenY(f.t)-16;
  if(f.id==='betrunkener'&&flag('busSzene')&&!vorher.szene){
    /* Alle lassen alles stehen. Das Ziel ist bewusst NICHT f.x: man muss
       nah an ihn heran, um ueberhaupt mit ihm zu reden - ein Ziel an seiner
       Stelle liefe also auf den gerade stehenden Spieler zu und holte ihn
       in Sichtweite, statt ihn zu decken. Jeder weicht stattdessen vom
       Spieler weg aus, weit genug, dass er ihn dabei nicht erst entdeckt. */
    S.ablenkT=TUNE.ablenkDauer;
    S.kontrolleure.forEach(k=>{ const weg=k.x>=S.x?1:-1;
      k.zielX=Math.max(EINSTIEG_X+10,Math.min(BUS_B-10,S.x+weg*320)); });
    meldung('ER MACHT EINE SZENE - JETZT',2.2);
    mitSaft(s=>s.erfolg(sx,sy,'ABGELENKT'));
  }
  if(f.id==='notbremse'&&flag('notbremse')&&!vorher.bremse){
    S.ablenkT=TUNE.notbremsAblenk;
    S.kontrolleure.forEach(k=>{ k.zielX=TUNE.einstiegX+20; });
    erschuettern(10); SFX.ruckel(); PLAUSCH.ausloeser('notbremse');
    meldung('DER BUS STEHT',2.2);
  }
  if(f.id==='automat'&&flag('busTicket')&&wert('geld')<vorher.geld){
    S.ticket=true;
    meldung('FAHRSCHEIN - RETTET DICH EINMAL',2.4);
    mitSaft(s=>s.erfolg(sx,sy,'TICKET'));
  }
  if(f.id==='jonas'&&flag('jonasDabei')){
    meldung('JONAS KOMMT MIT',2);
    mitSaft(s=>s.erfolg(sx,sy,'DABEI!'));
  }
  if(f.id==='frau'&&flag('busTipp')) zeigeHinweis('ZWEI VORNE, ZWEI IN DER MITTE, EINER HINTEN',3.5);
}


