/* ============================================================================
   NACHTSCHICHT - LEVEL 4: DIE SCHLANGE - level4/logik.js
   Logik: Musik, Rang-Rechnung, Zustand S, neuesSpiel, Eingabe, Intro, Wartephase, Kampf mit dem Tuersteher, Cutscene, update.
   Teil von level4.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   neuesSpiel() wird am Ende des Zustands-Abschnitts einmal aufgerufen (wie zuvor); es braucht nur Engine, tune.js und daten.js.
   ========================================================================== */

/* Musik (nacht/musik.js): Song 'tuer'. Die Bossphase wechselt den Abschnitt, jeder Treffer,
   den der Spieler kassiert, beschleunigt. Gedaempft bei Pause, offenem Handy, Kapitelkarte. */
function musik(){
  if(typeof MUSIK==='undefined') return;
  const gedaempft=S.modus==='pause'||!!(window.HANDY&&window.HANDY.offen)
    ||(typeof kapitelAktiv==='function'&&!!kapitelAktiv());
  MUSIK.daempfen(gedaempft);
  MUSIK.spiele('tuer');
  const b=S.boss, imKampf=S.modus==='kampf'&&!!b;
  /* Abschnitt nach Bossphase; ohne Phase die Folge des Songs (Abschnitt A). */
  const ph=imKampf?bossPhase(b):1;
  const ab=ph>=3?'phase3':ph===2?'phase2':null;
  if(S.musikAb!==ab){ S.musikAb=ab; MUSIK.abschnitt(ab); }
  /* Spannung: steigt, je weniger Leben der Tuersteher hat. */
  let w=0.3;
  if(imKampf) w=0.3+0.7*Math.max(0,1-b.hp/b.maxHp);
  else if(S.modus==='cutscene'||S.modus==='ende') w=1;
  MUSIK.spannung(w);
  /* Tempo: Song-Tempo plus je kassiertem Treffer. */
  const tempo=S.herzVerlust>0?TUNE.tempoBasis+TUNE.tempoJeTreffer*S.herzVerlust:null;
  if(S.musikTempo!==tempo){ S.musikTempo=tempo; MUSIK.tempo(tempo); }
}

/* Wackeln laeuft ueber SAFT.trauma (nacht/saft.js): Staerke N von 12 ist trauma N/12. */
function wackel(n){ if(typeof SAFT!=='undefined') SAFT.trauma(Math.min(1,n/12)); }

/* Bildschirmposition eines Kaempfers: Mitte, und so viele Pixel ueber dem Boden. */
const bildPunkt=(e,hoch)=>({x:Math.round(e.x+4), y:Math.round(bodenY(e.t)-hoch)});

/* Phasenwechsel des Tuerstehers: Zeitlupe und die grosse Ansage (zeichneAnsage). */
function phaseWechsel(ph){
  S.phase=ph;
  if(typeof SAFT!=='undefined') SAFT.zeitlupe(TUNE.zeitlupeFaktor,TUNE.zeitlupeSek);
  S.ansage='PHASE '+ph;
  S.ansageSatz=ph>=3?TUNE.ansageSatz3:TUNE.ansageSatz2;
  S.ansageT=TUNE.ansageSek;
}

/* Rang-Rechnung (nacht/wertung.js): vier Kriterien, Summe 100. */
function linearAnteil(v,schlecht,gut){ return Math.max(0,Math.min(1,(v-schlecht)/(gut-schlecht))); }
function rangAbschluss(){
  if(typeof WERTUNG==='undefined') return;
  const R=TUNE.rang;
  const quote=S.versuche>0?S.konter/S.versuche:0;
  const pKonter=Math.round(R.konter.punkte*linearAnteil(quote,R.konter.schlecht,R.konter.gut));
  const pHerz=Math.round(R.kassiert.punkte*(1-linearAnteil(S.herzVerlust,0,R.kassiert.schlecht)));
  const pCombo=Math.round(R.combo.punkte*linearAnteil(S.maxCombo,R.combo.schlecht,R.combo.gut));
  const pZeit=Math.round(R.zeit.punkte*linearAnteil(S.zeit,R.zeit.schlecht,R.zeit.gut));
  const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
  const zeilen=[
    {name:'KONTER',   wert:S.konter+'/'+S.versuche,  pkt:pKonter},
    {name:'KASSIERT', wert:S.herzVerlust+' HERZ',    pkt:pHerz},
    {name:'COMBO',    wert:'X'+S.maxCombo,            pkt:pCombo},
    {name:'ZEIT',     wert:min+':'+String(sek).padStart(2,'0'), pkt:pZeit},
  ];
  WERTUNG.abschluss(4,pKonter+pHerz+pCombo+pZeit,zeilen);
}

