/* ============================================================================
   NACHTSCHICHT - LEVEL 6: AFTERHOUR - level6/logik.js
   Logik: Zustand S, neuesSpiel, Eingabe, Intro, update, Ziel, Ende.
   Teil von level6.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   ========================================================================== */
/* ==========================================================================
   ZUSTAND
   ========================================================================== */


/* SAFT nur, wenn die Engine geladen ist (Fehlerfall, Testlauf). */
const saft=f=>{ if(typeof SAFT!=='undefined') f(SAFT); };

const BEST_KEY='nachtschicht.bestzeit6';
const ladeBest=()=>ladeBestN(6);
/* Der Pegel ist levelübergreifend. Hier LESEN wir ihn als Startwert -
   nach Level 2 und 5 ist er wahrscheinlich hoch, und das ist die Ausrede
   fuer die ganze Verzerrung in diesem Level. */


let S={};
function neuesSpiel(){
  if(typeof GESPR!=='undefined') GESPR=null;
  S={
    modus:'titel', t:0, zeit:0,
    x:30, y:BODEN, vx:0, vy:0, amBoden:true, letzterBoden:0, blick:1, gehPhase:0, schritte:0,
    tiefe:0.5, vt:0,
    kondition:Math.max(35,wert('kondition')), ruht:null, sofa:SOFAS[0],
    weggeknickt:0, schwarzT:0, geredetMit:{}, schleifen:0,
    kamX:0,
    pegel: ladePegel(),
    erledigt:{}, durchsucht:{},
    reden:null, redeZeile:0, redeT:0,
    meldung:'', meldungT:0, hinweis:'', hinweisT:0,
    suchT:0, suchZiel:null,
    blitz:0, lichtGef:{}, schwebeGezeigt:false, musikAb:null,
    szene:0, szeneT:0, skipT:0,
    gewonnen:false, faenger:'', wiederholungGezeigt:false, neueBestzeit:false,
  };
  if(typeof WERTUNG!=='undefined') WERTUNG.reset();
  PLAUSCH.lade(PLAUSCH_ZEILEN);
  PLAUSCH.y=IS_TOUCH?56:H-11;   // frei von Meldung, Hinweis und Aufgabenliste
  S.kamX=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2));
}
neuesSpiel();

/* Die Tiefe entscheidet nacht/welt.js (TIEFE_PRO_SEITE). Der vierte
   Wert ist die Bodenlinie fuer den flachen Fall. */
setzeTiefenband(TUNE.tiefeHinten,TUNE.tiefeVorne,TUNE.tiefeWelt,BODEN);

/* Zwei Hilfs-Canvas fuer die Verzerrung:
   warpCV  - die Szene dieses Bildes, unverzerrt gezeichnet
   trailCV - ein Ringspeicher, der leicht nachzieht (das Echo/Nachbild) */
let warpCV=null, warpCtx=null;
function sicherWarp(){ if(!warpCV||warpCV.width!==W||warpCV.height!==H){ [warpCV,warpCtx]=leinwand(W,H); } }
let trailCV=null, trailCtx=null;
function sicherTrail(reset){
  if(!trailCV||trailCV.width!==W||trailCV.height!==H){ [trailCV,trailCtx]=leinwand(W,H); reset=true; }
  if(reset){ trailCtx.fillStyle=P.ink; trailCtx.fillRect(0,0,W,H); }
}

/* ==========================================================================
   EINGABE
   ========================================================================== */

let hochAn=false, runterAn=false;
let linksAn=false, rechtsAn=false, sprungAn=false, aktionGehalten=false;
let sprungPuffer=[], aktionPuffer=[];

