/* ============================================================================
   NACHTSCHICHT - LEVEL 5: CLUB - level5/logik.js
   Logik: Speicherstand, Zustand S, neuesSpiel, Eingabe, Intro, Helfer, Gespraeche, Marvin, Kloppe, Tanzen im Takt, Rang, update, Cutscene/Sieg.
   Teil von level5.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   neuesSpiel() wird im Zustands-Abschnitt einmal aufgerufen (wie zuvor); es braucht Engine, tune.js und daten.js.
   ========================================================================== */

/* ==========================================================================
   SPEICHERSTAND
   ========================================================================== */


const BEST_KEY='nachtschicht.bestzeit5';
const ladeBest=()=>ladeBestN(5);
/* Der Pegel ist levelübergreifend. Level 5 liest den Endwert aus Level 2 (und
   allem danach) als Startwert und schreibt seinen eigenen Endwert fuer
   Level 6 zurueck - auch wenn er sich in dieser Runde nicht veraendert hat. */


/* ==========================================================================
   ZUSTAND
   ========================================================================== */
let S={};
function neuesSpiel(){
  if(typeof GESPR!=='undefined') GESPR=null;
  if(typeof WERTUNG!=='undefined') WERTUNG.reset();
  S={
    modus:'titel', t:0, zeit:0,
    x:40, y:BODEN, vx:0, blick:1, gehPhase:0, schritte:0,
    tiefe:0.6, vt:0,
    kamX:0,
    pegel:ladePegel(),
    minute:TUNE.startMinute,
    erfolge:0, abfuhren:0, wasserT:0, warAktiv:false,
    confidenceT:0, geknicktT:0, stolpernT:0,
    dunkel:0, flacker:0,
    mini:null, ecke:null,
    marvin:{ da:false, x:30, t:0.5, blick:1, ziel:null, beiT:0, pause:0, wut:false, fertig:false, hat:[] },
    kloppeStand:'offen', ich:null, gegner:[], blockAn:false, rolleGedrueckt:false,
    meldung:'', meldungT:0, hinweis:'', hinweisT:0,
    blitz:0,
    /* Tanzen im Takt (TUNE 17): Combo, Pose, erster Hinweis */
    tanzCombo:0, tanzBeste:0, tanzPoseT:0, tanzSeite:1, tanzHinweis:false,
    /* Club-Ereignisse (TUNE 18): Rest- und Einblendzeit je Art */
    ef:{ licht:{rest:0,alt:0}, nebel:{rest:0,alt:0}, dj:{rest:0,alt:0}, shot:{rest:0,alt:0} },
    shotPauseT:0, rangFertig:false,
    szene:0, szeneT:0, skipT:0, szenen:[],
    gewonnen:false, faenger:'', neueBestzeit:false,
    ambientT:TUNE.ambientAb, ambientKiste:[], ambientLetzter:'',
    garderobeFertig:false,
    kiraTschuessT:0, kiraTschuessGesagt:false, trikotGesehen:false, auftakt:false,
  };
  if(S.pegel>TUNE.neustartPegelMax){ S.pegel=TUNE.neustartPegelMax; speicherePegel(S.pegel); }
  PLAUSCH.lade(PLAUSCH_ZEILEN);
  PLAUSCH.y=IS_TOUCH?56:H-11;   // frei von Meldung und Hinweis
  for(const z of ZIELE){ z.stand='offen'; z.weg=false; }
  S.kamX=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2));
}
/* Was nur fuer DIESEN Clubbesuch gilt, muss beim Neustart zurueck - sonst
   bringt ein zweiter Versuch die Zuneigung aus dem ersten schon mit. */
function clubZuruecksetzen(){
  ['clubJa_mia','clubJa_sophie','clubJa_kira','schreibt_mia','schreibt_sophie','schreibt_kira',
   'lenaVersorgt','kiraTschuess','marvinNachgerufen','clubGekniffen','marvinRueckzug','clubKloppeGewonnen','clubKloppeVerloren']
    .forEach(f=>setzeFlag(f,false));
  for(const n of ['MIA','SOPHIE','KIRA','JULE']) aendereBeziehung(n,-beziehung(n));
}
neuesSpiel();
/* Flach im Club, Tiefe nur in der Schlaegerei - siehe TIEFE_PRO_SEITE. */
setzeTiefenband(TUNE.tiefeHinten,TUNE.tiefeVorne,TUNE.tiefeWelt,BODEN);

/* ==========================================================================
   EINGABE
   ========================================================================== */

let linksAn=false, rechtsAn=false, aktionGehalten=false, hochAn=false, runterAn=false;
let aktionPuffer=[];

function druckAktion(){
  if(erzaehlTaste()) return;
  if(typeof gespraechAktiv==='function'&&gespraechAktiv()){ ensureAudio(); gespraechBestaetigen(); return; }
  ensureAudio();
  if(S.modus==='ecke'){ eckeWeiter(); return; }
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){ if(S.gewonnen){ location.href='karte.html?nach=5'; return; } neuesSpiel(); return; }
  if(S.modus==='cutscene'){ S.szeneT+=99; return; }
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
  if(['ShiftLeft','ShiftRight'].includes(e.code)){ e.preventDefault(); S.blockAn=true; }
  /* Im Kampf ist die Leertaste die Ausweichrolle, sonst wie E. */
  if(e.code==='Space'&&S.modus==='kloppe'){ e.preventDefault(); S.rolleGedrueckt=true; return; }
  if(['KeyE','Enter','Space'].includes(e.code)){ e.preventDefault(); aktionGehalten=true; druckAktion(); }
});
addEventListener('keyup',e=>{ keys[e.code]=false;
  if(['ArrowLeft','KeyA'].includes(e.code)) linksAn=false;
  if(['ArrowRight','KeyD'].includes(e.code)) rechtsAn=false;
  if(['ArrowUp','KeyW'].includes(e.code)) hochAn=false;
  if(['ArrowDown','KeyS'].includes(e.code)) runterAn=false;
  if(['ShiftLeft','ShiftRight'].includes(e.code)) S.blockAn=false;
  if(['KeyE','Enter','Space'].includes(e.code)) aktionGehalten=false; });
addEventListener('blur',()=>{ linksAn=rechtsAn=aktionGehalten=hochAn=runterAn=false; if(S) S.blockAn=false; });




/* ==========================================================================
   INTRO
   ========================================================================== */