/* ==========================================================================
   ZUSTAND
   ========================================================================== */


const BEST_KEY='nachtschicht.bestzeit4';
const ladeBest=()=>ladeBestN(4);

/* DENNIS - boxt, koerperlich selbstbewusst, hilft im Kampf. Er wird ERST am
   Ende DIESES Levels freigeschaltet, kann also in diesem Kampf selbst noch
   nicht helfen. Die Funktion ist trotzdem hier definiert und wird schon
   angewendet (wie tempoBonus() in level2.html) - falls die Crew doch schon
   vor Levelstart DENNIS enthaelt (z.B. bei kuenftigen Nachschlage-Runs),
   greift sein Bonus sofort: ein Extra-Herz und ein 15% breiteres
   Konterfenster. Kuenftige Level (ab 5) sollen denselben Helfer verwenden. */
const dennisKampfBonus=()=>ladeCrew().includes('DENNIS')?{leben:1,fenster:1.15}:{leben:0,fenster:1};

let S={};
/* Die Gruppengroesse aus Level 2 wirkt hier: mit vier Mann faellt ihr auf
   und er laesst sich mehr bitten, zu zweit kommt ihr leichter durch.
   Das ist die andere Haelfte des Tauschs - im grossen Fight ist es umgekehrt. */
function trefferZiel(){
  let n=TUNE.bossTreffer;
  if(typeof flag==='function'){
    if(flag('gruppeGross')) n+=1;
    else if(flag('gruppeKlein')) n-=1;
  }
  return Math.max(3,n);
}
function neuesSpiel(){
  const bonus=dennisKampfBonus();
  setzeTiefenband(TUNE.tiefeHinten,TUNE.tiefeVorne);
  S={
    modus:'titel', t:0, zeit:0,
    maxHp:TUNE.leben+bonus.leben, hp:TUNE.leben+bonus.leben, fensterMult:bonus.fenster,
    pegelStart:ladePegel(),
    treffer:0, erholungT:0, herzVerlust:0, kappeT:0, kappeText:'', warteT:0, onkelT:0, onkelGesagt:false,
    blitz:0,
    meldung:'', meldungT:0, hinweis:'', hinweisT:0,
    szene:0, szeneT:0, skipT:0,
    boss:null, gewonnen:false, faenger:'', neueBestzeit:false,
    spieler:null, blockAn:false,
    /* Combo und Phasen (NEU in Level 4): Zaehler fuer Rang und Anzeige */
    konter:0, versuche:0, perfekt:0, combo:0, maxCombo:0, phase:1,
    ansage:'', ansageSatz:'', ansageT:0, hinweisCombo:false,
    musikAb:'start', musikTempo:null,
  };
  S.spieler=kaempfer({ x:96, t:0.5, blick:1, hp:S.maxHp, maxHp:S.maxHp });
  PLAUSCH.lade(PLAUSCH_ZEILEN);
  if(typeof MUSIK!=='undefined') MUSIK.tempo(null);
  if(typeof WERTUNG!=='undefined') WERTUNG.reset();
}
neuesSpiel();

/* ==========================================================================
   EINGABE
   ========================================================================== */

let aktionGehalten=false;
let aktionPuffer=[];

function druckAktion(){
  if(erzaehlTaste()) return;
  if(gespraechAktiv()){ ensureAudio(); gespraechBestaetigen(); return; }
  ensureAudio();
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){ if(S.gewonnen){ location.href='karte.html?nach=4'; return; } neuesSpiel(); starteKampf(); return; }
  if(S.modus==='cutscene'){ S.szeneT+=99; return; }
  if(S.modus==='schlange') return;
  if(S.modus==='pause') return;
  aktionPuffer.push(S.t);
}
/* Knopf-Aufschriften fuer nacht/mobil.js: Leertaste ist hier die Rolle,
   nicht der Sprung, und ohne block:true fehlte am Handy der Blockknopf. */
