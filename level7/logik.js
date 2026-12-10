/* ============================================================================
   NACHTSCHICHT - LEVEL 7: SPAETI - level7/logik.js
   Logik: Musik, Aufbau, Dialoge, Pfandwurf, Zustand S, Eingabe, Intro, update, Enden.
   Teil von level7.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   ========================================================================== */

/* Musik: Song "spaeti" (nacht/songs.js). Spannung niedrig, im Pfandwurf hoeher.
   Gedaempft bei Pause, offenem Handy oder Kapitelkarte. Ohne MUSIK passiert nichts. */
let musikDaempf=null;
function musik(){
  if(typeof MUSIK==='undefined') return;
  MUSIK.spiele('spaeti');
  MUSIK.spannung(S.wurf?TUNE.spannungWurf:TUNE.spannung);
  const an=S.modus==='pause'||!!(window.HANDY&&HANDY.offen)||(typeof kapitelAktiv==='function'&&!!kapitelAktiv());
  if(an!==musikDaempf){ musikDaempf=an; MUSIK.daempfen(an); }
}

/* ==========================================================================
   AUFBAU
   ========================================================================== */


const BODEN=142;


/* ==========================================================================
   SPEICHERSTAND
   ========================================================================== */


/* Plauschzeilen (Untertitelleiste, nacht/erzaehl.js). Je Zeile hoechstens
   44 Zeichen inkl. 'WER: '. Pflichtinfo steht nie hier. */
const PLAUSCH_ZEILEN=[
  {id:'l7a', wer:'OEZDEMIR',  text:'ICH SCHREIB DIE ALLE AUF.', nach:12, wenn:{flag:'spaetiWasser'}},
  {id:'l7b', wer:'MAX FERDI', text:'IM BUS HAST DU UNS DURCHGEBRACHT.', nach:25, wenn:{flag:'busDurchDieCrew'}},
  {id:'l7c', wer:'ROCKY',     text:'WUFF. (UNTER DER BANK)', nach:40},
  {id:'l7d', wer:'KAPPE',     text:'EIN WASSER. MEIN MANTEL SCHWITZT.', nach:45},
  {id:'l7e', wer:'TOBI',      text:'05:17. VON DER BRUECKE.', nach:70, wenn:{flag:'tobiDabei'}},
];

const BEST_KEY='nachtschicht.bestzeit7';
const ladeBest=()=>ladeBestN(7);
/* Der Pegel ist levelübergreifend - hier baut er bewusst deutlich ab
   (siehe TUNE.pegelAbbau) und der Endwert geht als Startwert an Level 8.
   Das Lesen laeuft synchron beim Start von neuesSpiel() - faengt lokalStorage-
   Fehler ab, damit ein blockierter Speicher nicht die ganze Seite schwarz laesst. */


/* ==========================================================================
   DER SPAETI
   ========================================================================== */
const LEVEL_B=900;
const ORTE=[
  { von:0,   bis:300, name:'STRASSE',          wand:'#141c2c', boden:'#101422' },
  { von:300, bis:520, name:'IM SPAETI',        wand:'#2a2336', boden:'#1d1727', drinnen:true },
  { von:520, bis:720, name:'BANK VORM LADEN',  wand:'#141c2c', boden:'#101422' },
  { von:720, bis:900, name:'ECKE',             wand:'#1a2034', boden:'#121626' },
];

/* Regale an der Rueckwand - dort steht, was man kaufen kann. Einpacken
   geht nicht mehr einfach so: bezahlt wird an der Kasse. */
const DINGE=[
  { x:350, t:0.06, art:'wasser', moebel:'kuehl' },
  { x:410, t:0.06, art:'snack',  moebel:'regal' },
];
const KASSE={ x:486, t:0.22 };

/* Die Nachtmenschen. Feste Plaetze in der Flaeche. */
const NACHTMENSCHEN=[
  { id:'taxi',  x:120, t:0.30, name:'TAXIFAHRER',   spr:'taxifahrer' },
  { id:'nele',  x:240, t:0.78, name:'NELE',         spr:'nele' },
  { id:'tobi',  x:650, t:0.20, name:'TOBI',         spr:'tobi' },
  /* Marvin steht gegenueber - nur wenn er die Crew kennt (L5). */
  { id:'marvin', x:860, t:0.50, name:'MARVIN',       spr:'steh', tint:'#ff4d4d', blick:-1 },
];
const nachtmenschDa=m=>!(m.id==='nele'&&S.nele.weg)&&!(m.id==='tobi'&&flag('tobiDabei'))&&!(m.id==='marvin'&&!flag('marvinKennt'));
/* Die Bank-Runde und das Polaroid */
const BANKRUNDE={ x:546, t:0.08 };
const FOTO7={ x:570, t:0.03 };
const OEZDEMIR={ id:'oezdemir', x:500, t:0.12, name:'HERR OEZDEMIR', spr:'verkaeufer' };

/* Pfand. Liegt in der Flaeche verteilt - man muss auch in die Tiefe. */
const PFAND_PLAETZE=[
  [30,0.8],[64,0.2],[96,0.62],[150,0.9],[182,0.4],[214,0.12],[268,0.55],
  [540,0.85],[574,0.45],[610,0.95],[690,0.62],[742,0.3],[790,0.88],[836,0.5],
];

/* Die Crew auf der Bank. Wer schlecht behandelt wurde, ist nicht mehr da -
   die Beziehung aus Level 2 bis 6 entscheidet. */
function baueCrew(){
  const alle=ladeCrew().filter(n=>n!=='TOBI');
  const da=[], weg=[];
  /* MAX FERDI und MORITZ gehen nie heim: Finale, Anlauf 4 und Abspann brauchen beide. */
  for(const n of alle) ((n==='MAX FERDI'||n==='MORITZ'||beziehung(n)>-5)?da:weg).push(n);
  const sprite={ 'MAX FERDI':'max', 'MORITZ':'moritz' };
  return { weg, da: da.map((name,i)=>({
    id:'crew'+i, name, x:560+i*18, t:0.10+(i%2)*0.08, spr:sprite[name]||'steh', tint:sprite[name]?null:P.neon2 })) };
}

/* ==========================================================================
   DIE GESPRAECHE
   ========================================================================== */