const INTRO=[
  { d:2.4, txt:'22:50. DER CLUB.' },
  { d:2.4, txt:'DRINNEN IST ES LAUT UND DUNKEL.' },
  { d:2.6, txt:'AUF DER TANZFLAECHE SIEHT MAN NICHTS.' },
  { d:2.6, txt:'DREI LEUTE KANNST DU ANSPRECHEN.' },
  { d:2.8, txt:'UM EINS GEHT DAS LICHT AN.' },
];
function starte(){ neuesSpiel(); S.modus='intro'; S.szene=0; S.szeneT=0; piep(330,.1,'sine',.04); }
function starteLevel(){ S.modus='spiel'; clubZuruecksetzen(); kapitelZeigen(5);
  zeigeHinweis(IS_TOUCH?'STICK ZUM LAUFEN - KNOPF ZUM REDEN'
                       :'A UND D ZUM LAUFEN - E ZUM REDEN',3.5);
  HILFE.ziel('SPRICH MIA, SOPHIE ODER KIRA AN');
  piep(660,.08); setTimeout(()=>piep(990,.12),90); }
const INTRO_SKIP=0.5;   // so lange halten, dann ist das Intro vorbei
function intro(dt){ S.szeneT+=dt;
  /* Halten ueberspringt das ganze Intro, Tippen eine Szene. Level 1 hat
     sieben Szenen - beim zweiten Durchlauf war das siebenmal tippen. */
  if(aktionGehalten){ S.skipT=(S.skipT||0)+dt; if(S.skipT>INTRO_SKIP){ starteLevel(); return; } }
  else S.skipT=Math.max(0,(S.skipT||0)-dt*2);
  if(S.szeneT>=INTRO[S.szene].d){ S.szene++; S.szeneT=0;
    if(S.szene>=INTRO.length) starteLevel(); else piep(440,.05,'sine',.03); } }

/* ==========================================================================
   HELFER
   ========================================================================== */
/* Jeder Blitz laeuft ueber FX (nacht/komfort.js) und hoechstens dreimal je
   Sekunde - auch ohne Flackerschutz (WCAG 2.3.1). */
function blitze(a){
  if(S.blitzSperre>0) return;
  S.blitz=a; S.blitzSperre=1/FX.hz(3);
}
function pruefeBlackout(){
  if(S.pegel<TUNE.blackoutBei||S.modus==='ende') return false;
  S.modus='ende'; S.gewonnen=false;
  S.faenger='BLACKOUT IM CLUB.'; SFX.aua();
  musikDo(m=>m.stinger('fail'));
  return true;
}
function tempoMultiplikator(){
  let m=1;
  if(S.pegel>TUNE.langsamAb) m*=1-(S.pegel-TUNE.langsamAb)/100;
  if(S.confidenceT>0) m*=TUNE.confidenceTempo;
  if(S.geknicktT>0) m*=TUNE.geknicktTempo;
  return Math.max(.25,m);
}
function reichweiteAktuell(){
  let r=TUNE.reichweite;
  if(S.confidenceT>0) r*=TUNE.confidenceReichweite;
  if(S.geknicktT>0) r*=TUNE.geknicktReichweite;
  return r;
}
/* Dreieckswelle - reiner Funktion von t, deshalb auf Tastatur und Touch
   exakt gleich, egal welcher Input den Treffer ausloest. */
function markerPos(t,tempo,breite){
  const cyc=breite*2; let x=(t*tempo)%cyc; if(x<0) x+=cyc;
  return x>breite?cyc-x:x;
}
function aktuellesFenster(){
  if(!S.mini) return TUNE.ansprechFenster;
  if(S.mini.art==='ex') return TUNE.exBreite;
  let f=TUNE.ansprechFenster;
  if(ladeCrew().includes('MORITZ')) f+=TUNE.ansprechBonus;
  if(S.pegel>=TUNE.mutAb) f+=TUNE.ansprechMutBonus;
  if(S.confidenceT>0) f+=TUNE.confidenceFensterBonus;
  return Math.min(TUNE.minigameBreite-4,f);
}
const aktuellesTempo=()=>S.mini&&S.mini.art==='ex'?TUNE.exTempo:TUNE.ansprechTempo;
function naechsteMitte(){
  const breite=TUNE.minigameBreite, fenster=aktuellesFenster();
  return fenster/2+Math.random()*(breite-fenster);
}
function starteMinigame(art,ziel){
  S.modus='mini';
  S.mini={ art, ziel, runden:0, fehler:0, t0:S.t, mitte:0 };
  S.mini.mitte=naechsteMitte();
  S.vx=0;
  if(!hilfeTipp('leiste','E, WENN DER STRICH IM GRUENEN IST','JETZT, WENN DER STRICH IM GRUENEN IST')) zeigeHinweis(tasteText('E IM GRUENEN TREFFEN','IM GRUENEN TREFFEN'),2.5);
}
function pruefeMinigame(){
  const m=S.mini; if(!m) return;
  const breite=TUNE.minigameBreite, fenster=aktuellesFenster(), tempo=aktuellesTempo();
  const pos=markerPos(S.t-m.t0,tempo,breite);
  const treffer=Math.abs(pos-m.mitte)<=fenster/2;
  if(treffer){
    m.runden++; SFX.hit(); blitze(.2);
    const rundenZiel=m.art==='ex'?1:TUNE.ansprechRunden;
    if(m.runden>=rundenZiel){ beendeMinigame(true); return; }
    meldung(pick(['GUT','WEITER SO','PASST']),.9);
    m.mitte=naechsteMitte(); m.t0=S.t;
  } else {
    m.fehler++; SFX.miss();
    const fehlerMax=m.art==='ex'?0:TUNE.ansprechFehlerMax;
    if(m.fehler>fehlerMax){ beendeMinigame(false); return; }
    meldung(pick(['DANEBEN','NOCHMAL']),.9);
    m.mitte=naechsteMitte(); m.t0=S.t;
  }
}
function beendeMinigame(erfolgreich){
  const m=S.mini;
  if(m.art==='ex'){
    if(erfolgreich){ S.pegel=Math.min(TUNE.pegelMax,S.pegel+TUNE.exProSchluck);
      meldung('AUF EX',1.4); SFX.schluck(); }
    else { S.pegel=Math.min(TUNE.pegelMax,S.pegel+TUNE.exMissSchluck);
      meldung('DANEBEN GEKIPPT',1.4); SFX.nichts(); }
    S.mini=null; S.modus='spiel'; pruefeBlackout();
    return;
  }
  /* Tanzen - danach geht das Gespraech weiter, je nachdem wie es lief. */
  const z=m.ziel;
  S.mini=null; S.modus='spiel';
  if(erfolgreich){ SFX.erledigt(); S.confidenceT=TUNE.confidenceDauer; }
  else SFX.aua();
  speicherePegel(S.pegel);
  starteGespraech(BAUM_FUER[z.id], erfolgreich?'tanzGut':'tanzSchlecht', e=>gespraechEnde(z,e));
  return;
  S.mini=null; S.modus='spiel';
}
/* Stroboskop - reine Funktion von t, siehe TUNE (6). Lange, sanfte
   Verdunklung statt hartem Blitzen im Bildwiederholtakt. */