function mobilKontext(){
  const ek=erzaehlKontext(); if(ek) return ek;
  if(S.modus==='schlange') return {aktion:gespraechAktiv()?'WEITER':null, zwei:null};
  if(S.modus==='titel')    return {aktion:'START',  zwei:null};
  if(S.modus==='intro'||S.modus==='cutscene') return {aktion:'WEITER', zwei:null};
  if(S.modus==='ende')     return {aktion:S.gewonnen?'WEITER':'NOCHMAL', zwei:null};
  if(S.modus==='pause')    return {aktion:null, zwei:null};
  return {aktion:'KONTER', zwei:'ROLLE', block:true};
}
let linksAn=false, rechtsAn=false, hochAn=false, runterAn=false, rolleGedrueckt=false;

/* Was P in diesem Level heisst. nacht/eingabe.js ruft es auf. */
/* Eigene Fassung (nicht pauseTasteSpiel aus nacht/hud.js): dieses Level hat mehrere Spielmodi. */
function pauseTaste(){
  if(S.modus==='pause'){ S.modus=S.vorPause||'kampf'; S.vorPause=null; return; }
  if(S.modus==='kampf'||S.modus==='schlange'){ S.vorPause=S.modus; S.modus='pause'; }
}

addEventListener('keydown',e=>{
  if(keys[e.code]) return; keys[e.code]=true;
  if(['KeyE','Enter'].includes(e.code)){ e.preventDefault(); aktionGehalten=true; druckAktion(); }
  if(['ArrowLeft','KeyA'].includes(e.code)){ e.preventDefault(); linksAn=true; }
  if(['ArrowRight','KeyD'].includes(e.code)){ e.preventDefault(); rechtsAn=true; }
  if(['ArrowUp','KeyW'].includes(e.code)){ e.preventDefault(); hochAn=true; }
  if(['ArrowDown','KeyS'].includes(e.code)){ e.preventDefault(); runterAn=true; }
  if(['ShiftLeft','ShiftRight'].includes(e.code)){ e.preventDefault(); S.blockAn=true; }
  if(e.code==='Space'){ e.preventDefault();
    if(S.modus==='kampf') rolleGedrueckt=true; else druckAktion(); }
});
addEventListener('keyup',e=>{ keys[e.code]=false;
  if(['KeyE','Enter'].includes(e.code)) aktionGehalten=false;
  if(['ArrowLeft','KeyA'].includes(e.code)) linksAn=false;
  if(['ArrowRight','KeyD'].includes(e.code)) rechtsAn=false;
  if(['ArrowUp','KeyW'].includes(e.code)) hochAn=false;
  if(['ArrowDown','KeyS'].includes(e.code)) runterAn=false;
  if(['ShiftLeft','ShiftRight'].includes(e.code)) S.blockAn=false; });
addEventListener('blur',()=>{ aktionGehalten=false;
  linksAn=rechtsAn=hochAn=runterAn=false; if(S) S.blockAn=false; });


/* Der Konterknopf muss instantan feuern - touchstart, nicht click, sonst
   verliert der Handy-Spieler genau die Millisekunden, um die es hier geht. */


