/* ============================================================================
   NACHTSCHICHT - LEVEL 2: BEI MORITZ - level2/logik.js
   Logik: Musik, Zustand S, neuesSpiel, Eingabe, Intro, update, Suchen, Schenken, Reden, Kampf, Szenen, Mitnehmen, Cutscene.
   Teil von level2.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   neuesSpiel() wird im Zustands-Abschnitt einmal aufgerufen (wie zuvor); es braucht nur Engine, tune.js und daten.js.
   ========================================================================== */

/* Musik: Song "moritz" (nacht/songs.js). Die Spannung steigt mit den erledigten
   Aufgaben, der Tuerkampf spielt den Abschnitt "kampf", danach geht es zurueck
   in die Folge. Pause, Handy und Kapitelkarte daempfen die Musik. */
let musikDaempf=null;   // zuletzt gesetzter Daempfzustand (nur bei Aenderung an MUSIK geben)
function musik(){
  if(typeof MUSIK==='undefined') return;
  MUSIK.spiele('moritz');
  MUSIK.spannung(erledigtAnteil());
  MUSIK.abschnitt(S.modus==='kampf'?'kampf':null);
  const an=S.modus==='pause'||!!(window.HANDY&&window.HANDY.offen)||
    (typeof kapitelAktiv==='function'&&!!kapitelAktiv());
  if(an!==musikDaempf){ musikDaempf=an; MUSIK.daempfen(an); }
  /* Scheitern: einmal den Fehlschlag-Stinger (der Sieg kommt aus levelGeschafft). */
  if(S.modus==='ende'&&!S.gewonnen&&!S.failTon){ S.failTon=true; MUSIK.stinger('fail'); }
}

const SAFT_OK=()=>typeof SAFT!=='undefined';
const schirmX=wx=>Math.round(wx-S.kamX);

/* ==========================================================================
   ZUSTAND
   ========================================================================== */
let S={};
function neuesSpiel(){
  S={
    modus:'titel', t:0, zeit:0,
    x:40, y:BODEN, vx:0, vy:0, amBoden:true, letzterBoden:0, blick:1, gehPhase:0, schritte:0,
    tiefe:0.5, vt:0, mitnehmen:null,
    kamX:0, hp:lebenMax(),
    pegel:0, minute:TUNE.startMinute,
    inventar:{}, erledigt:{}, durchsucht:{},
    reden:null, redeZeile:0, redeT:0,
    meldung:'', meldungT:0, hinweis:'', hinweisT:0,
    suchT:0, suchZiel:null,
    blitz:0,
    szene:0, szeneT:0, skipT:0,
    gegner:null, gewonnen:false, faenger:'',
    mitnehmenOffen:false, anlauf:false, kampfWartet:false,
    kartons:false, kartonT:0,
    /* neu in diesem Level */
    striche:{},            // Durchstreich-Zeit je erledigter Aufgabe (s seit Erledigung)
    fehl:0,                // Fehlgriffe beim Suchen (Rang)
    schenk:null,           // laufendes Einschenken {f, ding}
    mut:0,                 // Mut aus PERFEKT-Schenks (nur im Endbild)
    schenkHinweis:false,   // die Erklaerung zum Einschenken kam schon
    failTon:false,         // der Fehlschlag-Stinger lief schon
  };
  if(typeof WERTUNG!=='undefined') WERTUNG.reset();
  if(typeof SAFT!=='undefined'&&SAFT.leeren) SAFT.leeren();
  PLAUSCH.lade(PLAUSCH_ZEILEN);
  PLAUSCH.y=IS_TOUCH?66:H-11;   // frei von Hinweiszeilen bzw. Aufgabenliste (sechs Zeilen)
  /* Jacke und Ausweis liegen jede Runde woanders.
     Das Sofa faellt bewusst raus - dort liegt der Schlaefer, und bei
     gleichem Abstand gewinnt die Person. Ein Fund dort waere nicht
     erreichbar. */
  const belegt=LEUTE.map(l=>l.x);
  const versteckbar=DINGE.filter(d=>
    ['tisch','schrank','regal','bett','box','spuele'].includes(d.art) &&
    !belegt.some(px=>Math.abs(px-(d.x+6))<TUNE.reichweite));
  const mischen=[...versteckbar].sort(()=>Math.random()-0.5);
  S.jackeBei=mischen[0].art;
  S.ausweisBei=mischen[1].art;
  S.kamX=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2));
}
neuesSpiel();

/* Die Tiefe entscheidet nacht/welt.js (TIEFE_PRO_SEITE). Der vierte
   Wert ist die Bodenlinie fuer den flachen Fall. */
setzeTiefenband(TUNE.tiefeHinten,TUNE.tiefeVorne,TUNE.tiefeWelt,BODEN);
/* Die Leute verteilen sich in der Tiefe, sonst steht die Wohnung wieder
   auf einer Linie. */
LEUTE.forEach((l,i)=>{ l.t=[0.25,0.62,0.8,0.4][i%4]; });