function kassenWahl(){
  return [
    { txt:'Ein Wasser, bitte.  '+TUNE.preisWasser+' EURO', wenn:{geld:TUNE.preisWasser, nichtFlag:'spaetiWasser'},
      tu:{geld:-TUNE.preisWasser, nimm:'WASSER', flag:'spaetiWasser'}, geh:'mehr' },
    { txt:'Und was zu essen.  '+TUNE.preisSnack+' EURO',  wenn:{geld:TUNE.preisSnack, nichtFlag:'spaetiSnack'},
      tu:{geld:-TUNE.preisSnack, nimm:'SNACK', flag:'spaetiSnack'}, geh:'@snack' },
    { txt:'Pfand abgeben.',              wenn:{hat:'PFAND'}, geh:'@pfand' },
    { txt:'Wie lange haben Sie schon offen?', wenn:{nichtFlag:'oezdemirGeschichte'}, geh:'geschichte' },
    { txt:'Das wars.',                   geh:'@ende' },
  ];
}
const OEZDEMIR_BAUM = {
  start:{ wer:'HERR OEZDEMIR', text:'Na. Harte Nacht gehabt?', wahl:kassenWahl(), zeit:0 },
  mehr:{ wer:'HERR OEZDEMIR', text:'Noch was?', wahl:kassenWahl(), zeit:0 },
  geschichte:{ wer:'HERR OEZDEMIR', text:'Zweiundzwanzig Jahre. Jede Nacht. Ich hab mehr Leute heimgehen sehen als jeder Taxifahrer.',
    wahl:[
      { txt:'Und wie viele sind gut angekommen?', geh:'witz' },
      { txt:'Warum machen Sie das?',               geh:'tochter' },
      { txt:'Ich hab grossen Respekt vor Ihnen.', probe:{ruf:65}, tu:{ruf:4}, geh:'tochter' },
    ], zeit:0 },
  witz:{ wer:'HERR OEZDEMIR', text:'Alle, die bei mir Wasser gekauft haben.', tu:{flag:'oezdemirGeschichte', ruf:2}, geh:'mehr' },
  tochter:{ wer:'HERR OEZDEMIR', text:'Meine Tochter hat hier Hausaufgaben gemacht. Jetzt ist sie Aerztin. Der Laden bleibt offen.',
    tu:{flag:'oezdemirGeschichte', mut:3}, geh:'mehr' },
};

const TAXI_BAUM = {
  start:{ wer:'TAXIFAHRER', text:'Ich hab Feierabend, falls du fragen willst.',
    wahl:[
      { txt:'Lange Nacht?',    geh:'lang' },
      { txt:'Nee, nur gucken.', geh:'@ende' },
    ], zeit:0 },
  lang:{ wer:'TAXIFAHRER', text:'Dreissig Jahre Nachtschicht. Ich seh alles.',
    wahl:[
      { txt:'Was siehst du heute?',   geh:'tipp' },
      { txt:'Klingt anstrengend.',     geh:'@ende', tu:{ruf:1} },
      { txt:'Du kennst die Stadt wie keiner.', probe:{ruf:45}, tu:{ruf:4}, geh:'tipp' },
    ], zeit:0 },
  /* Der Tipp traegt ins Finale: Level 8 liest taxiTipp. */
  tipp:{ wer:'TAXIFAHRER', text:'Heut Nacht laeuft eine Truppe rum. Einer mit Kette. Der schlaegt immer zuerst, wenn du zurueckweichst. Bleib stehen und block.',
    tu:{flag:'taxiTipp'}, geh:'@ende' },
};

const NELE_BAUM = {
  start:{ wer:'NELE', text:'...',
    wahl:[
      { txt:'Alles okay?',  geh:'erzaehlt' },
      { txt:'(weitergehen)', geh:'@ende' },
    ], zeit:0 },
  erzaehlt:{ wer:'NELE', text:'Meine Freundinnen sind weg. Und mein Handy ist tot.',
    wahl:[
      { txt:'Nimm meins. Ruf sie an.',     wenn:{flag:'handyZurueck'}, geh:'telefon' },
      { txt:'Hier, trink erstmal was.',    wenn:{hat:'WASSER'}, geh:'wasser', tu:{gib:'WASSER'} },
      { txt:'Soll ich mit dir warten?',    geh:'warten' },
      { txt:'Das wird schon.',             geh:'@ende', tu:{ruf:-3} },
      { txt:'Ich bring dich zu ihnen.',    probe:{ruf:65}, tu:{flag:'neleGeholfen', ruf:6}, geh:'@gut' },
    ], zeit:0 },
  telefon:{ wer:'NELE', text:'Die sind nur zwei Strassen weiter. Danke. Wirklich.',
    tu:{flag:'neleGeholfen', ruf:8}, geh:'@gut' },
  wasser:{ wer:'NELE', text:'Danke. ...Ich glaub, ich lauf einfach heim. Ist nicht weit.',
    tu:{flag:'neleGeholfen', ruf:6}, geh:'@wasserWeg' },
  warten:{ wer:'NELE', text:'Nein, geht schon. Aber danke, dass du fragst.',
    tu:{ruf:3}, geh:'@ende' },
};

const TOBI_BAUM = {
  start:{ wer:'TOBI', text:'Die sind ohne mich weiter. Einfach so.',
    wahl:[
      { txt:'Und sonst?',     geh:'tipp' },
      { txt:'Komm mit uns.',  wenn:{mut:30}, geh:'mit' },
      { txt:'Ruf sie an.',    geh:'anrufen' },
      { txt:'Pech.',          geh:'tipp', tu:{mut:-2, ruf:-4} },
      { txt:'Bis spaeter.',   wenn:{flag:'tobiBruecke'}, geh:'@ende' },
    ], zeit:0 },
  /* Der Tipp laeuft fuer jeden Weg: tobiBruecke ist gesetzt, auch wenn Tobi nicht mitkommt. */
  tipp:{ wer:'TOBI', text:'Ich weiss, wo man die Sonne zuerst sieht. Wenn ihr wollt.',
    tu:{flag:'tobiBruecke', mag:['TOBI',6]},
    wahl:[ { txt:'Wo?', geh:'wo' }, { txt:'Spaeter.', geh:'@ende' } ], zeit:0 },
  wo:{ wer:'TOBI', text:'Bruecke am Kanal. Sonnenaufgang 05:19. Von dort 05:17.', geh:'start' },
  anrufen:{ wer:'TOBI', text:'Hab ich. Geht keiner ran.',
    wahl:[
      { txt:'Dann komm mit uns.', wenn:{mut:30}, geh:'mit' },
      { txt:'Tut mir leid.',      geh:'tipp' },
    ], zeit:0 },
  /* Tobi geht in die Crew - und crewHilfeTakt in Level 8 laesst die Crew
     im grossen Fight dazwischengehen. Freundlichkeit hier ist Hilfe dort. */
  mit:{ wer:'TOBI', text:'Echt jetzt? ...Okay. Danke, Mann.', tu:{crew:'TOBI', flag:'tobiDabei', mag:['TOBI',20]}, geh:'tipp2' },
  tipp2:{ wer:'TOBI', text:'Ich zeig euch die Bruecke. Sonne, 05:17.', tu:{flag:'tobiBruecke'}, geh:'@tobi' },
};