function stroboskop(){
  const phase=S.t%TUNE.strobeZyklus;
  if(phase<TUNE.strobeDauer){
    return { dunkel:TUNE.strobeMaxDunkel*Math.sin(Math.PI*(phase/TUNE.strobeDauer)), flacker:0 };
  }
  const nach=phase-TUNE.strobeDauer;
  if(nach<TUNE.strobeFlackerDauer){
    return { dunkel:0, flacker:TUNE.strobeFlackerMax*Math.sin(Math.PI*(nach/TUNE.strobeFlackerDauer)) };
  }
  return { dunkel:0, flacker:0 };
}


/* ==========================================================================
   WAS IN REICHWEITE IST
   Eine Stelle, die alle fragen: die Aktion, die Knopf-Aufschrift am Handy
   und das blinkende E. Sonst steht auf dem Knopf etwas anderes, als er tut.
   ========================================================================== */
function naechstesZiel(){
  const r=reichweiteAktuell();
  let bestes=null, d0=1e9;
  const pruefe=(obj,art,tiefeOk)=>{
    if(!tiefeOk) return;
    const d=Math.abs(obj.x-S.x);
    if(d<r&&d<d0){ bestes={art,obj}; d0=d; }
  };
  for(const z of ZIELE){
    if(z.stand!=='offen') continue;
    pruefe(z,'reden',tiefeNah(z.t,S.tiefe,TUNE.redeTiefe));
  }
  pruefe(BARTHEKE,'bar',!tiefeAn()||S.tiefe<=TUNE.barTiefe);
  pruefe(WASCHBECKEN,'wasser',!tiefeAn()||S.tiefe<=TUNE.barTiefe);
  pruefe(GARDEROBE,'garderobe',!S.garderobeFertig);
  pruefe(FOTO5,'foto',!MOMENT.hat(5));
  pruefe(RAUCHER1,'raucher',true);
  pruefe(RAUCHER2,'raucher',true);
  pruefe(LIEFERANT,'raucher',true);
  /* Der Ausgang zaehlt erst, wenn im Club etwas passiert ist - sonst
     verlaesst man ihn mit null Interaktionen, kaum dass man drin ist. */
  pruefe(AUSGANG,'tuer',S.warAktiv);
  /* Auf der Tanzflaeche ist E ohne anderes Ziel das Tanzen (TUNE 17). */
  if(!bestes&&ortBei(S.x).strobe) bestes={art:'tanzen',obj:TANZPUNKT};
  return bestes;
}

/* ==========================================================================
   GESPRAECHE UND IHRE FOLGEN
   Die Baeume setzen Zuneigung und Flags. Was danach im Club passiert,
   steht hier an einer Stelle.
   ========================================================================== */
function redeMit(z){
  /* Der Pegel lebt in diesem Level in S.pegel, die Bedingungen der Baeume
     lesen ihn aus dem Speicher. Vorher abgleichen, sonst gilt der Wert vom
     Levelstart - und "betrunken" waere nie freigeschaltet. */
  speicherePegel(S.pegel);
  S.vx=0; S.vt=0;
  /* Eine Abfuhr bleibt nicht unter vier Augen (siehe TUNE (15)) - die naechste,
     die man anspricht, hat schon davon gehoert. Nur einmal pro Figur, sonst
     wiederholt sich die Zeile bei jedem erneuten Ansprechen. */
  const abfuhrGehoert = !z._abfuhrGesagt && ZIELE.some(o=>o!==z&&o.stand==='nein');
  if(abfuhrGehoert) z._abfuhrGesagt=true;
  starteGespraech(BAUM_FUER[z.id], abfuhrGehoert?'startAbfuhr':'start', e=>gespraechEnde(z,e));
}
function gespraechEnde(z,e){
  S.pegel=ladePegel();        // Shots aus dem Gespraech zaehlen
  const m=S.marvin;
  if(e==='@tanz'){ starteMinigame('tanz',z); return; }
  if(e==='@ja'){
    if(m.ziel===z) m.wut=true;
    starteEcke(z); return;
  }
  if(e==='@nummer'){
    z.stand='nummer'; S.erfolge++;
    wirke({ruf:4, flag:'schreibt_'+z.id});
    if(m.ziel===z) m.wut=true;
    S.confidenceT=TUNE.confidenceDauer;
    if(z.id==='kira') S.kiraTschuessT=2.4;
    meldung('NUMMER VON '+z.name,2); SFX.erledigt();
    { const p=bildPos(); saftDo(s=>s.fund(p.x,p.y,'NUMMER!')); }
    return;
  }
  if(e==='@nett'){
    z.stand='nett'; wirke({ruf:2});
    meldung('FREUNDLICH AUSEINANDER',1.6); return;
  }
  if(e==='@nein'){
    /* Eine Abfuhr bleibt nicht unter vier Augen. Der Ruf sinkt - und mit
       ihm die Antworten, die bei den anderen noch gehen. */
    z.stand='nein'; S.abfuhren++;
    wirke({ruf:TUNE.abfuhrRuf, mut:-4});
    S.geknicktT=TUNE.geknicktDauer; S.confidenceT=0;
    meldung(S.abfuhren>1?'DAS SPRICHT SICH RUM':'AUA. ABFUHR',1.8); SFX.aua();
    saftDo(s=>s.schaden(0.3));
    return;
  }
  /* Neutral beendet: man darf nochmal hin. */
}

/* ==========================================================================
   DIE ECKE
   Erzaehlt statt gezeigt. Das Bild wird dunkel, die Zeilen kommen einzeln,
   man tippt weiter. Danach ist der Abend ein anderer.
   ========================================================================== */
function starteEcke(z){
  S.modus='ecke'; S.ecke={ z, i:0, t:0 }; S.vx=0;
}
function eckeWeiter(){
  const e=S.ecke; if(!e) return;
  if(e.t<0.35) return;              // kein versehentliches Durchtippen
  e.i++; e.t=0;
  if(e.i>=ECKE[e.z.id].length) eckeVorbei();
}
function eckeTakt(dt){
  const e=S.ecke; if(!e) return;
  e.t+=dt;
  if(e.t>3.4) eckeWeiter();
  aktionPuffer.length=0;
}
function eckeVorbei(){
  const z=S.ecke.z;
  S.ecke=null; S.modus='spiel';
  z.stand='ja'; S.erfolge++;
  wirke({ruf:8, mut:6, flag:'clubJa_'+z.id, mag:[z.name,15]});
  setzeFlag('schreibt_'+z.id);
  /* Kira faehrt mit dem Taxi - danach ist sie weg. */
  if(z.id==='kira'){ z.weg=true; S.kiraTschuessT=1.2; }
  S.confidenceT=TUNE.confidenceDauer; S.geknicktT=0;
  meldung('DER ABEND IST EIN ANDERER',2.4); SFX.sieg();
  { const p=bildPos(); saftDo(s=>s.fund(p.x,p.y,'ZUSAMMEN RAUS')); }
  /* Marvin hat es gesehen. Erfolg zieht den Rivalen an - so bricht die
     Schlaegerei aus, die im Plan steht, und zwar als Folge von etwas, das
     man selbst getan hat. */
  const m=S.marvin;
  if(m.da&&!m.fertig){ m.wut=true; m.ziel=null; zeigeHinweis('MARVIN HAT DAS GESEHEN',2.6); }
}