const BEST_KEY='nachtschicht.bestzeit2';
const ladeBest=()=>ladeBestN(2);
const tempoBonus=()=>ladeCrew().includes('MAX FERDI')?1.15:1;
/* Der Pegel ist levelübergreifend - siehe TUNE-Kommentar "bleibt dir erhalten".
   Level 2 startet immer bei 0 (hier faengt das Trinken erst an), speichert aber
   den Endwert fuer Level 3 und alles danach. */


/* ==========================================================================
   EINGABE
   ========================================================================== */

let linksAn=false, rechtsAn=false, sprungAn=false, aktionGehalten=false;
let hochAn=false, runterAn=false;
let sprungPuffer=[], aktionPuffer=[];

function druckSprung(){
  ensureAudio();
  if(erzaehlTaste()) return;
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){ neuesSpiel(); return; }
  if(S.modus==='pause'){ S.modus='spiel'; return; }
  if(S.modus==='cutscene') return;
  sprungPuffer.push(S.t); sprungAn=true;
}
function druckAktion(){
  if(erzaehlTaste()) return;
  if(typeof gespraechAktiv==='function'&&gespraechAktiv()){ ensureAudio(); gespraechBestaetigen(); return; }
  ensureAudio();
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){ if(S.gewonnen){ location.href='karte.html?nach=2'; return; } if(S.kampfVerloren){ nochmalTuer(); return; } neuesSpiel(); return; }
  if(S.modus==='cutscene'){ S.szeneT+=99; return; }
  if(S.modus==='pause'){ S.modus='spiel'; return; }
  aktionPuffer.push(S.t);
}
/* Was P in diesem Level heisst. nacht/eingabe.js ruft es auf. */
const pauseTaste=pauseTasteSpiel;   // gemeinsame Fassung aus nacht/hud.js