function druckSprung(){
  ensureAudio();
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){ if(S.gewonnen){ location.href='karte.html?nach=6'; return; } neuesSpiel(); return; }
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
  if(S.modus==='ende'){ if(S.gewonnen){ location.href='karte.html?nach=6'; return; } neuesSpiel(); return; }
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
  { d:2.4, txt:'TIEF IN DER NACHT.' },
  { d:2.4, txt:'DER CLUB IST VORBEI. IRGENDWIE.' },
  { d:2.6, txt:'DEIN KOPF DREHT SICH.' },
  { d:2.6, txt:'UND PLOETZLICH: FLURE.' },
  { d:2.8, txt:'DIE SCHULE. SCHON WIEDER.' },
  { d:2.6, txt:'DAS KANN NICHT SEIN. ODER?' },
];
function starte(){ neuesSpiel();
  /* Entscheidungen dieses Levels gelten nur fuer diesen Versuch. */
  ['schluesselVersprochen','moritzGeheimnis'].forEach(f=>setzeFlag(f,false));
  kapitelZeigen(6); S.modus='intro'; S.szene=0; S.szeneT=0; sicherTrail(true); piep(300,.12,'sine',.035); }
function starteLevel(){ S.modus='spiel'; zeigeHinweis('FIND DEINE ERINNERUNGEN. BLEIB WACH. SOFAS HELFEN.',4);
  if(typeof HILFE!=='undefined'&&HILFE) HILFE.ziel('ERINNERUNGEN: RAUM 101, CHEMIE, BIBLIOTHEK');
  piep(600,.09,'sine'); setTimeout(()=>piep(900,.13,'sine'),90); }
const INTRO_SKIP=0.5;   // so lange halten, dann ist das Intro vorbei
function intro(dt){ S.szeneT+=dt;
  /* Halten ueberspringt das ganze Intro, Tippen eine Szene. Level 1 hat
     sieben Szenen - beim zweiten Durchlauf war das siebenmal tippen. */
  if(aktionGehalten){ S.skipT=(S.skipT||0)+dt; if(S.skipT>INTRO_SKIP){ starteLevel(); return; } }
  else S.skipT=Math.max(0,(S.skipT||0)-dt*2);
  if(S.szeneT>=INTRO[S.szene].d){ S.szene++; S.szeneT=0;
    if(S.szene>=INTRO.length) starteLevel(); else piep(420,.05,'sine',.025); } }


/* ==========================================================================
   AKTUALISIEREN
   ========================================================================== */