function starte(){ neuesSpiel(); kapitelZeigen(4); S.modus='intro'; S.szene=0; S.szeneT=0; piep(330,.1,'sine',.04); }
/* Wartephase: Kappe-Karte, Plausch, Dennis-Gespraech - dann erst der Kampf. */
function starteLevel(){
  S.modus='schlange'; S.kappeT=KAPPE_DAUER; S.warteT=0; S.skipT=0;
  S.kappeText=KAPPE_KARTE();
}
function schlange(dt){
  if(gespraechAktiv()){ gespraechTakt(dt); return; }
  if(S.kappeT>0){ S.kappeT-=dt; return; }
  if(!S.warteHinweis){ S.warteHinweis=true; zeigeHinweis('IHR WARTET IN DER SCHLANGE...',4); HILFE.ziel('WARTEN - GLEICH SEID IHR DRAN'); }
  S.warteT+=dt;
  PLAUSCH.ausloeser('warten');
  const still=!PLAUSCH.jetzt&&PLAUSCH.warte.length===0;
  if(S.warteT>=WARTE_MAX||(S.warteT>=WARTE_MIN&&still)){
    PLAUSCH.jetzt=null; PLAUSCH.warte=[];
    starteGespraech(DENNIS_SCHLANGE,'start',starteKampf);
  }
}
function starteKampf(){
  S.modus='kampf';
  S.boss=kaempfer({ x:W+30, t:0.5, blick:-1, art:'tuersteher',
    hp:trefferZiel(), maxHp:trefferZiel(), reichweite:19,
    pauseT:0.9, anlauf:true, vorZustand:'frei' });
  HILFE.ziel('BESIEG DEN TUERSTEHER');
  if(S.pegelStart>=40) hilfeTipp('pegel-fenster','PEGEL: DAS GOLD-FENSTER IST ENGER','PEGEL: DAS GOLD-FENSTER IST ENGER');
  SFX.warn(); meldung('NA WARTE',1.4);
}
const INTRO_SKIP=0.5;   // so lange halten, dann ist das Intro vorbei
function intro(dt){ S.szeneT+=dt;
  /* Halten ueberspringt das ganze Intro, Tippen eine Szene. Level 1 hat
     sieben Szenen - beim zweiten Durchlauf war das siebenmal tippen. */
  if(aktionGehalten){ S.skipT=(S.skipT||0)+dt; if(S.skipT>INTRO_SKIP){ starteLevel(); return; } }
  else S.skipT=Math.max(0,(S.skipT||0)-dt*2);
  if(S.szeneT>=INTRO[S.szene].d){ S.szene++; S.szeneT=0;
    if(S.szene>=INTRO.length) starteLevel(); else piep(440,.05,'sine',.03); } }


/* ==========================================================================
   DER TUERSTEHER - der Kampf
   ========================================================================== */