addEventListener('keydown',e=>{
  if(keys[e.code]) return; keys[e.code]=true;
  if(['ArrowLeft','KeyA'].includes(e.code)){ e.preventDefault(); linksAn=true; }
  if(['ArrowRight','KeyD'].includes(e.code)){ e.preventDefault(); rechtsAn=true; }
  if(['ArrowUp','KeyW'].includes(e.code)){ e.preventDefault(); hochAn=true; }
  if(['ArrowDown','KeyS'].includes(e.code)){ e.preventDefault(); runterAn=true; }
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
  { d:2.4, txt:'21:10. BEI MORITZ.' },
  { d:2.4, txt:'DER BUS FAEHRT UM 22:00.' },
  { d:2.6, txt:'DIE JUNGS SITZEN SEIT ZWEI STUNDEN HIER.' },
  { d:2.6, txt:'UND KEINER MACHT ANSTALTEN LOSZUGEHEN.' },
  { d:2.6, txt:'ALSO MACHST DU ES.' },
];
function starte(){ neuesSpiel(); S.modus='intro'; S.szene=0; S.szeneT=0; piep(330,.1,'sine',.04); }
/* Was dieses Level selbst entscheidet, faengt in diesem Level bei null an.
   Die Crew raeumen wir nicht ab - wer vor Level 2 schon jemanden dabeihat,
   behaelt ihn. */
function wohnungZuruecksetzen(){
  ['gruppeGross','gruppeKlein','moritzKartonGesehen'].forEach(f=>setzeFlag(f,false));
}
function starteLevel(){ S.modus='spiel'; wohnungZuruecksetzen();
  /* Erst die Kapitelkarte (Haken in update/draw), dann die Wahl - sie
     entscheidet, welche Aufgaben ueberhaupt noch anstehen (aktiveAufgaben).
     Die Wahl startet erst, wenn die Karte weg ist, sonst waere sie dahinter
     schon antippbar (am Handy ist sie ein HTML-Feld). */
  kapitelZeigen(2);
  S.mitnehmenOffen=true;
}
function mitnehmenStarten(){
  S.mitnehmenOffen=false;
  starteGespraech(MITNEHMEN,'start',()=>{
    zeigeHinweis('KRIEG DIE JUNGS AUS DER WOHNUNG',3);
    hilfeTipp('liste','DEINE AUFGABEN STEHEN OBEN LINKS','DEINE AUFGABEN STEHEN OBEN LINKS'); HILFE.ziel('JACKE, AUSWEIS, JUNGS - DANN RAUS');
    /* Im Flur klimpert der Schluessel aus Level 1. */
    if(hatDing('SCHLUESSEL')) meldung('DER SCHULSCHLUESSEL KLIMPERT IN DER TASCHE.',2.4);
    piep(660,.08); setTimeout(()=>piep(990,.12),90);
  });
}
const INTRO_SKIP=0.5;   // so lange halten, dann ist das Intro vorbei
function intro(dt){ S.szeneT+=dt;
  /* Halten ueberspringt das ganze Intro, Tippen eine Szene. */
  if(aktionGehalten){ S.skipT=(S.skipT||0)+dt; if(S.skipT>INTRO_SKIP){ starteLevel(); return; } }
  else S.skipT=Math.max(0,(S.skipT||0)-dt*2);
  if(S.szeneT>=INTRO[S.szene].d){ S.szene++; S.szeneT=0;
    if(S.szene>=INTRO.length) starteLevel(); else piep(440,.05,'sine',.03); } }

function pruefeBlackout(){
  if(S.pegel<TUNE.blackoutBei||S.modus==='ende') return false;
  S.modus='ende'; S.gewonnen=false;
  S.faenger='BLACKOUT. AUF MORITZ SOFA.'; SFX.aua();
  if(SAFT_OK()) SAFT.schaden(1);
  return true;
}
const alleFertig=()=>aktiveAufgaben().every(a=>S.erledigt[a.id]);

/* ==========================================================================
   AKTUALISIEREN
   ========================================================================== */
function update(dt){
  if(erzaehlTakt(dt)) return;
  PLAUSCH.sperre=!!S.reden;
  if(S.mitnehmenOffen&&S.modus==='spiel') mitnehmenStarten();
  S.t+=dt; musik();
  for(const k in S.striche) S.striche[k]+=dt;
  S.blitz=Math.max(0,S.blitz-dt*2.2);
  if(S.hinweisT>0) S.hinweisT-=dt;
  if(S.meldungT>0) S.meldungT-=dt;
  if(S.modus==='pause'||S.modus==='titel') return;
  if(S.modus==='intro'){ intro(dt); return; }
  if(gespraechAktiv()){ gespraechTakt(dt); aktionPuffer.length=0; return; }
  if(S.modus==='cutscene'){ cutscene(dt); kamera(dt); return; }
  if(S.modus==='ende'){ return; }

  S.zeit+=dt;
  const spanne=TUNE.endMinute-TUNE.startMinute;
  S.minute=TUNE.startMinute+Math.min(spanne,S.zeit/TUNE.levelSekunden*spanne);
  if(S.minute>=TUNE.endMinute){ S.modus='ende'; S.gewonnen=false;
    S.faenger='DER BUS IST WEG'; SFX.aua(); return; }

  /* Pegel baut sich sehr langsam ab */
  if(pruefeBlackout()) return;
  if(S.pegel>0) S.pegel=Math.max(0,S.pegel-TUNE.pegelAbbau*dt);
  if(S.modus==='spiel'){ const az=aktionsZiel(); if(az&&az.ding&&az.ding.art==='getraenk') hilfeTipp('schenken','E HALTEN, IM GRUENEN LOSLASSEN','SCHENKEN HALTEN, IM GRUENEN LOSLASSEN'); }
  if(S.pegel>70) hilfeTipp('pegel-langsam','ZU VIEL: DU WIRST LANGSAM','ZU VIEL: DU WIRST LANGSAM');
  if(S.modus==='spiel'&&alleFertig()) HILFE.ziel('ALLE BEREIT: TUER GANZ LINKS');

  if(S.modus==='kampf'){ kampf(dt); kamera(dt); return; }

  /* --- Gespraech laeuft --- */
  if(S.reden){
    S.redeT+=dt;
    while(aktionPuffer.length){ aktionPuffer.shift(); naechsteZeile(); }
    kamera(dt); return;
  }

  /* --- Einschenken: solange E gehalten wird, steht man am Glas --- */
  if(S.schenk){ schenkTakt(dt); kamera(dt); return; }

  /* --- Bewegung --- */
  const richtung=(rechtsAn?1:0)-(linksAn?1:0);
  if(richtung) S.blick=richtung;
  const langsam = S.pegel>TUNE.langsamAb ? 1-(S.pegel-TUNE.langsamAb)/100 : 1;
  const hoechst = TUNE.gehTempo*tempoBonus()*langsam;
  const kontrolle = S.amBoden?1:TUNE.luftKontrolle;
  if(richtung){
    S.vx+=richtung*TUNE.beschleunigung*kontrolle*dt;
    if(Math.abs(S.vx)>hoechst) S.vx=hoechst*Math.sign(S.vx);
  } else {
    const brems=TUNE.bremsung*kontrolle*dt;
    S.vx=Math.abs(S.vx)<=brems?0:S.vx-Math.sign(S.vx)*brems;
  }
  /* Tiefe. Ausgeschrieben statt bewegeTiefe(S,...), weil S.t hier die
     Spielzeit ist - der Engine-Aufruf wuerde sie ueberschreiben. */
  {
    const rt=tiefeAn()?((runterAn?1:0)-(hochAn?1:0)):0;
    const zielVt=rt*TUNE.tiefeTempo;
    S.vt += (zielVt-S.vt)*Math.min(1,14*dt);
    S.tiefe = Math.max(0,Math.min(1,S.tiefe+S.vt*dt));
  }
  S.x+=S.vx*dt;
  S.x=Math.max(14,Math.min(LEVEL_B-14,S.x));

  /* Auch Tiefe bewegt die Beine - siehe tempo2D in welt.js. */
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
  if(S.y>=BODEN){ S.y=BODEN;
    if(!S.amBoden){ SFX.landen(); if(SAFT_OK()) SAFT.landung(schirmX(S.x),BODEN-2,0.4); }
    S.vy=0; S.amBoden=true; S.letzterBoden=S.t; } else S.amBoden=false;

  /* --- Suchen laeuft --- */
  if(S.suchT>0){
    S.suchT-=dt;
    if(S.suchT<=0) suchErgebnis();
    kamera(dt); return;
  }

  /* Moritz' zweite Zeile zu den Kartons, 15 s nach dem Fund. */
  if(S.kartonT>0){ S.kartonT-=dt; if(S.kartonT<=0) PLAUSCH.ausloeser('kartonNach'); }
  /* Anlauf 1: kurz vor der Tuer, wenn alle bereit sind. */
  if(!S.anlauf&&alleFertig()&&S.x<100){ S.anlauf=true; PLAUSCH.jetzt=null; PLAUSCH.warte=[]; PLAUSCH.ausloeser('tuer'); }
  if(S.kampfWartet&&!anlaufOffen()){ S.kampfWartet=false; starteKampf(); return; }

  /* --- Aktion --- */
  while(aktionPuffer.length){
    aktionPuffer.shift();
    const z=aktionsZiel();
    if(z.person) rede(z.person);
    else if(z.ding) benutze(z.ding);
    else if(S.x<60&&alleFertig()){ if(anlaufOffen()) S.kampfWartet=true; else { starteKampf(); return; } }
    else if(S.x<60) { meldung('NICHT OHNE DIE JUNGS'); SFX.nichts(); }
  }
  kamera(dt);
}

/* Das Naehere gewinnt. Haetten Personen immer Vorrang, waeren Moebel
   direkt neben jemandem gar nicht erreichbar - genau so war das Bett
   neben Moritz unbenutzbar und der Ausweis unauffindbar. Gemeinsam fuer
   die Aktion und fuer die Knopfaufschrift am Handy (mobilKontext). */
function aktionsZiel(){
  let person=null, dPerson=1e9;
  for(const l of LEUTE){
    /* Wer in einer anderen Tiefe steht, ist nicht in Reichweite -
       man muss zu den Leuten hin, nicht nur an ihnen vorbei. */
    if(!tiefeNah(l.t||0.5,S.tiefe)) continue;
    const d=Math.abs(l.x-S.x);
    if(d<TUNE.reichweite&&d<dPerson){ person=l; dPerson=d; } }
  let ding=null, dDing=1e9;
  for(const d0 of DINGE){ const d=Math.abs(d0.x+6-S.x);
    if(d<TUNE.reichweite&&d<dDing){ ding=d0; dDing=d; } }
  if(person&&(!ding||dPerson<=dDing)) return {person};
  if(ding) return {ding};
  return {};
}
/* Laeuft die Zeile 'DU, ICH MUSS DIR WAS...' / '*ES KLINGELT*' noch? */
function anlaufOffen(){
  if(!S.anlauf) return false;
  const j=PLAUSCH.jetzt;
  if(j&&(j.text==='*ES KLINGELT*'||j.text==='DU, ICH MUSS DIR WAS...')) return true;
  return PLAUSCH.warte.some(z=>z.ausloeser==='tuer');
}

/* Knopfaufschriften am Handy. Reihenfolge wie in der Aktionsaufloesung. */
function mobilKontext(){
  const k=(typeof erzaehlKontext==='function')?erzaehlKontext():null; if(k) return k;
  if(S.modus==='titel')    return {aktion:'START',  zwei:null};
  if(S.modus==='intro')    return {aktion:'WEITER', zwei:null};
  if(S.modus==='cutscene') return {aktion:'WEITER', zwei:null};
  if(S.modus==='ende')     return S.gewonnen?{aktion:'WEITER',zwei:null}:(S.kampfVerloren?{aktion:'AN DER TUER',zwei:'VON VORN'}:{aktion:'NOCHMAL',zwei:null});
  if(S.modus==='pause')    return {aktion:'WEITER', zwei:null};
  if(S.modus==='kampf')    return {aktion:'KONTER', zwei:null};
  if(S.reden)              return {aktion:'WEITER', zwei:null};
  if(S.suchT>0)            return {aktion:null,     zwei:null};
  if(S.schenk)             return {aktion:'HALTEN', zwei:null};
  const z=aktionsZiel();
  if(z.person) return {aktion:'REDEN', zwei:null};
  if(z.ding){
    const a=z.ding.art; let was='SUCHEN';
    if(a==='getraenk') was='SCHENKEN';
    else if(a==='anlage') was=S.erledigt.musik?'LEER':'LAUTER';
    else if(a==='kuehl') was=S.inventar.dose?'LEER':'NEHMEN';
    else if(a==='spiegel') was='SPIEGEL';
    else if(a==='kartons') was=S.kartons?'LEER':'KARTONS';
    else if(a==='pinnwand') was=MOMENT.hat(2)?'LEER':'FOTO';
    else if(S.durchsucht[a]) was='LEER';
    return {aktion:was, zwei:null};
  }
  if(S.x<60) return {aktion:alleFertig()?'RAUS':'ZU', zwei:null};
  return {aktion:null, zwei:null};
}

/* ---- Dinge benutzen ---- */
function benutze(d){
  if(d.art==='getraenk'){
    if(S.schenk) return;
    startSchenk(d);
    return;
  }
  if(d.art==='anlage'){
    if(S.erledigt.musik){ meldung('LAEUFT SCHON',1); SFX.nichts(); return; }
    erledige('musik'); SFX.fund(); S.blitz=.3;
    meldung('JETZT LAUTER. DER NACHBAR KLOPFT.',2);
    if(SAFT_OK()) SAFT.fund(schirmX(d.x+6),BODEN-24,'LAUTER');
    return;
  }
  if(d.art==='kuehl'){
    if(S.inventar.dose){ meldung('HAST SCHON EINE',1); SFX.nichts(); return; }
    S.inventar.dose=true; SFX.fund(); S.blitz=.4;
    meldung('ENERGYDRINK EINGESTECKT',1.8);
    zeigeHinweis('DAMIT KRIEGST DU FINN WACH',3);
    return;
  }
  if(d.art==='spiegel'){
    meldung((S.pegel>=TUNE.mutAb||S.mut>=TUNE.davidMut)?'DU SIEHST GUT AUS':'GEHT SO',1.4); SFX.reden(); return;
  }
  if(d.art==='kartons'){
    if(S.kartons){ meldung('NUR ZEUG.',1); SFX.nichts(); return; }
    S.vx=0; SFX.reden();
    starteGespraech(KARTONS,'start',()=>{
      S.kartons=true;
      if(flag('moritzKartonGesehen')) S.kartonT=15;
    });
    return;
  }
  if(d.art==='pinnwand'){
    if(MOMENT.fund(2)){ SFX.fund(); S.vx=0; }
    else { meldung('NUR NOCH EIN LOCH IM KORK.',1.4); SFX.nichts(); }
    return;
  }
  if(S.durchsucht[d.art]){ S.fehl++; if(S.fehl>=2) hilfeTipp('fehlgriff','JEDER FEHLGRIFF KOSTET RANG','JEDER FEHLGRIFF KOSTET RANG'); meldung('SCHON DURCHSUCHT',1); SFX.nichts(); return; }
  S.suchT=TUNE.suchDauer; S.suchZiel=d; rauschen(.12,.03);
}
function suchErgebnis(){
  const d=S.suchZiel; S.suchZiel=null;
  S.durchsucht[d.art]=true;
  if(d.art===S.jackeBei&&!S.inventar.jacke){
    S.inventar.jacke=true; SFX.fund(); S.blitz=.6;
    if(SAFT_OK()) SAFT.fund(schirmX(d.x+6),BODEN-14,'JACKE');
    meldung('DEINE JACKE',2); erledige('jacke'); SFX.erledigt(); return;
  }
  if(d.art===S.ausweisBei&&!S.inventar.ausweis){
    S.inventar.ausweis=true; SFX.fund(); S.blitz=.6;
    if(SAFT_OK()) SAFT.fund(schirmX(d.x+6),BODEN-14,'AUSWEIS');
    meldung('MORITZ AUSWEIS',2);
    zeigeHinweis('BRING IHN MORITZ',3); return;
  }
  S.fehl++;
  if(S.fehl>=2) hilfeTipp('fehlgriff','JEDER FEHLGRIFF KOSTET RANG','JEDER FEHLGRIFF KOSTET RANG');
  SFX.nichts(); meldung(pick(['NICHTS','NUR KRAM','LEER']),1);
}

/* ---- Einschenken (Mikrospiel an den Getraenken) ----
   E halten fuellt das Glas, der Balken steigt mit TUNE.schenkTempo je Sekunde.
   Loslassen unter der Zone: getrunken, Pegel je nach Fuellstand. In der Zone
   (TUNE.schenkZone) PERFEKT: halber Pegel-Zuwachs, dazu Mut. Drueber, oder
   wenn das Glas ganz voll ist: VERSCHUETTET, kein Pegel. */
function startSchenk(d){
  S.vx=0;
  S.schenk={f:0, ding:d};
  hilfeTipp('schenken','E HALTEN, IM GRUENEN LOSLASSEN','SCHENKEN HALTEN, IM GRUENEN LOSLASSEN');
}
function schenkTakt(dt){
  const s=S.schenk;
  if(aktionGehalten&&s.f<1){ s.f=Math.min(1,s.f+TUNE.schenkTempo*dt); return; }
  S.schenk=null;
  schenkEnde(s.f,s.ding);
}
function schenkEnde(f,d){
  const [lo,hi]=TUNE.schenkZone;
  const x=schirmX(d.x+6), y=BODEN-18;
  if(f>hi){
    meldung('VERSCHUETTET',1.4); SFX.nichts();
    if(SAFT_OK()) SAFT.teilchen('glas',x,y,6);
    return;
  }
  if(f>=lo){
    S.pegel=Math.min(TUNE.pegelMax,S.pegel+TUNE.proSchluck*TUNE.schenkPerfektAnteil);
    S.mut+=TUNE.schenkMut;
    SFX.fund(); meldung('PERFEKT. MUT +'+TUNE.schenkMut,1.6);
    if(typeof ERFOLG!=='undefined') ERFOLG.gib('l2_perfekt');
    if(SAFT_OK()){ SAFT.popup('PERFEKT',x,y,P.gold); SAFT.teilchen('stern',x,y,8); }
  } else if(f<0.05){
    meldung('DAS GLAS BLEIBT LEER',1); SFX.nichts(); return;
  } else {
    /* Halb voll: die Menge entspricht dem Fuellstand. */
    S.pegel=Math.min(TUNE.pegelMax,S.pegel+TUNE.proSchluck*f);
    SFX.schluck(); meldung(pick(['AUF EX','RUNTER DAMIT','NOCH EINEN']),1.2);
    if(SAFT_OK()) SAFT.teilchen('glas',x,y,3);
  }
  /* Sofort pruefen, siehe benutze() frueher: der Blackout darf nicht am Bildende verloren gehen. */
  pruefeBlackout();
}

/* ---- Reden ---- */
function rede(p){
  S.reden=p; S.redeZeile=0; S.redeT=0; S.vx=0; SFX.reden();
  /* Bedingungen pruefen */
  p._zeilen = p.zeilen;
  if(p.id==='moritz'&&S.inventar.ausweis&&!S.erledigt.ausweis){
    p._zeilen=['DU HAST IHN','ALTER DANKE',...p.danach];
    S.inventar.ausweis=false; SFX.erledigt();
    erledige('ausweis');
  } else if(p.id==='schlaefer'&&S.inventar.dose&&!S.erledigt.schlaefer){
    p._zeilen=['*DU HAELTST IHM DIE DOSE HIN*',...p.danach];
    S.inventar.dose=false; SFX.erledigt();
    erledige('schlaefer');
    if(SAFT_OK()) SAFT.erfolg(schirmX(p.x)+3,BODEN-30,'WACH');
    PLAUSCH.ausloeser('finnWach');
  } else if(p.id==='schlaefer'&&S.erledigt.schlaefer&&!S.erledigt.zudecken){
    p._zeilen=['*DU ZIEHST IHM DIE DECKE HOCH*','ZZZ... DANKE','...'];
    SFX.erledigt();
    erledige('zudecken');
  } else if(p.id==='telefon'&&!S.erledigt.telefon){
    if(S.pegel>=TUNE.mutAb||S.mut>=TUNE.davidMut){
      p._zeilen=['*DU NIMMST IHM EINFACH DAS HANDY AB*',...p.danach];
      SFX.erledigt();
      erledige('telefon');
      PLAUSCH.ausloeser('davidAb');
    } else {
      p._zeilen=[...p.zeilen,'(DU TRAUST DICH NICHT, IHN ZU UNTERBRECHEN)'];
      hilfeTipp('david-mut','ERST MUT ANTRINKEN - BIS ZUR GRUENEN MARKE','ERST MUT ANTRINKEN - BIS ZUR GRUENEN MARKE');
    }
  } else if(p.id==='moritz'&&S.erledigt.ausweis){
    p._zeilen=['ALLES KLAR BEI DIR','WIR KOENNEN'];
  }
  if(p.id==='schlaefer'&&!S.inventar.dose&&!S.erledigt.schlaefer) hilfeTipp('finn-dose','FINN BRAUCHT WAS AUS DEM KUEHLSCHRANK','FINN BRAUCHT WAS AUS DEM KUEHLSCHRANK');
}
function naechsteZeile(){
  const p=S.reden;
  S.redeZeile++;
  if(S.redeZeile>=p._zeilen.length){ S.reden=null; return; }
  SFX.reden();
}

/* ---- Kamera ---- */
function kamera(dt){
  const ziel=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2+S.blick*TUNE.blickVoraus));
  S.kamX+=(ziel-S.kamX)*Math.min(1,TUNE.kameraTraegheit*dt);
}