/* Marvin steht gegenueber. Das einzige Wasser gehoert Nele ODER Marvin. */
function marvinBaum(){
  const wasser=hatDing('WASSER')&&!S.neleWasser;
  return {
    start:{ wer:'MARVIN', text:'...', wahl:[
      ...(wasser?[{ txt:'Wasser rueberwerfen.', tu:{gib:'WASSER', flag:'marvinWasser', mag:['MARVIN',8]}, geh:'danke' }]:
                 [{ txt:'Hast du Feuer?', geh:'nix' }]),
      { txt:'(weitergehen)', geh:'@ende' } ], zeit:0 },
    danke:{ wer:'MARVIN', text:'...Kein Stress. Danke.', geh:'@marvin' },
    nix:{ wer:'MARVIN', text:'Heut nicht.', geh:'@ende' },
  };
}

/* Die Bank-Runde: jede Figur sagt, was sie im September macht. Der Baum
   wird beim Start gebaut, damit Flags und Beziehungen zaehlen. */
function bankWahl(){
  const w=[];
  for(const c of S.crew){
    if(!BANK_ANTWORT[c.name]||S.bankFrag[c.name]) continue;
    w.push({ txt:c.name, geh:(beziehung(c.name)<=-5?'s_':'a_')+c.name });
  }
  w.push({ txt:'Genug gefragt.', geh:'@ende' });
  return w;
}
const BANK_ANTWORT={ 'JONAS':1,'DENNIS':1,'SEMIH':1,'LEA':1,'MAX FERDI':1,'MORITZ':1 };
function baueBank(){
  const b={}, ende=n=>'@bank:'+n;
  b.start={ wer:'DU', text:'Was machst du im September?', wahl:bankWahl(), zeit:0 };
  b.mehr={ wer:'DU', text:'Noch jemand?', wahl:bankWahl(), zeit:0 };
  for(const n of Object.keys(BANK_ANTWORT)) b['s_'+n]={ wer:n, text:'(zuckt mit den Schultern)', geh:ende(n) };
  b.a_JONAS={ wer:'JONAS', text:'Ich hab Angst, dass keiner mehr schreibt.', geh:flag('jonasAngstTeilen')?'j2':ende('JONAS') };
  b.j2={ wer:'JONAS', text:'Du hast Ich auch gesagt. Das hat geholfen.', geh:ende('JONAS') };
  b.a_DENNIS={ wer:'DENNIS', text:'Training. Dreimal die Woche. Passt.', geh:ende('DENNIS') };
  b.a_SEMIH={ wer:'SEMIH', text:'Ich kenn in jeder Stadt wen. Gefragt hat keiner.',
    wahl:[ { txt:'Ich frag dich.', tu:{mag:['SEMIH',4], ruf:5}, geh:ende('SEMIH') }, { txt:'Hm.', tu:{ruf:-3}, geh:ende('SEMIH') } ], zeit:0 };
  b.a_LEA={ wer:'LEA', text:'Ich fotografier weiter. Fragt mich mal.',
    wahl:[ { txt:'Was fotografierst du?', tu:{mag:['LEA',2]}, geh:ende('LEA') }, { txt:'Mach das.', geh:ende('LEA') } ], zeit:0 };
  b['a_MAX FERDI']={ wer:'MAX FERDI', text:'Muss kurz. Bis gleich.', geh:'max2' };
  b.max2={ wer:'MAX FERDI', text:'Reden wir nie wieder drueber.', geh:ende('MAX FERDI') };
  b.a_MORITZ={ wer:'MORITZ', text:flag('moritzKartonGesehen')?'Du hast ja eh alles gesehen.':'Frag mich morgen.', geh:ende('MORITZ') };
  if(flag('busDurchDieCrew')){   // vorgeschaltet: Max lobt den Bus, dann die Frage
    b.frage=b.start;
    b.start={ wer:'MAX FERDI', text:'Im Bus hast du uns durchgebracht.', geh:'frage' };
  }
  return b;
}

const HEINZ_BAUM = {
  start:{ wer:'HEINZ', text:'Das sind meine Flaschen, junger Mann.',
    wahl:[
      { txt:'Nimm sie. Du brauchst sie mehr.', geh:'danke', tu:{ruf:6, flag:'heinzGeholfen'} },
      { txt:'Wer zuerst kommt.',               geh:'@ende' },
      { txt:'Hau ab, Alter.', wenn:{mut:45},   geh:'@ende', tu:{ruf:-8} },
      { txt:'Dann teilen wir uns das.', probe:{mut:40}, tu:{ruf:5}, geh:'danke' },
    ], zeit:0 },
  danke:{ wer:'HEINZ', text:'Anstaendig. Gibt nicht mehr viele. Pass auf dich auf, da draussen.', geh:'@heinz' },
};

/* Die Entscheidung am Ende. */
const ENDE_BAUM = {
  start:{ wer:'DIE CREW', text:'Und jetzt?',
    wahl:[
      { txt:'Heim. Wasser aus dem Hahn.',                         geh:'@heim' },
      { txt:'Weiter. Die Nacht hat noch Licht.',                  wenn:{kondition:50}, geh:'@weiter' },
      { txt:'Bruecke. Tobi hat einen Plan.',                      wenn:{flag:'tobiBruecke'}, geh:'@sonne' },
      { txt:'Wir warten auf den Sonnenaufgang. Oben an der Bruecke.', wenn:{nichtFlag:'tobiBruecke'}, geh:'@sonne' },
      { txt:'Moment, ich bin noch nicht fertig.',                geh:'@ende' },
    ], zeit:0 },
};

/* ==========================================================================
   PFANDWURF - Kirmes-Mini. E halten: die Kraft pendelt (0..1). Loslassen:
   die Flasche fliegt im Bogen Richtung Kiste. Trifft die Kraft die Zone, klingt
   es KLONK und es gibt Geld. 5 Flaschen je Runde, danach Abklingzeit.
   ========================================================================== */
const PFANDWURF={ x:700, t:0.5 };                          // hier steht man und zielt
const PFANDKISTE={ x:PFANDWURF.x+TUNE.wurfZiel, t:0.5 };   // der Container
const bildX7=wx=>Math.round(wx-S.kamX);                    // Welt -> Bildschirm (SAFT)