function bossPhase(b){
  const anteil=b.hp/b.maxHp;
  return anteil<=TUNE.phase3Ab?3:anteil<=TUNE.phase2Ab?2:1;
}
function naechsteArt(b){
  /* Lern-Angriffe: die ersten sind immer der lange SCHWUNG, solange man noch nie gekontert hat. */
  if((S.lernAngriffe||0)<TUNE.lernAngriffe&&HILFE.lernt('konter')){ S.lernAngriffe=(S.lernAngriffe||0)+1; b.letzteArt='schwung'; return 'schwung'; }
  /* Ab Phase 2 kommt der Rammstoss dazu. Der ist unblockbar - ab da reicht
     Decken allein nicht mehr, man muss ausweichen. */
  const moeglich = bossPhase(b)>=TUNE.rammeAb ? ['schwung','jab','ramme']
                                              : ['schwung','jab'];
  let art=pick(moeglich);
  if(b.letzteArt===art) b.serie=(b.serie||0)+1; else b.serie=0;
  if(b.serie>=TUNE.serieMax){
    const andere=moeglich.filter(a=>a!==art);
    art=pick(andere); b.serie=0;
  }
  b.letzteArt=art;
  return art;
}
function starteAngriff(b,art){
  const phase=bossPhase(b);
  const kuerzer=1-(phase-1)*TUNE.phaseWindupKuerzer;
  b.art=art;
  b.ausholenDauer=(art==='schwung'?TUNE.schwungWindup
                  :art==='jab'?TUNE.jabWindup:TUNE.rammeWindup)*kuerzer;
  b.schlagDauer=(art==='schwung'?TUNE.schwungSchlag
                :art==='jab'?TUNE.jabSchlag:TUNE.rammeSchlag);
  b.unblockbarJetzt=(art==='ramme');
  /* Der Pegel aus den vorigen Leveln macht das Fenster enger, Dennis in der
     Crew macht es wieder breiter. */
  const pegelFaktor=1-(S.pegelStart/100)*TUNE.pegelFensterStrafeMax;
  let anteil=Math.max(0.12,TUNE.fensterAnteil*S.fensterMult*pegelFaktor);
  /* Das Fenster darf durch Pegel/Phase nie kuerzer werden als die
     Mindest-Reaktionszeit - sonst ist es nicht unfair schwer, sondern
     gar nicht zu treffen. */
  anteil=Math.max(anteil,Math.min(1,TUNE.fensterMinSek*schwer().gegner/b.ausholenDauer));
  b.fensterAnteil=anteil;
  b.zustand='ausholen'; b.zT=0; b.trefferGesetzt=false;
  SFX.warn();
  if(art==='ramme') hilfeTipp('ramme','RAMME: NICHT KONTERN - LEER ROLLT','RAMME: NICHT KONTERN - ROLLE!');
  else if(!S.ersterAngriff){ S.ersterAngriff=true; if(!hilfeTipp('konter-gold','WARTE BIS DER BALKEN GOLD IST - DANN E','WARTE BIS DER BALKEN GOLD IST - DANN KONTER',4)) zeigeHinweis(tasteText('E IM GOLD: KONTER','KONTER IM GOLD'),2.5); }
}
function fehlschlag(){
  if(S.erholungT>0) return;
  S.erholungT=TUNE.fehlschlagErholung; wackel(2); SFX.fehl();
  meldung('DANEBEN',0.9);
  hilfeTipp('konter-frueh','ZU FRUEH: WARTE, BIS DER BALKEN GOLD IST','ZU FRUEH: WARTE, BIS DER BALKEN GOLD IST');
}
function bossTakt(b,dt,ziel){
  kaempferTakt(b,dt);
  if(b.hp<=0) return;
  /* Der Rammstoss zielt nicht mehr um - sonst pendelt er ueber den Spieler und trifft nie. */
  const rammt=b.art==='ramme'&&(b.zustand==='ausholen'||b.zustand==='schlag');
  if(!rammt) b.blick=Math.sign(ziel.x-b.x)||b.blick;

  /* Beim Rammen setzt er nach - deshalb reicht Stehenbleiben nicht. */
  if(b.art==='ramme'){
    if(b.zustand==='ausholen'&&Math.abs(ziel.x-b.x)>b.reichweite*0.8) b.x+=b.blick*TUNE.rammeTempo*0.18*dt;
    if(b.zustand==='schlag')   b.x+=b.blick*TUNE.rammeTempo*dt;
  }

  /* Nach jedem Angriff einmal Luft holen. Je tiefer die Phase, desto kuerzer. */
  if(b.zustand==='frei'&&b.vorZustand!=='frei'){
    const phase=bossPhase(b);
    b.pauseT=Math.max(0.25,TUNE.bossPause-(phase-1)*TUNE.phasePauseKuerzer);
  }
  b.vorZustand=b.zustand;

  if(b.zustand!=='frei') return;

  if(b.anlauf){
    const ziel2=Math.round(W*0.62);
    b.x+=(ziel2-b.x)*Math.min(1,6*dt);
    if(Math.abs(b.x-ziel2)<1){ b.x=ziel2; b.anlauf=false; b.pauseT=TUNE.bossPause; }
    return;
  }

  b.pauseT-=dt;
  /* Er schlaegt erst zu, wenn er auch hinkommt. Im ersten Spieltest hat
     er aus 65 Pixeln Entfernung ausgeholt und ins Leere geschlagen -
     seine Reichweite sind 19. Deshalb ist Naehe jetzt Bedingung. */
  const dx=ziel.x-b.x;
  const dtf=(ziel.t||0)-(b.t||0);
  const zuWeit=Math.abs(dx)>b.reichweite*0.8||Math.abs(dtf)>KAMPF.tiefeToleranz*0.8;
  if(b.pauseT>0||zuWeit){
    /* Er geht auf dich zu und zieht in deine Tiefe - wegrennen allein
       loest das Problem nicht. */
    if(Math.abs(dx)>b.reichweite*0.75) b.x+=Math.sign(dx)*46*dt;
    if(Math.abs(dtf)>0.05) bewegeTiefe(b,Math.sign(dtf),dt,TIEFE.tempo*0.6,9);
    return;
  }
  starteAngriff(b,naechsteArt(b));
}