/* ==========================================================================
   DER KRACHER - erster Kampf im Spiel
   ========================================================================== */
/* Mehr Leben je nach Schwierigkeit. Funktion statt const: neuesSpiel() laeuft schon beim Laden. */
function lebenMax(){ return TUNE.leben+schwer().leben; }
/* Ausholzeit: Schwierigkeit (Gegner-Uhr) und das langsamere Lern-Ausholen. */
function windupJetzt(){ const g=S.gegner; let w=TUNE.gegnerWindup/schwer().gegner; if(g&&g.lern) w*=TUNE.lernWindupFaktor; return w; }
function starteKampf(){
  PLAUSCH.jetzt=null; PLAUSCH.warte=[];   // sonst bleibt eine Zeile im Kampf stehen
  S.modus='kampf';
  S.gegner={ x:S.x-70, hp:TUNE.gegnerTreffer, zustand:'komm', t:0, getroffen:0 };
  S.x=Math.max(80,S.x); S.vx=0;
  if(!hilfeTipp('konter-gold','WARTE BIS DER BALKEN GOLD IST - DANN E','WARTE BIS DER BALKEN GOLD IST - DANN KONTER',4)) zeigeHinweis(tasteText('E IM GOLD: KONTER','KONTER IM GOLD'),2.5);
  HILFE.ziel('KONTER IHN '+TUNE.gegnerTreffer+'-MAL');
  SFX.warn(); meldung('WER IST DAS DENN',2);
}
/* Checkpoint an der Tuer: nach einer Niederlage im Kampf geht es hier weiter. */
function nochmalTuer(){ S.kampfVerloren=false; S.hp=lebenMax(); S.faenger=''; S.gewonnen=false; aktionPuffer.length=0; starteKampf(); }
function kampf(dt){
  const g=S.gegner; g.t+=dt;
  const dist=S.x-g.x;
  if(g.zustand==='komm'){
    g.x+=Math.sign(dist)*70*dt;
    /* Puffer leeren wie in allen anderen Zustaenden. Fehlte das, blieb ein
       Druck aus dem Heranlaufen liegen und kontert im naechsten Bild von
       selbst - damit war Dauerdruecken die beste Taktik. */
    while(aktionPuffer.length) aktionPuffer.shift();
    if(Math.abs(dist)<22){ g.zustand='wind'; g.t=0; g.verpasst=false; g.lern=!S.lernGehabt&&HILFE.lernt('konter'); S.lernGehabt=true; SFX.warn(); }
  } else if(g.zustand==='wind'){
    const imFenster = g.t >= windupJetzt()*(1-TUNE.konterFenster);
    while(aktionPuffer.length){ aktionPuffer.shift();
      /* Ein Versuch pro Ausholen. Ohne diese Sperre haette Dauerdruecken
         irgendwann von selbst ins Fenster getroffen. */
      if(g.verpasst) break;
      if(!imFenster){
        hilfeTipp('konter-frueh','ZU FRUEH: WARTE, BIS DER BALKEN GOLD IST','ZU FRUEH: WARTE, BIS DER BALKEN GOLD IST');
        if(schwierigkeit()==='locker'){ meldung('NOCH WARTEN - BIS GOLD',1.1); break; }   // LOCKER: nachdruecken erlaubt
        g.verpasst=true; meldung('ZU FRUEH',1.1); break; }
      g.hp--; g.zustand='getroffen'; g.t=0; g.getroffen++;
      HILFE.zaehle('konter'); HILFE.zaehle('konter-jetzt');
      if(SAFT_OK()){ SAFT.treffer(schirmX(g.x+8),BODEN-22,-1,0.7); SAFT.trauma(5/12); }
      S.blitz=.5; SFX.klatsch();
      meldung(pick(['SITZT','KONTER','GENAU DA']),1.2);
      break; }
    if(g.zustand==='wind'&&g.t>=windupJetzt()){ g.zustand='schlag'; g.t=0;
      /* Treffer, wenn du nicht gekontert hast */
      S.hp--; S.blitz=.5; SFX.aua();
      if(SAFT_OK()){ SAFT.schaden(0.6); SAFT.trauma(6/12); }
      meldung('AUTSCH',1.4);
      if(S.hp<=0){ S.modus='ende'; S.gewonnen=false; S.faenger='ER HAT DICH RAUSGEWORFEN'; S.kampfVerloren=true;
        if(SAFT_OK()) SAFT.schaden(1); }
    }
  } else if(g.zustand==='schlag'){
    if(g.t>=TUNE.gegnerSchlag){ g.zustand='pause'; g.t=0; }
    while(aktionPuffer.length) aktionPuffer.shift();
  } else if(g.zustand==='getroffen'){
    g.x-=Math.sign(dist)*90*dt;
    if(g.t>=0.5){
      if(g.hp<=0){ starteCutscene(); return; }
      g.zustand='pause'; g.t=0;
    }
    while(aktionPuffer.length) aktionPuffer.shift();
  } else if(g.zustand==='pause'){
    if(g.t>=TUNE.gegnerPause){ g.zustand='komm'; g.t=0; }
    while(aktionPuffer.length) aktionPuffer.shift();
  }
}