/* Einkaufsliste wie in Level 2: erledigte Punkte werden durchgestrichen. */
const LISTE=[
  { id:'wasser', text:'WASSER',     fertig:()=>flag('spaetiWasser') },
  { id:'snack',  text:'SNACK',      fertig:()=>flag('spaetiSnack') },
  { id:'pfand',  text:'PFAND ABGEBEN',      fertig:()=>!!S.pfandAb },
  { id:'bank',   text:'BANK-RUNDE', fertig:()=>!S.crew.length||Object.keys(S.bankFrag||{}).length>0 },
];
function listeTakt(dt){
  LISTE.forEach((a,i)=>{
    if(!a.fertig()||S.striche[a.id]!==undefined) return;
    S.striche[a.id]=0;
    if(typeof SAFT!=='undefined') SAFT.erfolg(14+Math.round(textW(a.text)/2),24+i*7,'ERLEDIGT');
  });
  for(const k in S.striche) S.striche[k]+=dt;
}

/* Trefferzone um ihre Mitte gestreckt: LOCKER breiter, HART schmaler. */
function wurfZone(){ const [lo,hi]=TUNE.wurfZone, m=(lo+hi)/2, b=(hi-lo)/2*schwer().frist; return [m-b,m+b]; }
/* Start: E an der Wurfstelle. Ist die Kiste leer, kommt eine Meldung statt eines Wurfs. */
function wurfStart(){
  if(S.wurfPauseT>0){ meldung('KISTE LEER - GLEICH WIEDER',1.6); SFX.nichts(); return; }
  S.vx=0; S.vt=0;
  S.wurf={ phase:'laden', t:0, kraft:0, kraftWurf:0, flugT:0, dist:0, tiefe:PFANDWURF.t };
}
/* Jedes Bild, solange ein Wurf laeuft. Die Kraft startet bei 0 und pendelt ueber 0..1. */
function wurfTakt(dt){
  const w=S.wurf; w.t+=dt;
  if(w.phase==='laden'){
    w.kraft=0.5-0.5*Math.cos(2*Math.PI*TUNE.wurfPendel*w.t);
    if(!aktionGehalten&&w.t<TUNE.wurfMinHalt){ S.wurf=null; hilfeSag('HALTEN, NICHT TIPPEN','HALTEN, NICHT TIPPEN',2); return; }
    if(!aktionGehalten){ w.kraftWurf=w.kraft; w.phase='flug'; w.flugT=0;
      w.dist=TUNE.wurfZiel*w.kraft/TUNE.wurfKraftMitte; SFX.sprung(); }
    return;
  }
  w.flugT+=dt;
  if(w.flugT>=TUNE.wurfDauer) wurfLanden();
}
/* Die Flasche landet: Treffer oder daneben. Nach der letzten Flasche der Runde kommt die Abklingzeit. */
function wurfLanden(){
  const w=S.wurf; S.wurf=null;
  const [lo,hi]=wurfZone();
  const trifft=w.kraftWurf>=lo&&w.kraftWurf<=hi;
  const sx=bildX7(PFANDWURF.x+w.dist), sy=Math.round(bodenY(w.tiefe))-4;
  S.wuerfe++; S.wurfRunde++;
  if(trifft){
    S.treffer++; S.combo++; S.bestCombo=Math.max(S.bestCombo,S.combo);
    if(S.combo>=5&&typeof ERFOLG!=='undefined') ERFOLG.gib('l7_pfand');
    aendereWert('geld',TUNE.wurfGeld);
    meldung('KLONK! +'+TUNE.wurfGeld.toFixed(2).replace('.',',')+' EURO',1.6);
    if(typeof SAFT!=='undefined'){
      SAFT.treffer(sx,sy,1,0.3+Math.min(0.5,0.1*S.combo));
      SAFT.erfolg(sx,sy-12,'KLONK!');
      if(S.combo>=2) SAFT.popup('X'+S.combo,sx,sy-24,'#ffd447');
    }
    SFX.fund();
  } else {
    S.combo=0;
    meldung(w.kraftWurf<lo?'ZU KURZ - DANEBEN':'ZU WEIT - DANEBEN',1.4);
    if(typeof SAFT!=='undefined'){ SAFT.teilchen('glas',sx,sy,12,0); SAFT.popup('DANEBEN',sx,sy-12,'#8d86a8'); }
    SFX.nichts();
  }
  if(S.wurfRunde>=TUNE.wurfMax){ S.wurfRunde=0; S.wurfPauseT=TUNE.wurfPause; meldung('FLASCHEN ALLE - KURZ WARTEN',2); }
}

/* Rang: je Kriterium linear zwischen schlecht und gut (TUNE.rang). Summe 100. */
function rangRechnen(){
  const R=TUNE.rang, lin=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
  const n=LISTE.filter(a=>a.fertig()).length;
  const quote=S.wuerfe?S.treffer/S.wuerfe:0;
  const gespr=Object.keys(S.gespr).length;
  const pListe=Math.round(40*lin(n,R.liste.schlecht,R.liste.gut));
  const pWurf=Math.round(30*lin(quote,R.wurf.schlecht,R.wurf.gut));
  const pGespr=Math.round(15*lin(gespr,R.gespr.schlecht,R.gespr.gut));
  const pZeit=Math.round(15*lin(S.zeit,R.zeit.schlecht,R.zeit.gut));
  const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
  return { punkte:pListe+pWurf+pGespr+pZeit, zeilen:[
    {name:'LISTE',    wert:n+'/'+LISTE.length,       pkt:pListe},
    {name:'WURF',     wert:S.treffer+'/'+S.wuerfe,   pkt:pWurf},
    {name:'GESPRAECH',wert:String(gespr),            pkt:pGespr},
    {name:'ZEIT',     wert:min+':'+String(sek).padStart(2,'0'), pkt:pZeit} ] };
}

/* ==========================================================================
   ZUSTAND
   ========================================================================== */