function update(dt){
  PLAUSCH.sperre=S.modus!=='spiel'||gespraechAktiv();
  if(erzaehlTakt(dt)) return;
  S.t+=dt; musik();
  S.blitz=Math.max(0,S.blitz-dt*2.2);
  if(S.hinweisT>0) S.hinweisT-=dt;
  if(S.meldungT>0) S.meldungT-=dt;
  if(S.modus==='pause'||S.modus==='titel') return;
  if(S.modus==='intro'){ intro(dt); return; }
  if(gespraechAktiv()){ gespraechTakt(dt); aktionPuffer.length=0; return; }
  if(S.modus==='cutscene'){ cutscene(dt); kamera(dt); return; }
  if(S.modus==='ende'){ return; }
  if(S.modus==='schwarz'){ S.schwarzT+=dt; if(S.schwarzT>2.2) aufwachen(); return; }

  S.zeit+=dt;
  if(S.pegel>0) S.pegel=Math.max(0,S.pegel-TUNE.pegelAbbauProSek*dt);

  /* --- Erschoepfung --- */
  if(S.ruht){
    S.kondition=Math.min(100,S.kondition+TUNE.sofaErholung*dt);
    if(linksAn||rechtsAn||hochAn||runterAn||S.kondition>=100){
      S.ruht=null; meldung(S.kondition>=100?'AUSGERUHT':'AUFGESTANDEN',1);
    }
    if(aktionPuffer.length){ aktionPuffer.length=0; S.ruht=null; meldung('AUFGESTANDEN',1); }
    kamera(dt); return;
  }
  const renntAnteil=Math.min(1,Math.abs(S.vx)/TUNE.gehTempo);
  if(!(S.suchT>0)){ S.kondition-=(TUNE.konditionAbbau+TUNE.konditionPegel*S.pegel/100
               +TUNE.konditionRennen*renntAnteil)*schwer().muede*dt;
  if(S.kondition<=0){ S.kondition=0; wegknicken(); return; }
  if(S.kondition<50) hilfeTipp('muede','MUEDE? AM SOFA {E} DRUECKEN: HINLEGEN','MUEDE? AM SOFA {E} ANTIPPEN: HINLEGEN');
  }

  const ort=ortBei(S.x);
  if(ort&&ort.wiederholt&&!S.wiederholungGezeigt){
    S.wiederholungGezeigt=true; zeigeHinweis('DIESEN RAUM GAB ES SCHON EINMAL',3);
  }

  /* --- Bewegung --- */
  const richtung=(rechtsAn?1:0)-(linksAn?1:0);
  if(richtung) S.blick=richtung;
  const langsam = (S.pegel>TUNE.langsamAb ? 1-(S.pegel-TUNE.langsamAb)/100 : 1)
                * (S.kondition<TUNE.schwereAb ? 0.55+0.45*S.kondition/TUNE.schwereAb : 1);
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
  /* Tiefe ausgeschrieben - S.t ist die Spielzeit (siehe WEITER.md). */
  const rt=tiefeAn()?((runterAn?1:0)-(hochAn?1:0)):0;
  S.vt+=(rt*TUNE.tiefeTempo*langsam-S.vt)*Math.min(1,14*dt);
  S.tiefe=Math.max(0,Math.min(1,S.tiefe+S.vt*dt));

  /* --- Die Schleife im Raum 101 --- */
  if(S.x>SCHLEIFE.x&&S.x<SCHLEIFE.x+12&&!S.erledigt[SCHLEIFE.braucht]){
    S.x=SCHLEIFE.zurueck; S.kamX=Math.max(0,S.x-W/2); S.schleifen++; S.blitz=.4;
    SFX.nichts();
    saft(s=>s.treffer(S.x-S.kamX,BODEN-8,-1,0.5));
    meldung(S.schleifen===1?'ERST DIE ERINNERUNG IM CHEMIERAUM':
            S.schleifen===2?'SCHON WIEDER RAUM 101':'WAS IST IM CHEMIERAUM PASSIERT?',2.4);
  }

  if(S.amBoden&&tempo2D(S.vx,S.vt)>12){
    S.gehPhase+=tempo2D(S.vx,S.vt)*dt*.09;
    const n=Math.floor(S.gehPhase);
    if(n!==S.schritte){ S.schritte=n; if(n%2===0) SFX.schritt(); }
  }
  while(sprungPuffer.length){
    const t0=sprungPuffer.shift();
    if(S.t-t0>TUNE.puffermMs/1000) continue;
    if(S.amBoden||(S.t-S.letzterBoden)<TUNE.coyoteMs/1000){
      S.vy=TUNE.sprungKraft; S.amBoden=false; SFX.sprung();
      if(!S.schwebeGezeigt){ S.schwebeGezeigt=true; zeigeHinweis('SPRUNG HALTEN: SCHWEBEN. LICHTER!',4); } }
  }
  if(!sprungAn&&S.vy<0) S.vy*=(1-TUNE.kurzsprung*dt*12);
  /* Traum: Schwerkraft ein Drittel. Taste halten = langsames Sinken. */
  S.vy+=TUNE.gravitation*TUNE.traumGrav*dt;
  if(sprungAn&&!S.amBoden&&S.vy>TUNE.schwebeSink) S.vy=TUNE.schwebeSink;
  S.y+=S.vy*dt;
  if(S.y>=BODEN){ const aufprall=S.vy; S.y=BODEN;
    if(!S.amBoden){ SFX.landen();
      saft(s=>s.landung(Math.round(S.x-S.kamX),Math.round(bodenY(S.tiefe)),Math.min(1,aufprall/260))); }
    S.vy=0; S.amBoden=true; S.letzterBoden=S.t; } else S.amBoden=false;

  /* Schwebende Lichter: beruehren (auch im Sprung) = Wachheit */
  const fuesse=bodenY(S.tiefe)+(S.y-BODEN);
  for(const L of LICHTER){
    if(S.lichtGef[L.id]) continue;
    if(Math.abs(S.x-L.x)<60) hilfeTipp('licht','LEER HALTEN: SCHWEBEN, LICHT FANGEN','SPRUNG HALTEN: SCHWEBEN, LICHT FANGEN');
    const dx=S.x-L.x, dy=(fuesse-TUNE.lichtKoerper)-(bodenY(L.t)-L.hoehe);
    if(dx*dx+dy*dy<TUNE.lichtRadius*TUNE.lichtRadius) lichtBeruehrt(L);
  }

  if(S.suchT>0){
    S.suchT-=dt;
    if(S.suchT<=0) suchErgebnis();
    kamera(dt); return;
  }

  while(aktionPuffer.length){
    aktionPuffer.shift();
    const z=naechstesZiel();
    if(!z) continue;
    if(z.art==='ding'){ benutze(z.obj); break; }
    if(z.art==='sofa'){
      S.ruht=z.obj; S.sofa=z.obj; S.vx=0; S.vt=0;
      meldung('DU LEGST DICH KURZ HIN',1.4); hilfeTipp('aufstehen','LAUFEN ODER {E}: AUFSTEHEN','STICK ODER {E}: AUFSTEHEN'); break;
    }
    if(z.art==='tuer'){
      S.x=z.obj.ziel; S.kamX=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2)); S.blitz=.6; SFX.nichts();
      meldung(z.obj.luegt?'DAS WAR NICHT RAUS':'DURCH DIE TUER',1.8); break;
    }
    if(z.art==='foto'){ if(MOMENT.fund(6)){ S.vx=0; } break; }
    redeImTraum(z); break;
  }
  kamera(dt);
}