/* ==========================================================================
   CUTSCENE
   ========================================================================== */
const SZENEN=[
  { d:1.2, txt:'' },
  { d:2.2, txt:'*DER TYP LIEGT IM FLUR*' },
  { d:2.2, txt:'MORITZ: WER WAR DAS UEBERHAUPT' },
  { d:2.0, txt:'DU: KEINE AHNUNG' },
  { d:2.2, txt:'MAX FERDI: BUS. JETZT.' },
  { d:1.2, txt:'' },
  { d:2.4, txt:'MORITZ: WARTE - MEIN TRIKOT' },
  { d:2.6, txt:'DU: DAS PASST DIR SEIT DER|SECHSTEN NICHT MEHR.' },
  { d:2.4, txt:'MORITZ: EBEN. DAS BRINGT GLUECK.' },
  { d:2.0, txt:'' },
  { d:2.8, txt:'MORITZ IST JETZT DABEI' },
  { d:2.8, txt:'MIT IHM LAEUFT ES BESSER MIT DEN CHAYAS' },
  { d:2.4, txt:'LEVEL 2 GESCHAFFT' },
];

/* ==========================================================================
   WER KOMMT MIT
   Die Entscheidung des Levels. Sie setzt die Crew fuer die ganze restliche
   Nacht und ein Flag, an dem Level 4 und Level 8 haengen.
   ========================================================================== */