let S={};
function neuesSpiel(){
  if(typeof GESPR!=='undefined') GESPR=null;
  const crew=baueCrew();
  S={
    modus:'titel', t:0, zeit:0,
    x:40, y:BODEN, vx:0, vy:0, amBoden:true, letzterBoden:0, blick:1, gehPhase:0, schritte:0,
    tiefe:0.5, vt:0,
    kamX:0,
    pegel: ladePegel(), minute:TUNE.startMinute,
    crew:crew.da, crewWeg:crew.weg, geredet:{},
    pfand:PFAND_PLAETZE.map(([x,t])=>({x,t,weg:false})),
    heinz:{ x:20, t:0.5, blick:1, ziel:null, greifT:0, friedlich:false },
    nele:{ weg:false },
    meldung:'', meldungT:0, hinweis:'', hinweisT:0,
    ruettel:0, blitz:0,
    szene:0, szeneT:0, skipT:0, szenen:[],
    gewonnen:false, faenger:'',
    bankFrag:{}, bankGesehen:false, neleWasser:false, anlauf:false, karte:null, radio:0,
    /* neu: Pfandwurf, Einkaufsliste, Rang */
    wurf:null, wurfRunde:0, wurfPauseT:0, wurfHinweis:false, wuerfe:0, treffer:0, combo:0, bestCombo:0,
    gespr:{}, pfandAb:false, striche:{}, failTon:false,
  };
  PLAUSCH.lade(PLAUSCH_ZEILEN);
  PLAUSCH.y=IS_TOUCH?56:H-11;   // frei von Meldung und Hinweis
  setzeFlag('marvinWasser',false); setzeFlag('tobiBruecke',false);
  S.kamX=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2));
  if(typeof WERTUNG!=='undefined') WERTUNG.reset();
  if(typeof SAFT!=='undefined'&&SAFT.leeren) SAFT.leeren();
}
/* Was nur fuer diesen Besuch gilt, muss beim Neustart zurueck. */
function spaetiZuruecksetzen(){
  ['spaetiWasser','spaetiSnack','oezdemirGeschichte','taxiTipp','neleGeholfen',
   'heinzGeholfen','endeHeim','endeWeiter','endeSonne'].forEach(f=>setzeFlag(f,false));
  while(hatDing('PFAND')) gibDing('PFAND');
  while(hatDing('WASSER')) gibDing('WASSER');
  while(hatDing('SNACK')) gibDing('SNACK');
  S.pfandAb=false; S.bankFrag={}; S.striche={}; S.wurf=null; S.wurfRunde=0; S.wurfPauseT=0;
}
neuesSpiel();

/* Die Tiefe entscheidet nacht/welt.js (TIEFE_PRO_SEITE). Der vierte
   Wert ist die Bodenlinie fuer den flachen Fall. */
setzeTiefenband(TUNE.tiefeHinten,TUNE.tiefeVorne,TUNE.tiefeWelt,BODEN);

/* ==========================================================================
   EINGABE
   ========================================================================== */

let linksAn=false, rechtsAn=false, sprungAn=false, aktionGehalten=false, hochAn=false, runterAn=false;
let sprungPuffer=[], aktionPuffer=[];

function druckSprung(){
  if(erzaehlTaste()) return;
  ensureAudio();
  if(S.karte){ S.karte.t=99; return; }
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){ neuesSpiel(); return; }
  if(S.modus==='pause'){ S.modus='spiel'; return; }
  if(S.modus==='cutscene') return;
  sprungPuffer.push(S.t); sprungAn=true;
}
function druckAktion(){
  if(erzaehlTaste()) return;
  if(S.karte){ ensureAudio(); S.karte.t=99; return; }
  if(typeof gespraechAktiv==='function'&&gespraechAktiv()){ ensureAudio(); gespraechBestaetigen(); return; }
  ensureAudio();
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){ if(S.gewonnen){ location.href='karte.html?nach=7'; return; } neuesSpiel(); return; }
  if(S.modus==='cutscene'){ S.szeneT+=99; return; }
  aktionPuffer.push(S.t);
}
/* Was P in diesem Level heisst. nacht/eingabe.js ruft es auf. */
const pauseTaste=pauseTasteSpiel;   // gemeinsame Fassung aus nacht/hud.js

addEventListener('keydown',e=>{
  if(keys[e.code]) return; keys[e.code]=true;
  if(['ArrowUp','KeyW'].includes(e.code)){ e.preventDefault(); hochAn=true; }
  if(['ArrowDown','KeyS'].includes(e.code)){ e.preventDefault(); runterAn=true; }
  if(['ArrowLeft','KeyA'].includes(e.code)){ e.preventDefault(); linksAn=true; }
  if(['ArrowRight','KeyD'].includes(e.code)){ e.preventDefault(); rechtsAn=true; }
  if(e.code==='Space'){ e.preventDefault(); druckSprung(); }
  if(['KeyE','Enter'].includes(e.code)){ e.preventDefault(); aktionGehalten=true; druckAktion(); }
});
addEventListener('keyup',e=>{ keys[e.code]=false;
  if(['ArrowLeft','KeyA'].includes(e.code)) linksAn=false;
  if(['ArrowRight','KeyD'].includes(e.code)) rechtsAn=false;
  if(['ArrowUp','KeyW'].includes(e.code)) hochAn=false;
  if(['ArrowDown','KeyS'].includes(e.code)) runterAn=false;
  if(['KeyE','Enter'].includes(e.code)) aktionGehalten=false;
  if(e.code==='Space') sprungAn=false; });
addEventListener('blur',()=>{ linksAn=rechtsAn=sprungAn=aktionGehalten=hochAn=runterAn=false; });




/* ==========================================================================
   INTRO
   ========================================================================== */
const INTRO=[
  { d:2.4, txt:'03:15. IRGENDWO AN DER ECKE.' },
  { d:2.6, txt:'NACH DER AFTERHOUR SEID IHR ALLE FERTIG.' },
  { d:2.6, txt:'ZUM GLUECK HAT DER SPAETI NOCH AUF.' },
  { d:2.4, txt:'WASSER. SNACKS. DREISSIG MINUTEN RUHE.' },
];
function starte(){ neuesSpiel(); kapitelZeigen(7); S.modus='intro'; S.szene=0; S.szeneT=0; piep(330,.1,'sine',.04); }
function starteLevel(){ S.modus='spiel'; spaetiZuruecksetzen();
  zeigeHinweis('WASSER UND WAS ZU ESSEN. GELD: '+wert('geld')+' EURO',5);
  HILFE.ziel('WASSER UND SNACK KAUFEN - AN DER KASSE');
  if(wert('geld')<TUNE.preisWasser+TUNE.preisSnack){ hilfeTipp('pleite','ZU WENIG GELD: PFAND SAMMELN ODER WERFEN','ZU WENIG GELD: PFAND SAMMELN ODER WERFEN'); hilfeTipp('heinz','HEINZ SAMMELT AUCH PFAND - SEI SCHNELLER','HEINZ SAMMELT AUCH PFAND - SEI SCHNELLER'); }
  if(S.crewWeg.length) setTimeout(()=>meldung(S.crewWeg.join(', ')+' IST SCHON HEIM',2.6),3800);
  piep(620,.08); setTimeout(()=>piep(920,.12),90); }