/* ==========================================================================
   WAS IN REICHWEITE IST - eine Stelle fuer Aktion, Knopf und Anzeige.
   ========================================================================== */
function naechstesZiel(){
  let bestes=null, d0=1e9;
  const pruefe=(obj,art,tiefe)=>{
    if(!tiefeNah(tiefe,S.tiefe,TUNE.redeTiefe)) return;
    const d=Math.abs(obj.x-S.x);
    if(d<TUNE.reichweite&&d<d0){ bestes={art,obj}; d0=d; }
  };
  for(const d of DINGE) pruefe(d,'ding',d.t);
  for(const so of SOFAS) pruefe(so,'sofa',so.t);
  for(const t of TUEREN) pruefe(t,'tuer',t.t);
  for(const e of ECHOS) pruefe(e,'echo',e.t);
  for(const e of NACHTECHOS) if(!S.geredetMit[e.id]) pruefe(e,'nachtecho',e.t);
  pruefe(LEA,'lea',LEA.t);
  if(!MOMENT.hat(6)) pruefe(FOTO6,'foto',FOTO6.t);
  return bestes;
}

function redeImTraum(z){
  S.vx=0; S.vt=0; S.ruht=null; SFX.reden();
  hilfeTipp('reden-wach','REDEN KANN WACH MACHEN','REDEN KANN WACH MACHEN');
  if(z.art==='echo'){
    if(z.obj.id==='hausmeister'&&!S.geredetMit.hausmeister){
      S.geredetMit.hausmeister=true; starteGespraech(HAUSMEISTER_ECHO,'start',traumEnde); return; }
    starteGespraech(zeilenBaum(z.obj.name,z.obj.zeilen),'start',traumEnde); return; }
  if(z.art==='lea'){
    if(!alleErinnerungen()){ starteGespraech(LEA_NOCH_NICHT,'start',traumEnde); return; }
    S.leaVorher=flag('traumEinsicht');
    starteGespraech(MOMENT.anzahl()>=3?LEA_FRAGE_SEITE:LEA_FRAGE,'start',traumEnde); return;
  }
  const e=z.obj;
  S.geredetMit[e.id]=true;
  let baum;
  if(e.id==='moritz') baum=MORITZ_ECHO;
  else if(e.id==='sie') baum=sieEcho().baum;
  else baum=marvinEcho().baum;
  starteGespraech(baum,'start',traumEnde);
}
/* Wer das Echo ist, steht erst zur Laufzeit fest - der Name haengt an den
   Flags aus dem Club. */