const MITNEHMEN = {
  start:{ wer:'MAX FERDI', text:'Also. Wer kommt jetzt eigentlich mit?',
    wahl:[
      { txt:'Alle. Wir sind eine gruppe.',        tu:{ruf:+4}, geh:'alle' },
      { txt:'Nur wir zwei. Der rest ist zu drauf.', geh:'klein' },
      { txt:'Moritz und Finn. David bleibt am Telefon.', tu:{ruf:-4}, geh:'mittel' },
      { txt:'Ich kenn den Tuersteher. Alle rein.', probe:{ruf:65}, tu:{ruf:+5, mag:['MORITZ',+3]}, geh:'alle' },
      { txt:'Nur wir zwei. Ich steh dazu.', probe:{mut:50}, tu:{mag:['MORITZ',+5]}, geh:'klein' },
    ], zeit:10, standard:2 },

  alle:{ wer:'MAX FERDI', text:'Vier mann. Der tuersteher wird uns lieben.',
    tu:{flag:'gruppeGross', crew:'MORITZ', mut:6, mag:['MORITZ',6]},
    geh:'ende' },

  klein:{ wer:'MAX FERDI', text:'Auch gut. Kleiner faellt weniger auf.',
    tu:{flag:'gruppeKlein', crew:'MORITZ', ruf:-3, mag:['MORITZ',-4]},
    geh:'anlauf' },

  /* Anlauf 1 in der Langform; an der Tuer folgt nur noch das Klingeln. */
  anlauf:{ wer:'MORITZ', text:'Nur wir zwei? ...Okay. Ich muss dir eh was sagen.',
    geh:'ende' },

  mittel:{ wer:'MAX FERDI', text:'Passt. David telefoniert eh bis morgen frueh.',
    tu:{crew:'MORITZ', mag:['MORITZ',3]},
    geh:'ende' },

  ende:null,
};