/* ==========================================================================
   MARVIN
   Geht dieselben Leute an wie du. Steht er lange genug ungestoert bei
   jemandem, mit dem du noch nicht geredet hast, ist sie fuer heute weg.
   Er zoegert, solange du daneben stehst - Konkurrenz sieht man.
   Nimmst du ihm eine weg, auf die er zuging, wird er sauer und stellt dich.
   ========================================================================== */
function marvinTakt(dt){
  const m=S.marvin;
  if(m.fertig) return;
  if(!m.da){
    /* Wer ihn vor der Tuer angepampt hat (Umweg auf der Karte), den sucht
       er frueher. */
    if(S.zeit<TUNE.marvinKommtNach*schwer().frist*(flag('marvinGereizt')?0.4:1)) return;
    m.da=true; m.x=30; m.t=0.5; setzeFlag('marvinKennt');
    meldung('MARVIN IST DA',1.8);
    /* Die Trikot-Szene laeuft ohne Stroboskop: Dauerlicht, kein Blitz. */
    if(!S.trikotGesehen&&S.modus==='spiel'){
      S.trikotGesehen=true; S.vx=0; S.vt=0; S.dunkel=0; S.flacker=0; S.blitz=0;
      starteGespraech(TRIKOT,'start',()=>{
        if(flag('marvinNachgerufen')) meldung('MARVIN HAT SICH UMGEDREHT.',2.4);
      });
      return;
    }
  }
  /* Wut: er kommt direkt auf dich zu. */
  if(m.wut){
    const dx=S.x-m.x;
    m.blick=Math.sign(dx)||1;
    m.x+=m.blick*TUNE.marvinTempo*1.8*dt;
    m.t+=(S.tiefe-m.t)*Math.min(1,2*dt);
    if(Math.abs(dx)<TUNE.marvinStellt&&S.modus==='spiel') marvinStellt();
    return;
  }
  if(m.pause>0){ m.pause-=dt; return; }
  if(!m.ziel||m.ziel.stand!=='offen'){
    const frei=ZIELE.filter(z=>z.stand==='offen'&&Math.abs(z.x-S.x)>40);
    frei.sort((a,b)=>Math.abs(a.x-m.x)-Math.abs(b.x-m.x));
    m.ziel=frei[0]||null; m.beiT=0;
    if(m.ziel) hilfeTipp('marvin','MARVIN WILL ZU IHR - STELL DICH DAZU','MARVIN WILL ZU IHR - STELL DICH DAZU');
  }
  if(!m.ziel) return;
  const zx=m.ziel.x+11, dx=zx-m.x;
  if(Math.abs(dx)>3){
    m.blick=Math.sign(dx); m.x+=m.blick*TUNE.marvinTempo*dt;
    m.t+=(m.ziel.t+0.06-m.t)*Math.min(1,2*dt);
    return;
  }
  m.blick=-1;
  if(Math.abs(S.x-m.ziel.x)<34){ m.beiT=Math.max(0,m.beiT-dt); return; }
  m.beiT+=dt;
  if(m.beiT>=(TUNE.marvinNimmt*schwer().frist)){
    m.ziel.stand='weg'; m.hat.push(m.ziel.id);
    meldung(m.ziel.name+' IST JETZT MIT MARVIN UNTERWEGS',2.4); SFX.aua();
    m.ziel=null; m.pause=TUNE.marvinPause;
  }
}
/* Zieht einen Satz, ohne einen schon gezogenen zu wiederholen, bis alle dran
   waren - dann neu mischen (ohne direkten Wiederholer an der Nahtstelle). */
function ambientZieheSatz(){
  if(!S.ambientKiste.length){
    S.ambientKiste=[...TUNE.CLUB_EREIGNISSE];
    for(let i=S.ambientKiste.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [S.ambientKiste[i],S.ambientKiste[j]]=[S.ambientKiste[j],S.ambientKiste[i]];
    }
    if(S.ambientKiste.length>1&&S.ambientKiste[S.ambientKiste.length-1]===S.ambientLetzter){
      [S.ambientKiste[0],S.ambientKiste[S.ambientKiste.length-1]]=
        [S.ambientKiste[S.ambientKiste.length-1],S.ambientKiste[0]];
    }
  }
  return S.ambientKiste.pop();
}
function ambientTakt(dt){
  S.ambientT-=dt;
  if(S.ambientT<=0){
    S.ambientLetzter=ambientZieheSatz();
    meldung(S.ambientLetzter,2.0);
    ereignisWirkung(S.ambientLetzter);
    if(S.ambientLetzter.indexOf('GLAS')>=0){
      const p=bildPos(); saftDo(s=>s.teilchen('glas',p.x,p.y-6,10));
    }
    S.ambientT+=TUNE.ambientAlle;
  }
}
/* Ein Club-Ereignis wirkt: LICHT AUS, NEBEL, DJ oder SHOT (TUNE 18). Die Zeit
   laeuft in wirkungTakt() ab; Lichtstaerke in efStaerke(). */
function ereignisWirkung(text){
  const art=TUNE.ereignisArt[text];
  if(!art||!S.ef[art]) return;
  const e=S.ef[art];
  if(e.rest<=0) e.alt=0;                 // neu einblenden, nicht schlagartig
  const dauer={ licht:TUNE.lichtAusDauer, nebel:TUNE.nebelDauer, dj:TUNE.djDauer, shot:TUNE.shotDauer }[art];
  e.rest=Math.max(e.rest,dauer);
}
function wirkungTakt(dt){
  for(const k of ['licht','nebel','dj','shot']){
    const e=S.ef[k];
    if(e.rest>0){ e.rest=Math.max(0,e.rest-dt); e.alt+=dt; }
  }
  if(S.tanzPoseT>0) S.tanzPoseT=Math.max(0,S.tanzPoseT-dt);
  if(S.shotPauseT>0) S.shotPauseT=Math.max(0,S.shotPauseT-dt);
}
/* 0..1: wie stark das Ereignis gerade wirkt. Weich ein- und ausgeblendet. */
function efStaerke(k){
  const e=S.ef[k];
  if(!e||e.rest<=0) return 0;
  return Math.min(1,e.alt/TUNE.ereignisEin,e.rest/TUNE.ereignisAus);
}
function marvinStellt(){
  const m=S.marvin; m.wut=false;
  S.vx=0; S.vt=0; S.warAktiv=true;
  saftDo(s=>s.schaden(0.6));
  starteGespraech(MARVIN_BAUM,'start',e=>{
    if(e==='@kampf') starteAuftakt();
    else { m.fertig=true; meldung(flag('marvinRueckzug')?'ER ZIEHT AB':'ER LACHT DICH AUS',1.8); }
  });
}