function kampf(dt){
  const b=S.boss, s=S.spieler; if(!b||!s) return;

  /* Hit-Stop: nach einem Treffer steht die Welt ganz kurz. */
  kampfStopTakt(dt);
  const zdt=dt*kampfZeitFaktor();
  if(zdt<=0) return;

  if(S.erholungT>0) S.erholungT=Math.max(0,S.erholungT-zdt);

  /* ---- Ausweichrolle ---- */
  if(rolleGedrueckt){
    rolleGedrueckt=false;
    const r=(runterAn?1:0)-(hochAn?1:0);
    const gerollt=rolle(s,r||(s.t<0.5?1:-1));
    if(gerollt){
      /* Abrollen nach der Rolle: Staub am Boden (es gibt in Level 4 keinen Sprung) */
      if(typeof SAFT!=='undefined'){ const p=bildPunkt(s,0); SAFT.landung(p.x,p.y,0.5); }
    } else if(s.ausdauer<KAMPF.ausdauerRolle) meldung('KEINE PUSTE',0.8);
  }

  /* ---- Blocken ----
     Liegt ein Tastendruck an, wird die Deckung in diesem Bild fallen
     gelassen. Sonst haelt man Block, drueckt E und nichts passiert - das
     fuehlt sich an wie eine verschluckte Eingabe. */
  blocke(s,!!S.blockAn && aktionPuffer.length===0);

  /* ---- Laufen, auch in die Tiefe ---- */
  if(s.zustand==='frei'||s.zustand==='block'){
    const rx=(rechtsAn?1:0)-(linksAn?1:0);
    const langsamer=s.zustand==='block'?0.45:1;
    if(rx){ s.x+=rx*TUNE.gehTempo*langsamer*zdt; s.blick=rx; }
    const rt=(runterAn?1:0)-(hochAn?1:0);
    kampfTiefe(s,rt,zdt,langsamer);
  }
  s.x=Math.max(TUNE.arenaLinks,Math.min(W-TUNE.arenaRechtsRand,s.x));

  /* ---- Zuschlagen ----
     Der Konter wird im Moment des Druckens geprueft. Siehe konterVersuch()
     in kampf.js - sonst frisst die eigene Ausholzeit das Fenster auf. */
  while(aktionPuffer.length){
    aktionPuffer.shift();
    if(S.erholungT>0) continue;
    if(TUNE.autoDrehen) s.blick=Math.sign(b.x-s.x)||s.blick;
    rasteAufGegner(s,[b],KAMPF.reichweite);
    /* Druecke fuer die Konterquote zaehlen - ausser gegen den Rammstoss, der nicht kontert. */
    if(!b.unblockbarJetzt) S.versuche++;
    if(s.ausdauer<KAMPF.ausdauerSchlag){ meldung('AUSSER PUSTE',0.9); hilfeTipp('puste','NICHT HAEMMERN - WARTE AUFS GOLD','NICHT HAEMMERN - WARTE AUFS GOLD'); continue; }
    /* PERFEKT: der Druck liegt im letzten Drittel des Konterfensters. Vor dem Konter messen,
       der Konter setzt den Zustand des Tuerstehers um. */
    const perfekt=b.zustand==='ausholen'
      && b.zT>=b.ausholenDauer*(1-b.fensterAnteil*TUNE.perfektAnteil);
    if(konterVersuch(s,b,{konterAnteil:b.fensterAnteil,schaden:1,
                          unblockbar:b.unblockbarJetzt})){
      S.treffer++; S.konter++; S.combo++; S.maxCombo=Math.max(S.maxCombo,S.combo);
      if(S.combo>=5){ if(typeof ERFOLG!=='undefined') ERFOLG.gib('l4_combo'); }
      if(S.konter===1) hilfeTipp('nachsetzen','NOCHMAL E - ER WACKELT!','NOCHMAL KONTER - ER WACKELT!');
      if(perfekt) S.perfekt++;
      wackel(5); S.blitz=.5; SFX.klatsch();
      meldung(pick(['SITZT','KONTER','GEHT AUFS AUGE']),1.1);
      if(typeof SAFT!=='undefined'){
        const p=bildPunkt(b,12), pc=bildPunkt(b,18), pp=bildPunkt(b,30);
        SAFT.treffer(p.x,p.y,s.blick,perfekt?1:0.5);
        /* Waehrend der PHASE-Ansage (und im Treffer, der sie ausloest) steigen keine Popups:
           sie liefen sonst durch den Ansagesatz (y=96). TUNE.popupBeiAnsage schaltet das um. */
        const ansageDa=!TUNE.popupBeiAnsage&&(S.ansageT>0||bossPhase(b)>S.phase);
        if(perfekt&&!ansageDa) SAFT.popup('PERFEKT!',pp.x,pp.y,'#ffd447');
        if(S.combo>=TUNE.comboPopupAb&&!ansageDa) SAFT.popup('X'+S.combo,pc.x,pc.y,'#42d9ff');
      }
      if(S.combo>=TUNE.comboPopupAb){
        if(S.combo===TUNE.comboPopupAb&&!S.hinweisCombo){
          S.hinweisCombo=true; zeigeHinweis('COMBO: JEDER KONTER OHNE TREFFER ZAEHLT',3.5);
        }
        if(S.combo>=TUNE.comboStingerAb&&typeof MUSIK!=='undefined') MUSIK.stinger('combo');
      }
      continue;
    }
    /* Kein Konter. In Reichweite zaehlt es als verfrueht - das ist die
       Strafe fuers blinde Draufdruecken. Sonst ein normaler Schlag, der
       nur den erwischt, der sich gerade erholt. */
    if(trifftRaeumlich(s,b,KAMPF.reichweite)&&b.zustand==='ausholen') fehlschlag();
    else schlage(s);
  }

  kaempferTakt(s,zdt);
  bossTakt(b,zdt,s);

  /* ---- Treffer aufloesen: erst du, dann er ---- */
  /* Ein normaler Schlag landet nur, wenn er sich gerade erholt oder
     betaeubt ist - sonst deckt er. Das haelt den Konter als Hauptweg. */
  if(s.zustand==='schlag'&&!s.trefferGesetzt){
    const offen=b.zustand==='erholung'||b.zustand==='getroffen';
    if(!offen){
      /* Kein loeseTreffer: ein Schlag darf sein Ausholen nicht abbrechen (sonst gewinnt Haemmern). */
      if(trifftRaeumlich(s,b,KAMPF.reichweite)){ s.trefferGesetzt=true; meldung('ER STECKT DAS WEG',0.8); }
    } else {
      const r=loeseTreffer(s,b,{schaden:1});
      if(r==='treffer'){
        S.treffer++; wackel(3); SFX.klatsch(); meldung('NACHGESETZT',0.9);
        if(typeof SAFT!=='undefined'){ const p=bildPunkt(b,12); SAFT.treffer(p.x,p.y,s.blick,0.5); }
      } else if(r==='block'||r==='gardebruch'){
        meldung(r==='gardebruch'?'DECKUNG WEG':'ER BLOCKT',0.9);
      }
    }
  }
  if(b.zustand==='schlag'&&!b.trefferGesetzt){
    const r=loeseTreffer(b,s,{schaden:1,unblockbar:b.unblockbarJetzt,
                              reichweite:b.reichweite,betaeubung:0.35});
    if(r==='treffer'||r==='gardebruch'){
      S.herzVerlust++; S.combo=0;
      wackel(6); S.blitz=.5; SFX.aua();
      if(typeof SAFT!=='undefined') SAFT.schaden(b.art==='ramme'?1:0.6);
      meldung(r==='gardebruch'?'DURCH DIE DECKUNG'
             :b.art==='ramme'?'UMGERANNT'
             :b.art==='schwung'?'VOLL ERWISCHT':'AUTSCH',1.2);
    } else if(r==='block'){
      wackel(2); meldung('GEBLOCKT',0.8);
    } else if(r==='daneben'){
      meldung('AUSGEWICHEN',0.9);
      if(typeof SAFT!=='undefined'){
        const p=bildPunkt(s,10);
        SAFT.erfolg(p.x,p.y,b.art==='ramme'?'DRUEBER':'AUSGEWICHEN');
      }
    }
  }

  if(S.onkelT>0) S.onkelT-=zdt;
  if(!S.onkelGesagt&&flag('jonasDabei')&&b.hp<=b.maxHp/2&&b.hp>0){ S.onkelGesagt=true; S.onkelT=ONKEL_DAUER; }

  /* ---- Phasenwechsel: Zeitlupe und grosse Ansage (der Musikwechsel passiert in musik()) ---- */
  if(b.hp>0&&S.modus==='kampf'&&!b.anlauf){
    const ph=bossPhase(b);
    if(ph>S.phase) phaseWechsel(ph);
  }

  /* ---- Ausgang ---- */
  S.hp=Math.max(0,Math.ceil(s.hp));
  if(s.hp<=0&&S.modus==='kampf'){
    S.modus='ende'; S.gewonnen=false;
    if(typeof MUSIK!=='undefined') MUSIK.stinger('fail');
    S.faenger=pick(['RAUSGESCHMISSEN','KEIN EINLASS HEUTE','DU LIEGST VOR DER TUER']);
    return;
  }
  if(b.hp<=0&&S.modus==='kampf'){ starteCutscene(); }
}