/* Wer in der Gruppe landet, haengt an der Wahl von MITNEHMEN (ganz am
   Levelanfang, siehe starteLevel). MORITZ kommt immer mit - er ist der
   Grund, warum man ueberhaupt hier war. */
function fuehreCrewZusammen(){
  speichereCrew('MAX FERDI');
  speichereCrew('MORITZ');
  if(flag('gruppeGross')){
    speichereCrew('FINN');
    speichereCrew('DAVID');
  } else if(!flag('gruppeKlein')){
    speichereCrew('FINN');
  }
}

function starteCutscene(){
  /* Die Wahl ist schon am Levelanfang gefallen (MITNEHMEN in starteLevel) -
     hier nur noch zusammenfuehren und die Szene starten. */
  S.gegner=null; SFX.sieg();
  fuehreCrewZusammen();
  S.modus='cutscene'; S.szene=0; S.szeneT=0; S.skipT=0;
}
function levelGeschafft(){
  /* Die Crew steht schon aus der Entscheidung, siehe fuehreCrewZusammen. */
  speichereCrew('MORITZ');
  const best=ladeBest();
  if(best===null||S.zeit<best){ S.neueBestzeit=true;
    try{ localStorage.setItem(BEST_KEY,String(S.zeit)); }catch(e){} }
  /* Der Pegel bleibt erhalten - Level 3 liest ihn als Startwert.
     Siehe speicherePegel in nacht/stand.js. */
  speicherePegel(S.pegel);
  if(typeof MUSIK!=='undefined') MUSIK.stinger('sieg');
  if(SAFT_OK()) SAFT.fund(W/2,40,'GESCHAFFT');
  /* Rang: vier Kriterien, je linear zwischen schlecht und gut (TUNE.rang). */
  const r=rangDaten();
  if(typeof WERTUNG!=='undefined'){
    try{ WERTUNG.abschluss(2,r.punkte,r.zeilen); }catch(e){}
  }
}
/* Der Rang: je Kriterium ein Anteil von 0..1, der auf die Punkte gerechnet wird.
   Die Zeilen sind gerundet, damit die Summe in der Tafel stimmt. */