/* ==========================================================================
   DIE KLEINE SCHLAEGEREI
   Der Vorgeschmack aufs Finale. Im Stroboskop sieht man das Ausholen oft
   nicht - Blocken und Ausweichen in die Tiefe werden wichtiger als Kontern.
   Gewinnen ist nicht noetig: danach fliegen beide raus.
   ========================================================================== */
/* Zwei Karten vor dem Kampf (Anlauf 3 und Marvins Startschuss). */
function starteAuftakt(){
  S.auftakt=true; S.dunkel=0; S.flacker=0;
  S.szenen=[{ d:2.2, txt:'MORITZ: DU, ICH MUSS DIR WAS...' },{ d:1.6, txt:'MARVIN: JETZT.' }];
  S.modus='cutscene'; S.szene=0; S.szeneT=0; S.skipT=0;
}
function starteKloppe(){
  /* Im Stroboskop ist Ausweichen in die Tiefe die halbe Miete - hier geht
     sie an, sonst ist der Club flach. */
  setzeTiefe(true); S.tiefe=0.5;
  S.modus='kloppe'; S.kloppeStand='kampf';
  S.ich=kaempfer({ x:S.x, t:S.tiefe, blick:1, hp:TUNE.kloppeLeben, maxHp:TUNE.kloppeLeben });
  const mv=gegner('schlaeger', S.x+26, S.tiefe);
  mv.hp=mv.maxHp=TUNE.marvinHp; mv.marvin=true;
  S.gegner=[ mv ]; S.flitzerT=TUNE.flitzerVerzug; S.flitzerTiefe=Math.min(1,S.tiefe+0.25);
  S.marvin.fertig=true;
  if(!hilfeTipp('kampf-tasten','GOLD: E KONTERT. SHIFT BLOCKT. LEER ROLLT','GOLD: SCHLAG KONTERT. BLOCK UND AUSWEICHEN',6)) zeigeHinweis(tasteText('E SCHLAEGT - SHIFT BLOCKT - LEER ROLLT','SCHLAG - BLOCK - ROLLE: KNOEPFE RECHTS'),4);
  SFX.aua();
}
function kloppeVorbei(gewonnen){
  setzeTiefe(false);
  S.kloppeStand=gewonnen?'gewonnen':'verloren';
  wirke(gewonnen?{mut:8,ruf:6,flag:'clubKloppeGewonnen'}:{ruf:-4,flag:'clubKloppeVerloren'});
  S.ich=null; S.gegner=[];
  starteCutscene('rausschmiss');
}
function kloppe(dt){
  kampfStopTakt(dt);
  const z=kampfZeitFaktor(); if(z===0) return;
  if(S.flitzerT>0){ S.flitzerT-=dt; if(S.flitzerT<=0) S.gegner.push(gegner('flitzer', S.ich.x-30, S.flitzerTiefe)); }
  const d=dt*z, ich=S.ich;
  kaempferTakt(ich,d);
  const richtung=(rechtsAn?1:0)-(linksAn?1:0);
  const rt=(runterAn?1:0)-(hochAn?1:0);
  if(ich.zustand==='frei'||ich.zustand==='block'){
    if(richtung){ ich.x+=richtung*TUNE.gehTempo*0.62*d; ich.blick=richtung; }
    if(rt) kampfTiefe(ich,rt,d);
  }
  ich.x=Math.max(14,Math.min(LEVEL_B-14,ich.x));
  S.x=ich.x; S.tiefe=ich.t;
  if(S.rolleGedrueckt){ S.rolleGedrueckt=false; rolle(ich, rt||(ich.t<0.5?1:-1)); }
  blocke(ich, !!S.blockAn && aktionPuffer.length===0);
  while(aktionPuffer.length){
    aktionPuffer.shift();
    rasteAufGegner(ich,S.gegner,TUNE.kloppeReich);
    let gekontert=false;
    for(const g of S.gegner){ if(g.hp<=0) continue;
      if(konterVersuch(ich,g,{reichweite:TUNE.kloppeReich})){ gekontert=true; SFX.hit(); break; } }
    if(!gekontert) schlage(ich);
  }
  if(ich.zustand==='schlag'){
    for(const g of S.gegner){ if(g.hp<=0) continue;
      const was=spielerTrifft(ich,g,{reichweite:TUNE.kloppeReich,schaden:1});
      if(was==='treffer'||was==='konter'||was==='gardebruch'){ SFX.hit();
        saftDo(s=>s.treffer(g.x-S.kamX,bodenY(g.t)-SPR.steh.length,S.blick,0.5)); break; } }
  }
  for(const g of S.gegner){ if(g.hp<=0) continue;
    gegnerTakt(g,d,ich);
    if(g.zustand==='schlag'){
      const was=loeseTreffer(g,ich,{reichweite:g.reichweite,schaden:1});
      if(was==='treffer'){ wackel(7); blitze(.3); SFX.aua(); saftDo(s=>s.schaden(0.7)); }
    }
  }
  if(S.gegner.every(g=>g.hp<=0)) kloppeVorbei(true);
  else if(ich.hp<=0) kloppeVorbei(false);
  kamera(dt);
}

/* ==========================================================================
   TANZEN IM TAKT (TUNE 17)
   Auf der Tanzflaeche E auf den Schlag. Gewertet wird der Abstand zum
   naechsten Viertel aus MUSIK.schlag(). Ohne Ton (null) laeuft eine eigene
   Uhr mit TUNE.tanzBpm, und unten mittig pulst ein Taktpunkt - damit es auch
   ohne Musik geht.
   ========================================================================== */