const INTRO_SKIP=0.5;   // so lange halten, dann ist das Intro vorbei
function intro(dt){ S.szeneT+=dt;
  /* Halten ueberspringt das ganze Intro, Tippen eine Szene. Level 1 hat
     sieben Szenen - beim zweiten Durchlauf war das siebenmal tippen. */
  if(aktionGehalten){ S.skipT=(S.skipT||0)+dt; if(S.skipT>INTRO_SKIP){ starteLevel(); return; } }
  else S.skipT=Math.max(0,(S.skipT||0)-dt*2);
  if(S.szeneT>=INTRO[S.szene].d){ S.szene++; S.szeneT=0;
    if(S.szene>=INTRO.length) starteLevel(); else piep(440,.05,'sine',.03); } }

const alleFertig=()=>flag('spaetiWasser')&&flag('spaetiSnack');

/* ==========================================================================
   AKTUALISIEREN
   ========================================================================== */
function update(dt){
  if(erzaehlTakt(dt)) return;
  S.t+=dt; musik();
  S.ruettel=Math.max(0,S.ruettel-dt*16);
  S.blitz=Math.max(0,S.blitz-dt*2.2);
  if(S.hinweisT>0) S.hinweisT-=dt;
  if(S.meldungT>0) S.meldungT-=dt;
  listeTakt(dt);
  if(S.modus==='pause'||S.modus==='titel') return;
  if(S.modus==='intro'){ intro(dt); return; }
  if(S.karte){ karteTakt(dt); return; }
  if(gespraechAktiv()){ gespraechTakt(dt); aktionPuffer.length=0; return; }
  if(S.modus==='cutscene'){ cutscene(dt); kamera(dt); return; }
  if(S.modus==='ende'){
    if(!S.gewonnen&&!S.failTon){ S.failTon=true; if(typeof MUSIK!=='undefined') MUSIK.stinger('fail'); }
    return; }

  S.zeit+=dt;
  const spanne=TUNE.endMinute-TUNE.startMinute;
  S.minute=TUNE.startMinute+Math.min(spanne,S.zeit/TUNE.levelSekunden*spanne);
  if(S.pegel>0) S.pegel=Math.max(0,S.pegel-TUNE.pegelAbbau*dt);
  if(S.wurfPauseT>0) S.wurfPauseT=Math.max(0,S.wurfPauseT-dt);
  /* Pfandwurf: solange er laeuft, steht der Rest der Welt still. */
  if(S.wurf){ wurfTakt(dt); aktionPuffer.length=0; kamera(dt); return; }

  const richtung=(rechtsAn?1:0)-(linksAn?1:0);
  if(richtung) S.blick=richtung;
  const langsam = S.pegel>TUNE.langsamAb ? 1-(S.pegel-TUNE.langsamAb)/100 : 1;
  const hoechst = TUNE.gehTempo*langsam;
  const kontrolle = S.amBoden?1:TUNE.luftKontrolle;
  if(richtung){
    S.vx+=richtung*TUNE.beschleunigung*kontrolle*dt;
    if(Math.abs(S.vx)>hoechst) S.vx=hoechst*Math.sign(S.vx);
  } else {
    const brems=TUNE.bremsung*kontrolle*dt;
    S.vx=Math.abs(S.vx)<=brems?0:S.vx-Math.sign(S.vx)*brems;
  }
  S.x+=S.vx*dt;
  S.x=Math.max(14,Math.min(LEVEL_B-14,S.x));
  /* Tiefe ausgeschrieben - S.t ist die Spielzeit. */
  const rt=tiefeAn()?((runterAn?1:0)-(hochAn?1:0)):0;
  S.vt+=(rt*TUNE.tiefeTempo*langsam-S.vt)*Math.min(1,14*dt);
  S.tiefe=Math.max(0,Math.min(1,S.tiefe+S.vt*dt));

  if(S.amBoden&&tempo2D(S.vx,S.vt)>12){
    S.gehPhase+=tempo2D(S.vx,S.vt)*dt*.09;
    const n=Math.floor(S.gehPhase);
    if(n!==S.schritte){ S.schritte=n; if(n%2===0) SFX.schritt(); }
  }
  while(sprungPuffer.length){
    const t0=sprungPuffer.shift();
    if(S.t-t0>TUNE.puffermMs/1000) continue;
    if(S.amBoden||(S.t-S.letzterBoden)<TUNE.coyoteMs/1000){
      S.vy=TUNE.sprungKraft; S.amBoden=false; SFX.sprung(); }
  }
  if(!sprungAn&&S.vy<0) S.vy*=(1-TUNE.kurzsprung*dt*12);
  S.vy+=TUNE.gravitation*dt; S.y+=S.vy*dt;
  if(S.y>=BODEN){ S.y=BODEN; if(!S.amBoden){ SFX.landen();
    if(typeof SAFT!=='undefined') SAFT.landung(bildX7(S.x),Math.round(bodenY(S.tiefe))-2,0.4); }
    S.vy=0; S.amBoden=true; S.letzterBoden=S.t; } else S.amBoden=false;

  { const nz=naechstesZiel(); if(nz&&nz.obj===PFANDWURF) hilfeTipp('wurf','{E} HALTEN, IM GRUENEN LOS: 0,50 EURO','{E} HALTEN, IM GRUENEN LOS: 0,50 EURO'); }
  if(alleFertig()&&!S.zielEcke){ S.zielEcke=true; HILFE.ziel('ZUR ECKE GANZ RECHTS'); }
  heinzTakt(dt);
  radioTakt(dt);

  while(aktionPuffer.length){
    aktionPuffer.shift();
    const z=naechstesZiel();
    if(!z) continue;
    if(z.art==='pfand'){
      z.obj.weg=true; nimmDing('PFAND'); SFX.fund();
      if(typeof SAFT!=='undefined') SAFT.erfolg(bildX7(z.obj.x),Math.round(bodenY(z.obj.t))-8,'+1');
      const n=NACHT.inventar.PFAND||0;
      meldung('PFAND: '+n+' FLASCHEN',1); hilfeTipp('pfand-abgeben','PFAND AN DER KASSE ABGEBEN','PFAND AN DER KASSE ABGEBEN'); continue;
    }
    if(z.art==='wurf'){ wurfStart(); return; }
    if(z.art==='kasse'){ redeMit(OEZDEMIR_BAUM,'oezdemir'); return; }
    if(z.art==='regal'){
      meldung(z.obj.art==='wasser'?'WASSER - '+TUNE.preisWasser+' EURO. BEZAHLEN AN DER KASSE':'SNACKS - '+TUNE.preisSnack+' EURO. BEZAHLEN AN DER KASSE',2);
      continue;
    }
    if(z.art==='mensch'){ redeMit(z.obj.id==='marvin'?marvinBaum():{taxi:TAXI_BAUM,nele:NELE_BAUM,tobi:TOBI_BAUM}[z.obj.id],z.obj.id); return; }
    if(z.art==='foto'){ if(MOMENT.fund(7)) S.vx=0; return; }
    if(z.art==='bank'){ bankStart(); return; }
    if(z.art==='heinz'){ redeMit(HEINZ_BAUM,'heinz'); return; }
    if(z.art==='crew'){
      const c=z.obj;
      const zeilen=beziehung(c.name)>=10?['DAS WAR EINE NACHT.','DANKE, DASS DU MICH MITGENOMMEN HAST.']:
                   ['ICH BIN SO DURCH.','HAST DU WAS ZU TRINKEN?'];
      const b={}; zeilen.forEach((t,i)=>b[i?'z'+i:'start']={wer:c.name,text:t,geh:i+1<zeilen.length?'z'+(i+1):'@ende'});
      redeMit(b,c.name); return;
    }
    if(z.art==='ecke'){
      if(!alleFertig()){ meldung('ERST WASSER UND WAS ZU ESSEN',1.8); SFX.nichts(); continue; }
      if(!S.anlauf){ S.anlauf=true; PLAUSCH.sperre=true;   // Moritz setzt zum vierten Mal an
        S.karte={ i:0, t:0, txt:['MORITZ: DU, ICH MUSS DIR WAS...','MORITZ: ...SPAETER. AUF DEM HEIMWEG.|VERSPROCHEN.'] };
        S.vx=0; S.vt=0; return; }
      redeMit(ENDE_BAUM,'crew'); return;
    }
  }
  kamera(dt);
}