function rangDaten(){
  const R=TUNE.rang;
  const teil=(wert,gut,schlecht,max)=>{
    const f=(wert-schlecht)/((gut-schlecht)||1);
    return Math.round(max*Math.max(0,Math.min(1,f)));
  };
  const minuten=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
  const versteckt=VERSTECKT.filter(v=>S.erledigt[v.id]).length;
  const kassiert=lebenMax()-S.hp;
  const zeilen=[
    {name:'ZEIT',      wert:minuten+':'+String(sek).padStart(2,'0'), pkt:teil(S.zeit,R.zeitGut,R.zeitSchlecht,30)},
    {name:'FEHLGRIFF', wert:String(S.fehl),                          pkt:teil(S.fehl,R.fehlGut,R.fehlSchlecht,30)},
    {name:'VERSTECKT', wert:versteckt+'/'+VERSTECKT.length,          pkt:teil(versteckt,R.versteckGut,R.versteckSchlecht,15)},
    {name:'KASSIERT',  wert:String(kassiert),                        pkt:teil(kassiert,R.kassiertGut,R.kassiertSchlecht,25)},
  ];
  const punkte=zeilen.reduce((s,z)=>s+z.pkt,0);
  return {punkte:Math.max(0,Math.min(100,punkte)), zeilen};
}
function cutscene(dt){
  if(aktionGehalten){ S.skipT+=dt;
    if(S.skipT>0.7){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); return; }
  } else S.skipT=Math.max(0,S.skipT-dt*2);
  S.szeneT+=dt;
  if(S.szeneT>=SZENEN[S.szene].d){
    S.szene++; S.szeneT=0;
    if(S.szene>=SZENEN.length){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); }
  }
}