function tanzSchlag(){
  let s=null;
  try{ if(typeof MUSIK!=='undefined') s=MUSIK.schlag(); }catch(e){ s=null; }
  if(s&&isFinite(s.bisSchlag)&&isFinite(s.seitSchlag)) return { bis:s.bisSchlag, seit:s.seitSchlag, echt:true, idx:(s.takt|0)*4+((s.schritt|0)>>2) };
  const per=60/TUNE.tanzBpm, ph=((S.t%per)+per)%per;
  return { bis:per-ph, seit:ph, echt:false, idx:Math.floor(S.t/per) };
}
function tanzSchritt(){
  const s=tanzSchlag(), abst=Math.min(s.seit,s.bis), p=bildPos();
  if(abst<=TUNE.tanzFenster){
    S.tanzCombo++; S.tanzBeste=Math.max(S.tanzBeste,S.tanzCombo);
    S.tanzPoseT=TUNE.tanzPose; S.tanzSeite=-S.tanzSeite;
    SFX.hit();
    saftDo(f=>f.treffer(p.x,p.y,S.tanzSeite,Math.min(1,TUNE.tanzHitBasis+TUNE.tanzHitJe*S.tanzCombo)));
    saftDo(f=>f.popup(String(S.tanzCombo),p.x,p.y-12,P.gold));
    if(S.tanzCombo%TUNE.tanzRufAlle===0){
      wirke({ruf:TUNE.tanzRuf});
      S.confidenceT=TUNE.confidenceDauer;
      meldung('ON FIRE! RUF +'+TUNE.tanzRuf,1.6);
      saftDo(f=>f.erfolg(p.x,p.y-22,'ON FIRE!'));
      if(typeof ERFOLG!=='undefined') ERFOLG.gib('l5_tanz');
    }
  } else {
    S.tanzCombo=0;
    SFX.nichts();
    saftDo(f=>f.popup('AUS DEM TAKT',p.x,p.y-12,P.dim));
  }
}
/* Theke gratis (Ereignis SHOT): kein Auf-Ex-Spiel, jeder Druck ein Schluck.
   true = das Level ist durch (Blackout). */
function gratisShot(){
  if(S.shotPauseT>0){ meldung('GLEICH WIEDER',0.9); SFX.nichts(); return false; }
  S.pegel=Math.min(TUNE.pegelMax,S.pegel+TUNE.shotSchluck);
  S.shotPauseT=TUNE.shotPause;
  meldung('GRATIS SHOT!',1.4); SFX.schluck();
  const p=bildPos();
  saftDo(f=>{ f.teilchen('glas',p.x,p.y,8); f.erfolg(p.x,p.y-14,'PROST'); });
  return pruefeBlackout();
}

/* ==========================================================================
   RANG (TUNE.rang): Flirt 35, Tanz-Combo 25, Ruf 20, Zeit 20.
   ========================================================================== */
function rangPkt(w,schlecht,sehrGut,max){
  const f=(w-schlecht)/(sehrGut-schlecht);
  return Math.round(max*Math.max(0,Math.min(1,f)));
}
function rangAbschluss(){
  if(typeof WERTUNG==='undefined') return;
  const R=TUNE.rang;
  const flirtWert=ZIELE.reduce((s,z)=>s+(z.stand==='ja'?1:z.stand==='nummer'?0.85:z.stand==='nett'?0.35:0),0);
  const gut=ZIELE.filter(z=>z.stand==='ja'||z.stand==='nummer').length;
  const ruf=wert('ruf');
  const flirt=rangPkt(flirtWert,R.flirtSchlecht,R.flirtSehrGut,35);
  const tanz=rangPkt(S.tanzBeste,R.tanzSchlecht,R.tanzSehrGut,25);
  const rufP=rangPkt(ruf,R.rufSchlecht,R.rufSehrGut,20);
  const zeit=rangPkt(S.zeit,R.zeitSchlecht,R.zeitSehrGut,20);
  const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
  const zeilen=[
    { name:'FLIRT', wert:gut+'/3', pkt:flirt },
    { name:'TANZ',  wert:'X'+S.tanzBeste, pkt:tanz },
    { name:'RUF',   wert:String(Math.round(ruf)), pkt:rufP },
    { name:'ZEIT',  wert:min+':'+String(sek).padStart(2,'0'), pkt:zeit },
  ];
  WERTUNG.abschluss(5, Math.min(100,flirt+tanz+rufP+zeit), zeilen);
}

/* ==========================================================================
   ZEICHNEN DER NEUEN ELEMENTE (Bildschirmkoordinaten)
   ========================================================================== */
/* NEBEL: dunkler Schleier ueber allem, nur um den Spieler bleibt ein Kreis frei. */
function zeichneNebel(){
  const a=efStaerke('nebel'); if(a<=0) return;
  const cx=Math.round(S.x-S.kamX), cy=Math.round(bodenY(S.tiefe)-10), r=TUNE.nebelRadius;
  const g=ctx.createRadialGradient(cx,cy,r*0.5,cx,cy,r);
  g.addColorStop(0,'rgba(10,8,18,0)');
  g.addColorStop(1,'rgba(10,8,18,'+(0.93*a).toFixed(3)+')');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
}
/* Taktpunkt unten mittig: wird auf dem Schlag groesser und gelb. */
function zeichneTaktpunkt(){
  if(S.modus!=='spiel'||!ortBei(S.x).strobe) return;
  const s=tanzSchlag(), nah=Math.min(s.seit,s.bis);
  const f=Math.max(0,1-nah/0.2);
  const gr=2+Math.round(f*2), x=Math.round(W/2), y=H-40;
  ctx.globalAlpha=0.35+0.65*f;
  ctx.fillStyle=f>0.6?P.gold:P.neon2;
  ctx.fillRect(x-gr,y-gr,gr*2+1,gr*2+1);
  ctx.globalAlpha=1;
}
/* Status: aktive Ereignisse rechts unter der Uhr, die Combo links. */
function hudEreignisse(){
  if(S.tanzCombo>=2&&S.modus==='spiel') text('TANZ X'+S.tanzCombo,6,32,P.gold);
  const liste=[
    ['licht','LICHT AUS'], ['nebel','NEBEL'], ['dj','DJ SET'], ['shot','GRATIS SHOT'],
  ];
  let i=0;
  for(const [k,name] of liste){
    const e=S.ef[k]; if(!e||e.rest<=0) continue;
    const l=name+' '+Math.ceil(e.rest);
    text(l,W-textW(l)-6,14+i*8,P.neon2); i++;
  }
}

/* ==========================================================================
   WAS DIE KNOEPFE AM HANDY GERADE TUN
   ========================================================================== */
function mobilKontext(){
  const k=(typeof erzaehlKontext==='function')?erzaehlKontext():null; if(k) return k;
  if(S.modus==='titel')    return {aktion:'START',  zwei:null};
  if(S.modus==='intro'||S.modus==='cutscene'||S.modus==='ecke') return {aktion:'WEITER', zwei:null};
  if(S.modus==='ende')     return {aktion:S.gewonnen?'WEITER':'NOCHMAL', zwei:null};
  if(S.modus==='pause')    return {aktion:null, zwei:null};
  if(S.modus==='mini')     return {aktion:'JETZT', zwei:null};
  if(S.modus==='kloppe')   return {aktion:'SCHLAG', zwei:'ROLLE', block:true};
  const z=naechstesZiel();
  const txt=!z?null:z.art==='tanzen'?'TANZEN':z.art==='reden'?'REDEN'
    :z.art==='bar'?(S.ef.shot.rest>0?'GRATIS':'AUF EX'):z.art==='wasser'?'WASSER'
    :z.art==='garderobe'?'JACKE':z.art==='foto'?'FOTO':z.art==='raucher'?'REDEN':'RAUS';
  return {aktion:txt, zwei:null};
}