/* ==========================================================================
   WAS IN REICHWEITE IST - eine Stelle fuer Aktion, Knopf und Anzeige.
   ========================================================================== */
function naechstesZiel(){
  let bestes=null, d0=1e9;
  const pruefe=(obj,art,tiefe,reich)=>{
    if(!tiefeNah(tiefe,S.tiefe,TUNE.redeTiefe)) return;
    const d=Math.abs(obj.x-S.x);
    if(d<(reich||TUNE.reichweite)&&d<d0){ bestes={art,obj}; d0=d; }
  };
  for(const f of S.pfand) if(!f.weg) pruefe(f,'pfand',f.t,11);
  pruefe(OEZDEMIR,'kasse',OEZDEMIR.t);
  for(const d of DINGE) pruefe(d,'regal',d.t);
  for(const m of NACHTMENSCHEN){
    if(!nachtmenschDa(m)) continue;
    pruefe(m,'mensch',m.t,m.id==='marvin'?9:0);
  }
  if(S.crew.length) pruefe(BANKRUNDE,'bank',BANKRUNDE.t);
  if(!MOMENT.hat(7)) pruefe(FOTO7,'foto',FOTO7.t,8);
  if(!S.heinz.friedlich) pruefe(S.heinz,'heinz',S.heinz.t);
  pruefe(PFANDWURF,'wurf',PFANDWURF.t,14);
  for(const c of S.crew) pruefe(c,'crew',c.t);
  pruefe({x:TUNE.ausgangX},'ecke',S.tiefe,20);
  return bestes;
}

function redeMit(baum,wer,start='start'){
  S.vx=0; S.vt=0; SFX.reden(); S.gespr[wer]=true;
  starteGespraech(baum,start,e=>spaetiEnde(e,wer));
}
/* Bank-Runde: einmal die Frage, dann Figur fuer Figur. */
function bankStart(){
  if(!S.bankGesehen){
    S.bankGesehen=true; PLAUSCH.gespielt.l7b=true;   // Max' Busbemerkung fiel schon in der Runde
    if(flag('gruppeGross')){
      meldung('FINN: ZZZZZ... ICH HAB ALLES GEHOERT.',2.6);
      setTimeout(()=>meldung('DAVID TELEFONIERT NOCH.',2.4),2800);
    }
  }
  redeMit(baueBank(),'bank');
}
/* Radio: nur wer mitgesungen hat, hoert es. Zweiter Satz hinterher. */
function radioTakt(dt){
  if(S.radio||!flag('mitgesungen')||S.zeit<60||PLAUSCH.jetzt||PLAUSCH.sperre) return;
  S.radio=1; PLAUSCH.sag('RADIO','WONDERWALL.');
  PLAUSCH.warte.push({wer:'',text:'DER MUSIKER VON VORHIN SUMMT.'});
}
function karteTakt(dt){
  const k=S.karte; k.t+=dt;
  if(k.t>=2.4){ k.i++; k.t=0;
    if(k.i>=k.txt.length){ S.karte=null; PLAUSCH.sperre=false; redeMit(ENDE_BAUM,'crew'); } }
}
/* Was nach einem Gespraech passiert. Die Baeume setzen Flags und Geld -
   was es im Laden bewirkt, steht hier. */
function spaetiEnde(e,wer){
  if(wer==='oezdemir'&&e==='@ende'&&!flag('spaetiWasser')&&wert('geld')<TUNE.preisWasser) hilfeSag('WASSER 2, SNACK 3 EURO - ZU WENIG GELD','WASSER 2, SNACK 3 EURO - ZU WENIG GELD',3);
  if(e==='@snack'){
    /* Direkt in den Speicherstand - der Endbaum fragt {kondition:50} ab. */
    aendereWert('kondition',TUNE.snackKondition);
    meldung('SNACKS FUER ALLE',1.6); SFX.fund(); return redeMit(OEZDEMIR_BAUM,'oezdemir');
  }
  if(e==='@pfand'){
    let n=0; while(gibDing('PFAND')) n++;
    const euro=n*TUNE.pfandWert;
    if(n>0) S.pfandAb=true;
    aendereWert('geld',euro);
    meldung(n+' FLASCHEN - '+euro.toFixed(2).replace('.',',')+' EURO',2);
    SFX.erledigt(); return redeMit(OEZDEMIR_BAUM,'oezdemir');
  }
  if(e==='@gut'){ S.nele.weg=true; meldung('NELE LAEUFT ZU IHREN FREUNDINNEN',2); SFX.erledigt(); return; }
  if(e==='@wasserWeg'){ S.nele.weg=true; S.neleWasser=true; setzeFlag('spaetiWasser',false);
    meldung('DEIN WASSER IST WEG. NOCHMAL KAUFEN?',2.4); return; }
  if(e.startsWith('@bank:')){ S.bankFrag[e.slice(6)]=true; return redeMit(baueBank(),'bank','mehr'); }
  if(e==='@marvin'){ meldung('MARVIN NICKT',2); SFX.erledigt(); return; }
  if(e==='@tobi'){ meldung('TOBI KOMMT MIT',2); SFX.erledigt(); return; }
  if(e==='@heinz'){ S.heinz.friedlich=true; meldung('HEINZ LAESST DIR EINEN SCHLUCK DA',2); return; }
  if(e==='@heim'||e==='@weiter'||e==='@sonne'){
    setzeFlag({'@heim':'endeHeim','@weiter':'endeWeiter','@sonne':'endeSonne'}[e]);
    starteCutscene(e); return;
  }
}