function szeneGueltig(i){ return !SZENEN[i].wenn||bedingungErfuellt(SZENEN[i].wenn); }
function naechsteSzene(){ do{ S.szene++; }while(S.szene<SZENEN.length&&!szeneGueltig(S.szene)); S.szeneT=0; }
function starteCutscene(){
  const b=S.boss;
  S.modus='cutscene'; S.szene=0; S.szeneT=0; S.skipT=0; S.boss=null; SFX.sieg();
  /* Levelziel: der Tuersteher liegt, der Weg ist frei */
  if(b&&typeof SAFT!=='undefined'){ const p=bildPunkt(b,14); SAFT.fund(p.x,p.y,'DURCH!'); }
  /* Polaroid als Belohnung: nur wenn der Boss ohne Herzverlust faellt. */
  if(S.herzVerlust===0) MOMENT.fund(4);
}
function levelGeschafft(){
  speichereCrew('DENNIS');
  /* Level 5 kennt das: Sophie will eine gute Geschichte hoeren. */
  setzeFlag('tuersteherBesiegt');
  const best=ladeBest();
  if(best===null||S.zeit<best){ S.neueBestzeit=true;
    try{ localStorage.setItem(BEST_KEY,String(S.zeit)); }catch(e){} }
  if(typeof MUSIK!=='undefined') MUSIK.stinger('sieg');
  rangAbschluss();
  /* Der Pegel bleibt unveraendert - dieses Level wird nicht getrunken, aber
     der aktuelle Wert muss trotzdem weitergereicht werden, sonst startet
     Level 5 faelschlich bei 0. */
  speicherePegel(S.pegelStart);
}
function cutscene(dt){
  if(aktionGehalten){ S.skipT+=dt;
    if(S.skipT>0.7){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); return; }
  } else S.skipT=Math.max(0,S.skipT-dt*2);
  S.szeneT+=dt;
  if(S.szeneT>=SZENEN[S.szene].d){
    naechsteSzene();
    if(S.szene>=SZENEN.length){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); }
  }
}

/* ==========================================================================
   AKTUALISIEREN
   ========================================================================== */
function update(dt){
  musik();                       /* vor der Kapitelkarte, damit die Musik dort gedaempft wird */
  if(erzaehlTakt(dt)) return;
  PLAUSCH.sperre=gespraechAktiv();
  S.t+=dt; if(S.modus!=='titel') S.zeit+=dt;
  S.blitz=Math.max(0,S.blitz-dt*2.2);
  /* Ansage und Hinweise laufen in Echtzeit (bildDt), auch in der Zeitlupe */
  if(S.ansageT>0) S.ansageT-=bildDt;
  if(S.hinweisT>0) S.hinweisT-=dt;
  if(S.meldungT>0) S.meldungT-=dt;
  if(S.modus==='pause'||S.modus==='titel'||S.modus==='ende'){ return; }
  if(S.modus==='intro'){ intro(dt); return; }
  if(S.modus==='schlange'){ schlange(dt); return; }
  if(S.modus==='kampf'){ kampf(dt); return; }
  if(S.modus==='cutscene'){ cutscene(dt); return; }
}