/* ==========================================================================
   AKTUALISIEREN
   ========================================================================== */
function update(dt){
  if(erzaehlTakt(dt)) return;
  S.t+=dt;
  S.blitz=Math.max(0,S.blitz-dt*2.2);
  S.blitzSperre=Math.max(0,(S.blitzSperre||0)-dt);
  if(S.hinweisT>0) S.hinweisT-=dt;
  if(S.meldungT>0) S.meldungT-=dt;
  if(S.modus==='pause'||S.modus==='titel') return;
  if(S.modus==='intro'){ intro(dt); return; }
  /* Waehrend eines Gespraechs steht der Club - auch die Uhr und Marvin. */
  if(gespraechAktiv()){ gespraechTakt(dt); aktionPuffer.length=0; return; }
  if(S.modus==='cutscene'){ cutscene(dt); kamera(dt); return; }
  if(S.modus==='ende'){ return; }
  if(S.modus==='ecke'){ eckeTakt(dt); return; }

  S.zeit+=dt;
  wirkungTakt(dt);
  const spanne=TUNE.endMinute-TUNE.startMinute;
  S.minute=TUNE.startMinute+Math.min(spanne,S.zeit/TUNE.levelSekunden*spanne);
  if(S.modus==='spiel'){
    if(S.warAktiv&&!S.zielRaus){ S.zielRaus=true; HILFE.ziel('HINTEN RECHTS RAUS ZUR AFTERHOUR'); }
    if(S.pegel>=50) hilfeTipp('zu-voll','ZU BETRUNKEN? WASSER AN DEN KLOS','ZU BETRUNKEN? WASSER AN DEN KLOS');
    if(wert('ruf')<40) hilfeTipp('ruf-40','RUF UNTER 40: BESTE ANTWORTEN WEG','RUF UNTER 40: BESTE ANTWORTEN WEG');
    if(S.confidenceT>0) hilfeTipp('confidence','CONFIDENCE: SCHNELLER, KEIN ANREMPELN','CONFIDENCE: SCHNELLER, KEIN ANREMPELN');
    { const nz=naechstesZiel(); if(nz&&nz.art==='bar') hilfeTipp('bar-pegel','ETWAS PEGEL MACHT MUTIG. ZU VIEL NICHT','ETWAS PEGEL MACHT MUTIG. ZU VIEL NICHT'); }
  }
  /* Um eins geht das Licht an. Keine Niederlage mehr - die Nacht geht
     weiter, nur mit dem, was man bis dahin geschafft hat. */
  if(S.minute>=TUNE.endMinute&&S.modus==='spiel'){ starteCutscene('licht'); return; }

  /* Stroboskop nur auf der Tanzflaeche */
  if(ortBei(S.x).strobe){ const st=stroboskop(); S.dunkel=st.dunkel; S.flacker=st.flacker; }
  else { S.dunkel=Math.max(0,S.dunkel-dt*3); S.flacker=0; }
  /* LICHT AUS legt sich ueber alles, auch ueber das Stroboskop (weich, TUNE 18). */
  S.dunkel=Math.max(S.dunkel,TUNE.lichtAusDunkel*efStaerke('licht'));

  if(!S.tanzHinweis&&ortBei(S.x).strobe){
    S.tanzHinweis=true;
    hilfeTipp('tanzen','AUF DEN BEAT E: TANZEN BRINGT RUF','AUF DEN BEAT TIPPEN: TANZEN BRINGT RUF');
  }

  if(pruefeBlackout()) return;
  if(S.pegel>0) S.pegel=Math.max(0,S.pegel-TUNE.pegelAbbau*dt);
  S.confidenceT=Math.max(0,S.confidenceT-dt);
  S.geknicktT=Math.max(0,S.geknicktT-dt);
  if(S.stolpernT>0){
    S.stolpernT=Math.max(0,S.stolpernT-dt);
    /* Wieder auf den Beinen: kleine Staubwolke, nicht nur ein Standbild. */
    if(S.stolpernT<=0){ const p=bildPos(); saftDo(s=>s.landung(p.x,p.y,0.4)); }
  }
  if(S.wasserT>0) S.wasserT-=dt;

  if(S.modus==='kloppe'){ kloppe(dt); return; }
  if(S.modus==='mini'){
    while(aktionPuffer.length){ aktionPuffer.shift(); pruefeMinigame(); }
    kamera(dt); return;
  }

  /* Anrempeln im Dunkeln - jetzt in der Flaeche: man kann auch hinter der
     Menge vorbei. */
  if(S.dunkel>TUNE.strobeGefahrAb&&S.stolpernT<=0&&S.confidenceT<=0){
    for(const tz of TANZER){
      if(Math.abs(tz.x-S.x)<TUNE.rempelRadius&&tiefeNah(tz.t,S.tiefe,0.14)){
        S.stolpernT=TUNE.stolpernDauer; S.vx=0; S.vt=0; wackel(4);
        SFX.stolper(); meldung('ANGERANNT',1.2);
        hilfeTipp('rempeln','IM DUNKELN STEHEN BLEIBEN','IM DUNKELN STEHEN BLEIBEN');
        saftDo(s=>s.schaden(0.4));
        break; } }
  }

  /* Bewegung. Tiefe ausgeschrieben statt bewegeTiefe(S,...): S.t ist die
     Spielzeit, siehe WEITER.md. */
  if(S.stolpernT<=0){
    const richtung=(rechtsAn?1:0)-(linksAn?1:0);
    if(richtung) S.blick=richtung;
    const hoechst=TUNE.gehTempo*tempoMultiplikator();
    if(richtung){
      S.vx+=richtung*TUNE.beschleunigung*dt;
      if(Math.abs(S.vx)>hoechst) S.vx=hoechst*Math.sign(S.vx);
    } else {
      const brems=TUNE.bremsung*dt;
      S.vx=Math.abs(S.vx)<=brems?0:S.vx-Math.sign(S.vx)*brems;
    }
    const rt=(runterAn?1:0)-(hochAn?1:0);
    S.vt+=(rt*TUNE.tiefeTempo*tempoMultiplikator()-S.vt)*Math.min(1,14*dt);
  } else S.vt=0;
  S.x+=S.vx*dt;
  S.x=Math.max(14,Math.min(LEVEL_B-14,S.x));
  S.tiefe=Math.max(0,Math.min(1,S.tiefe+S.vt*dt));

  if(tempo2D(S.vx,S.vt)>12){
    S.gehPhase+=tempo2D(S.vx,S.vt)*dt*.09;
    const n=Math.floor(S.gehPhase);
    if(n!==S.schritte){ S.schritte=n; if(n%2===0) SFX.schritt(); }
  }

  marvinTakt(dt);
  if(gespraechAktiv()) return;      // Marvin hat dich gerade gestellt
  ambientTakt(dt);
  /* Kiras Tschuess, kurz nachdem sie ins Taxi gestiegen ist (oder die
     Nummer gegeben hat). Nur einmal, nur im freien Spiel. */
  if(S.kiraTschuessT>0&&S.modus==='spiel'){
    S.kiraTschuessT-=dt;
    if(S.kiraTschuessT<=0&&!S.kiraTschuessGesagt){
      S.kiraTschuessGesagt=true; S.vx=0; S.vt=0; S.dunkel=0; S.flacker=0;
      starteGespraech(KIRA_TSCHUESS,'start');
      return;
    }
  }

  while(aktionPuffer.length){
    aktionPuffer.shift();
    const z=naechstesZiel();
    if(!z){ meldung(Math.abs(S.x-AUSGANG.x)<30&&!S.warAktiv?'ERST NOCH WAS ERLEBEN':'HIER IST NICHTS',1); SFX.nichts(); continue; }
    if(z.art==='tanzen'){ tanzSchritt(); continue; }
    S.warAktiv=true;
    if(z.art==='reden'){ redeMit(z.obj); return; }
    if(z.art==='bar'&&S.ef.shot.rest>0){ if(gratisShot()) return; continue; }
    if(z.art==='bar'){ starteMinigame('ex',z.obj); return; }
    if(z.art==='wasser'){
      if(S.wasserT>0){ meldung('GERADE ERST',0.9); SFX.nichts(); continue; }
      S.pegel=Math.max(0,S.pegel+TUNE.wasserPegel); S.wasserT=TUNE.wasserPause;
      meldung('KALTES WASSER INS GESICHT',1.6); SFX.schluck(); continue;
    }
    if(z.art==='tuer'){ starteCutscene('hinten'); return; }
    if(z.art==='garderobe'){
      S.garderobeFertig=true;
      starteGespraech(GARDEROBE_BAUM,'start');
      return;
    }
    if(z.art==='foto'){ if(MOMENT.fund(5)){ S.vx=0; } return; }
    if(z.art==='raucher'){ meldung(z.obj.satz,2.2); continue; }
  }
  kamera(dt);
}