const echoName=e=>e.name||(e.id==='sie'?sieEcho().name:marvinEcho().name);   // Feld name nur bei festen Namen, sonst aus den Flags

/* Ein Licht beruehrt: Wachheit, Saft, Meldung. Jedes Licht nur einmal. */
function lichtBeruehrt(L){
  S.lichtGef[L.id]=true;
  S.kondition=Math.min(100,S.kondition+TUNE.lichtWach);
  const n=Object.keys(S.lichtGef).length;
  saft(s=>s.fund(Math.round(L.x-S.kamX),Math.round(bodenY(L.t)-L.hoehe),'WACHER'));
  meldung('LICHT '+n+' VON '+LICHTER.length,1.8);
  if(n>=LICHTER.length && typeof ERFOLG!=='undefined') ERFOLG.gib('l6_lichter');
  SFX.erledigt();
}

/* Wegknicken. Kein Game Over - man wacht am letzten Sofa auf, Zeit ist
   vergangen, und der Pegel ist ein Stueck runter. */
function wegknicken(){
  S.modus='schwarz'; S.schwarzT=0; S.weggeknickt++; S.vx=0; S.vt=0;
  SFX.nichts();
  saft(s=>s.schaden(0.8));
}
function aufwachen(){
  S.modus='spiel'; const links=SOFAS.filter(so=>so.x<=S.x); const sofa=links.length?links[links.length-1]:SOFAS[0];
  S.sofa=sofa; S.x=sofa.x+8; S.tiefe=sofa.t+0.1;
  S.kondition=TUNE.aufwachenMit; S.pegel=Math.max(0,S.pegel-TUNE.aufwachenPegelAb);
  S.kamX=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2));
  meldung(S.weggeknickt>1?'SCHON WIEDER WEGGEKNICKT':'DU BIST WEGGEKNICKT',2.2);
  zeigeHinweis('AUF DEM SOFA AUFGEWACHT',2.4);
}

function mobilKontext(){
  const ek=(typeof erzaehlKontext==='function')?erzaehlKontext():null; if(ek) return ek;
  if(S.modus==='titel')    return {aktion:'START',  zwei:null};
  if(S.modus==='intro'||S.modus==='cutscene') return {aktion:'WEITER', zwei:null};
  if(S.modus==='ende')     return {aktion:S.gewonnen?'WEITER':'NOCHMAL', zwei:null};
  if(S.modus==='pause'||S.modus==='schwarz') return {aktion:null, zwei:null};
  if(S.ruht)               return {aktion:'AUFSTEHEN', zwei:null};
  const z=naechstesZiel();
  const txt=!z?null:{ding:S.durchsucht[z.obj.art]?'LEER':'SUCHEN',sofa:'AUSRUHEN',tuer:'TUER',
                     echo:'REDEN',nachtecho:'REDEN',lea:'LEA',foto:'FOTO'}[z.art];
  return {aktion:txt, zwei:'SPRUNG'};
}

/* ---- Erinnerungen suchen ---- */
function benutze(d){
  if(S.durchsucht[d.art]){ meldung('SCHON DURCHSUCHT',1); SFX.nichts(); return; }
  S.suchT=TUNE.suchDauer; S.suchZiel=d; rauschen(.12,.03);
}
function suchErgebnis(){
  const d=S.suchZiel; S.suchZiel=null;
  S.durchsucht[d.art]=true;
  const info=ERINNERUNGEN[d.art];
  if(info&&!S.erledigt[d.art]){
    S.erledigt[d.art]=true; SFX.fund(); S.blitz=.5; saft(s=>s.trauma(Math.min(1,4/12)));
    S.pegel=Math.max(0,S.pegel-TUNE.proKlarheit);
    meldung(info,2.4); SFX.erledigt();
    const fehlt=AUFGABEN.length-AUFGABEN.filter(a=>S.erledigt[a.id]).length;
    zeigeHinweis(fehlt>0?('NOCH '+fehlt+' ERINNERUNGEN'):'GEH NACH RECHTS ZU LEA',3);
    if(fehlt===0&&typeof HILFE!=='undefined'&&HILFE) HILFE.ziel('GANZ NACH RECHTS ZU LEA');
    saft(s=>s.fund(Math.round(S.x-S.kamX),Math.round(bodenY(S.tiefe)-40),'ERINNERUNG'));
    if(fehlt===0) saft(s=>s.erfolg(W/2,40,'ALLE DREI'));
    return;
  }
  SFX.nichts(); meldung(pick(['NICHTS','NUR STAUB','LEER','KALT']),1);
}