/* Heinz sammelt dieselben Flaschen. Er geht zur naechsten freien, bueckt
   sich, und weg ist sie. Das ist das Wettrennen - und wer ihn anspricht,
   kann es auch einfach lassen. */
function heinzTakt(dt){
  const h=S.heinz;
  if(S.zeit<TUNE.heinzStartVerzug) return;
  if(h.friedlich){ h.x+=(40-h.x)*Math.min(1,dt); return; }
  if(!h.ziel||h.ziel.weg){
    const frei=S.pfand.filter(f=>!f.weg);
    frei.sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x));
    h.ziel=frei[0]||null; h.greifT=0;
  }
  if(!h.ziel) return;
  const dx=h.ziel.x-h.x;
  if(Math.abs(dx)>2){
    h.blick=Math.sign(dx); h.x+=h.blick*TUNE.heinzTempo/schwer().frist*dt;
    h.t+=(h.ziel.t-h.t)*Math.min(1,1.5*dt);
    return;
  }
  h.greifT+=dt;
  if(h.greifT>=TUNE.heinzGreift){ h.ziel.weg=true;
    if(Math.abs(h.x-S.x)<W/2&&typeof SAFT!=='undefined'){ SAFT.schaden(0.3); SAFT.popup('WEG!',bildX7(h.x),Math.round(bodenY(h.t))-18,'#ff4d4d'); }
    h.ziel=null; }
}

function mobilKontext(){
  const k=(typeof erzaehlKontext==='function')?erzaehlKontext():null; if(k) return k;
  if(S.karte) return {aktion:'WEITER', zwei:null};
  if(S.wurf) return {aktion:'LOSLASSEN', zwei:null};
  if(S.modus==='titel')    return {aktion:'START',  zwei:null};
  if(S.modus==='intro'||S.modus==='cutscene') return {aktion:'WEITER', zwei:null};
  if(S.modus==='ende')     return {aktion:'WEITER', zwei:null};
  if(S.modus==='pause')    return {aktion:null, zwei:null};
  const z=naechstesZiel();
  const txt=!z?null:{pfand:'AUFHEBEN',wurf:'ZIELEN',kasse:'KASSE',regal:'ANSEHEN',mensch:'REDEN',foto:'FOTO',bank:'REDEN',
                     heinz:'REDEN',crew:'REDEN',ecke:'UND JETZT?'}[z.art];
  return {aktion:txt, zwei:null};
}

/* ---- Kamera ---- */
function kamera(dt){
  const ziel=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2+S.blick*TUNE.blickVoraus));
  S.kamX+=(ziel-S.kamX)*Math.min(1,TUNE.kameraTraegheit*dt);
}

/* ==========================================================================
   CUTSCENE - kurzer Ausklang, bevor es zum Heimweg geht
   ========================================================================== */
/* Die Bilanz. Was man heute Nacht fuer andere getan hat, steht hier noch
   einmal - und die Entscheidung, wie es weitergeht. */
function starteCutscene(wahl){
  const z=[{ d:1.0, txt:'' }, { d:2.4, txt:'DRAUSSEN WIRD ES SCHON WIEDER HELLER.' }];
  if(flag('oezdemirGeschichte')) z.push({ d:2.4, txt:'HERR OEZDEMIR WINKT DURCH DIE SCHEIBE.' });
  if(flag('neleGeholfen'))       z.push({ d:2.4, txt:'IRGENDWO ZWEI STRASSEN WEITER LACHT NELE.' });
  if(flag('heinzGeholfen'))      z.push({ d:2.4, txt:'HEINZ SCHIEBT SEINEN WAGEN UM DIE ECKE.' });
  if(flag('tobiDabei'))          z.push({ d:2.4, txt:'TOBI GEHT MIT. ER REDET ZUM ERSTEN MAL.' });
  if(S.crewWeg.length)           z.push({ d:2.4, txt:S.crewWeg.join(', ')+' MUSSTE HEIM.' });
  z.push({ d:2.6, txt: wahl==='@heim'   ? 'DU: HEIM. EINFACH NUR HEIM.'
                     : wahl==='@weiter' ? 'DU: DIE NACHT IST NOCH NICHT VORBEI.'
                     :                    'DU: ZUR BRUECKE. DIE SONNE KOMMT GLEICH.' });
  if(flag('taxiTipp')) z.push({ d:2.4, txt:'DER TAXIFAHRER HAT GESAGT: STEHENBLEIBEN UND BLOCKEN.' });
  z.push({ d:2.4, txt:'LEVEL 7 GESCHAFFT' });
  S.szenen=z; S.modus='cutscene'; S.szene=0; S.szeneT=0; S.skipT=0; SFX.sieg();
}
function levelGeschafft(){
  setzeKapitel(8);
  if(typeof MUSIK!=='undefined') MUSIK.stinger('sieg');
  if(typeof SAFT!=='undefined') SAFT.erfolg(W/2,40,'GESCHAFFT');
  try{ const r=rangRechnen(); WERTUNG.abschluss(7,r.punkte,r.zeilen); }catch(e){}
  S.crewWeg.forEach(entferneCrew);
  const best=ladeBest();
  if(best===null||S.zeit<best){ S.neueBestzeit=true;
    try{ localStorage.setItem(BEST_KEY,String(S.zeit)); }catch(e){} }
  /* Der Pegel geht als Startwert an Level 8 - immer speichern, auch wenn
     er sich in diesem Level nur nach unten bewegt hat. */
  speicherePegel(S.pegel);
}
function cutscene(dt){
  if(aktionGehalten){ S.skipT+=dt;
    if(S.skipT>0.7){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); return; }
  } else S.skipT=Math.max(0,S.skipT-dt*2);
  S.szeneT+=dt;
  if(S.szeneT>=S.szenen[S.szene].d){
    S.szene++; S.szeneT=0;
    if(S.szene>=S.szenen.length){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); }
  }
}