/* ---- Kamera ---- */
function kamera(dt){
  const ziel=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2+S.blick*TUNE.blickVoraus));
  S.kamX+=(ziel-S.kamX)*Math.min(1,TUNE.kameraTraegheit*dt);
}

/* ==========================================================================
   CUTSCENE / SIEG
   ========================================================================== */
/* Semih kommt nur mit, wenn die Nacht im Club etwas hergegeben hat. Er
   kennt jeden - und er haengt sich nicht an jemanden, der leer ausgeht. */
const semihKommt=()=>S.erfolge>=1||flag('clubKloppeGewonnen')||wert('ruf')>=60;

/* Wie der Club endet, haengt davon ab, wie man rauskommt. */
function starteCutscene(grund){
  const z=[{ d:0.8, txt:'' }];
  if(grund==='rausschmiss') z.push(
    { d:2.4, txt:'DIE TUERSTEHER SIND SCHNELLER ALS GEDACHT.' },
    { d:2.4, txt:'ZWEI GREIFEN DICH. ZWEI GREIFEN MARVIN.' },
    { d:2.4, txt:flag('clubKloppeGewonnen')?'ER BLUTET. DU NICHT.':'DEINE LIPPE BLUTET.' },
    { d:2.4, txt:'UND DANN STEHST DU DRAUSSEN.' });
  else if(grund==='licht') z.push(
    { d:2.4, txt:'UM EINS GEHT DAS LICHT AN.' },
    { d:2.6, txt:'ALLE SEHEN PLOETZLICH SO AUS, WIE SIE SIND.' },
    { d:2.2, txt:'RAUS HIER.' });
  else z.push(
    { d:2.4, txt:'DU GEHST HINTEN RAUS.' },
    { d:2.2, txt:'DIE LUFT IST KALT UND TUT GUT.' });
  if(semihKommt()) z.push(
    { d:2.4, txt:'AN DER TUER STEHT SEMIH.' },
    { d:2.4, txt:'SEMIH KENNT JEDEN. AUCH DIE AFTERHOUR.', semih:true });
  else z.push(
    { d:2.6, txt:'KEINER WARTET AUF DICH. ALSO WEITER.' });
  z.push({ d:2.4, txt:'LEVEL 5 GESCHAFFT' });
  S.szenen=z;
  S.modus='cutscene'; S.szene=0; S.szeneT=0; S.skipT=0; SFX.sieg();
}
function levelGeschafft(){
  if(semihKommt()) speichereCrew('SEMIH');
  setzeKapitel(6);
  const best=ladeBest();
  if(best===null||S.zeit<best){ S.neueBestzeit=true;
    try{ localStorage.setItem(BEST_KEY,String(S.zeit)); }catch(e){} }
  /* Pegel wird immer geschrieben, auch unveraendert - Level 6 braucht den
     korrekten Startwert. */
  speicherePegel(S.pegel);
  musikDo(m=>m.stinger('sieg'));
  saftDo(s=>s.fund(W/2,H/2,'DRAUSSEN!'));
  /* Rang genau einmal pro Durchgang (WERTUNG, Stufe 2). */
  if(!S.rangFertig){ S.rangFertig=true; rangAbschluss(); }
}
function cutscene(dt){
  /* Der Kampfauftakt ist kurz und wird nicht uebersprungen-beendet. */
  if(S.auftakt){
    S.szeneT+=dt;
    if(S.szeneT>=S.szenen[S.szene].d){
      S.szene++; S.szeneT=0;
      if(S.szene>=S.szenen.length){ S.auftakt=false; S.modus='spiel'; starteKloppe(); }
    }
    return;
  }
  if(aktionGehalten){ S.skipT+=dt;
    if(S.skipT>0.7){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); return; }
  } else S.skipT=Math.max(0,S.skipT-dt*2);
  S.szeneT+=dt;
  const sz=S.szenen[S.szene];
  if(S.szeneT>=sz.d){
    /* Semih spricht an der Tuer, bevor die Szene weitergeht. */
    if(sz.semih){ sz.semih=false; starteGespraech(SEMIH_BAUM,'start'); return; }
    S.szene++; S.szeneT=0;
    if(S.szene>=S.szenen.length){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); }
  }
}