/* ---- Kamera ---- */
function kamera(dt){
  const ziel=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2+S.blick*TUNE.blickVoraus));
  S.kamX+=(ziel-S.kamX)*Math.min(1,TUNE.kameraTraegheit*dt);
}

/* ==========================================================================
   ENDE - LEA bringt dich raus
   ========================================================================== */
const SZENEN=[
  { d:1.0, txt:'' },
  { d:2.4, txt:'DU MACHST DIE AUGEN AUF.' },
  { d:2.4, txt:'EIN SOFA. EINE FREMDE WOHNUNG. MUSIK AUS DER KUECHE.' },
  { d:2.4, txt:'LEA SITZT NEBEN DIR UND GRINST.' },
  { d:4.4, txt:'LEA: GUTEN MORGEN. ES IST HALB DREI.|DIE ANDEREN SIND SCHON UNTEN. SPAETI.' },
  { d:2.4, txt:'LEVEL 6 GESCHAFFT' },
];
function starteCutscene(){ S.modus='cutscene'; S.szene=0; S.szeneT=0; S.skipT=0; SFX.sieg(); }
/* Rang (WERTUNG): Erinnerungen 40, Lichter 25, Wachheit am Ende 20, Zeit 15. */
function rangAbschluss(){
  if(typeof WERTUNG==='undefined') return;
  const r=TUNE.rang, lin=(w,s,g)=>Math.max(0,Math.min(1,(w-s)/(g-s)));
  const erl=AUFGABEN.filter(a=>S.erledigt[a.id]).length;
  const lic=LICHTER.filter(L=>S.lichtGef[L.id]).length;
  const pErl=Math.round(40*lin(erl,r.erinnerungSchlecht,r.erinnerungGut));
  const pLic=Math.round(25*lin(lic,r.lichtSchlecht,r.lichtGut));
  const pWach=Math.round(20*lin(S.kondition,r.wachSchlecht,r.wachGut));
  const pZeit=Math.round(15*lin(S.zeit,r.zeitSchlecht,r.zeitGut));
  const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
  WERTUNG.abschluss(6, pErl+pLic+pWach+pZeit, [
    {name:'ERINNERUNG', wert:erl+'/'+AUFGABEN.length, pkt:pErl},
    {name:'LICHTER', wert:lic+'/'+LICHTER.length, pkt:pLic},
    {name:'WACHHEIT', wert:String(Math.round(S.kondition)), pkt:pWach},
    {name:'ZEIT', wert:min+':'+String(sek).padStart(2,'0'), pkt:pZeit} ]);
}
function levelGeschafft(){
  speichereCrew('LEA');
  if(typeof MUSIK!=='undefined') MUSIK.stinger('sieg');
  saft(s=>s.erfolg(W/2,H/2-20,'GESCHAFFT'));
  rangAbschluss();
  /* Wie wach man aus der Afterhour rauskommt, traegt man in den Heimweg. */
  setzeWert('kondition',Math.round(S.kondition));
  setzeKapitel(7);
  const best=ladeBest();
  if(best===null||S.zeit<best){ S.neueBestzeit=true;
    try{ localStorage.setItem(BEST_KEY,String(S.zeit)); }catch(e){} }
  /* Der Pegel bleibt erhalten - Level 7 liest ihn als Startwert.
     Wird immer gespeichert, auch wenn er sich in dieser Runde kaum
     veraendert hat. */
  speicherePegel(S.pegel);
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

