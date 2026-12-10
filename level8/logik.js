/* ============================================================================
   NACHTSCHICHT - LEVEL 8: HEIMWEG - level8/logik.js
   Logik: Musik, Zustand S, neuesSpiel, Eingabe, Intro, update (Wettlauf, Abbiegungen), Finale, Abspann, Vor dem Kampf, Enden, der grosse Fight, Neustart, Rang.
   Teil von level8.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   neuesSpiel() wird am Ende des Zustands-Abschnitts einmal aufgerufen (wie zuvor); es braucht nur Engine, tune.js und daten.js.
   ========================================================================== */

/* Musik (nacht/musik.js): Song 'heimweg'. Auf dem Weg steigt das Tempo mit dem Licht,
   im Kampf die Spannung, im Finale der Abschnitt 'finale'. Gedaempft bei Pause, offenem
   Handy und Kapitelkarte. Ohne MUSIK passiert nichts. */
function musik(){
  if(typeof MUSIK==='undefined') return;
  const gedaempft=S.modus==='pause'||!!(window.HANDY&&window.HANDY.offen)
    ||(typeof kapitelAktiv==='function'&&!!kapitelAktiv());
  if(S.musikGedaempft!==gedaempft){ S.musikGedaempft=gedaempft; MUSIK.daempfen(gedaempft); }
  MUSIK.spiele('heimweg');
  const m=S.modus;
  const ab=(m==='finale'||m==='cutscene')?'finale':null;
  if(S.musikAb!==ab){ S.musikAb=ab; MUSIK.abschnitt(ab); }
  let w=0;
  if(m==='kampf') w=TUNE.spannungKampf;
  else if(m==='spiel') w=S.licht/100;
  else if(m==='finale'||m==='cutscene'||m==='ende') w=1;
  MUSIK.spannung(w);
  const tempo=m==='spiel'?Math.round(TUNE.tempoBasis+TUNE.tempoJeLicht*S.licht/100):null;
  if(S.musikTempo!==tempo){ S.musikTempo=tempo; MUSIK.tempo(tempo); }
}

const BEST_KEY='nachtschicht.bestzeit8';
const ladeBest=()=>ladeBestN(8);
const tempoBonus=()=>ladeCrew().includes('MAX FERDI')?1.15:1;

let S={};
/* Was nur fuer einen Heimweg gilt (Neustart und neues Spiel setzen es zurueck). */
const WEG_FLAGS=['marvinMitkommen','tschuessGesagt','bisGleichAmEnde',
  'tschuess_jonas','tschuess_dennis','tschuess_semih','tschuess_lea','tschuess_tobi'];
function neuesSpiel(){
  S={
    modus:'titel', t:0, zeit:0,
    spielerK:null, gegner:null, handlanger:[], flaschen:[],
    arena:0, arenaWechselT:0, hilfeT:0, blockAn:false, kampfGewonnen:false,
    x:40, y:BODEN, vx:0, vy:0, amBoden:true, letzterBoden:0, blick:1, gehPhase:0, schritte:0,
    kamX:0,
    pegel:ladePegel(),
    /* Jeder Umweg auf der Stadtkarte hat Zeit gekostet - die Sonne ist
       entsprechend schon weiter. */
    licht:Object.keys(NACHT.flags).filter(k=>k.startsWith('umweg_')&&NACHT.flags[k]).length*TUNE.lichtProUmweg,
    hinTreffer:{},
    meldung:'', meldungT:0, hinweis:'', hinweisT:0,
    ruettel:0,
    szene:0, szeneT:0, skipT:0,
    gewonnen:false, faenger:'', neueBestzeit:false,
    abb:abbiegungenPlanen(), fin:null, registriert:false,
    /* Neustart am Abschnitt: Schnappschuss des Wettlaufs, Ziel des Scheiterns, Zaehler */
    absch:null, retry:null, tschuessZahl:0, neustartGezeigt:false,
    ansage:'', ansageSatz:'', ansageT:0,
    musikAb:'start', musikTempo:null, musikGedaempft:null,
  };
  /* Was nur fuer diesen Heimweg gilt - ein Wiederholungsversuch (Leertaste im
     Endbildschirm) soll nichts aus dem letzten Durchgang mitbringen. */
  WEG_FLAGS.forEach(f=>setzeFlag(f,false));
  PLAUSCH.lade(PLAUSCH_ZEILEN);
  PLAUSCH.y=IS_TOUCH?56:H-11;   // frei von Meldung und Hinweis
  S.kamX=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2));
  if(typeof MUSIK!=='undefined') MUSIK.tempo(null);
  if(typeof WERTUNG!=='undefined') WERTUNG.reset();
}

function abbiegungenPlanen(){
  const crew=ladeCrew();
  const plan=ABBIEGER.filter(n=>crew.includes(n)).slice(0,TUNE.abbiegeBei.length)
    .map((name,i)=>({ name, x:Math.round(TUNE.abbiegeBei[i]*ZIEL_X), erledigt:false }));
  return { plan, fenster:null, steht:0, figur:null };
}
neuesSpiel();

/* ==========================================================================
   EINGABE
   ========================================================================== */

let linksAn=false, rechtsAn=false, sprungAn=false, aktionGehalten=false;
let sprungPuffer=[], aktionPuffer=[];

function druckSprung(){
  ensureAudio();
  if(erzaehlTaste()) return;
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){ neuesSpiel(); return; }
  if(S.modus==='pause'){ S.modus='spiel'; return; }
  if(S.modus==='cutscene'||S.modus==='finale') return;
  sprungPuffer.push(S.t); sprungAn=true;
}
function druckAktion(){
  if(erzaehlTaste()) return;
  if(typeof gespraechAktiv==='function'&&gespraechAktiv()){ ensureAudio(); gespraechBestaetigen(); return; }
  ensureAudio();
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){
    /* Kein Level 9 - E fuehrt zurueck zum Anfang des GANZEN Spiels.
       Leertaste (druckSprung) startet stattdessen nur dieses Level neu. */
    if(S.gewonnen){ location.href='index.html'; return; }
    /* Nach einem Scheitern: E = NOCHMAL am Abschnitt, Leertaste = GANZ VON VORN (druckSprung). */
    neustartAbschnitt(); return;
  }
  /* Finale und Abspann: jede Karte ist antippbar. */
  if(S.modus==='finale'){ finaleTippen(); return; }
  if(S.modus==='cutscene'){ if(S.szeneT>=TUNE.abspannFrei) S.szeneT+=99; return; }
  aktionPuffer.push(S.t);
}
/* Was P in diesem Level heisst. nacht/eingabe.js ruft es auf. */
/* Eigene Fassung (nicht pauseTasteSpiel aus nacht/hud.js): dieses Level hat mehrere Spielmodi. */
function pauseTaste(){
  if(S.modus==='pause'){ S.modus=S.vorPause||'spiel'; S.vorPause=null; return; }
  if(['spiel','kampf','reden','finale'].includes(S.modus)){ S.vorPause=S.modus; S.modus='pause'; }
}

addEventListener('keydown',e=>{
  if(keys[e.code]) return; keys[e.code]=true;
  if(['ArrowLeft','KeyA'].includes(e.code)){ e.preventDefault(); linksAn=true; }
  if(['ArrowRight','KeyD'].includes(e.code)){ e.preventDefault(); rechtsAn=true; }
  if(e.code==='Space'){ e.preventDefault(); druckSprung(); }
  if(['KeyE','Enter'].includes(e.code)){ e.preventDefault(); aktionGehalten=true; druckAktion(); }
});
addEventListener('keyup',e=>{ keys[e.code]=false;
  if(['ArrowLeft','KeyA'].includes(e.code)) linksAn=false;
  if(['ArrowRight','KeyD'].includes(e.code)) rechtsAn=false;
  if(['KeyE','Enter'].includes(e.code)) aktionGehalten=false;
  if(e.code==='Space') sprungAn=false; });
let rolleGedrueckt=false, hochAn=false, runterAn=false;

/* Knopf-Aufschriften fuer nacht/mobil.js. Im Kampf sind es andere Knoepfe
   als auf dem Heimweg - vorher zeigte das Handy im Finale SPRUNG und keinen
   Blockknopf. */
function mobilKontext(){
  const ek=(typeof erzaehlKontext==='function')?erzaehlKontext():null; if(ek) return ek;
  if(S.modus==='titel')    return {aktion:'START',  zwei:null};
  if(S.modus==='intro'||S.modus==='cutscene'||S.modus==='finale') return {aktion:'WEITER', zwei:null};
  /* Endbildschirm: E (Aktion) = ganzes Spiel neu, Leertaste (zwei) = nur dieses Level. */
  if(S.modus==='ende')     return S.gewonnen?{aktion:'GANZ NEU', zwei:'LEVEL 8'}:{aktion:'NOCHMAL', zwei:'GANZ VON VORN'};
  /* Das Abbiegefenster blendet TSCHUESS ein - ruhig, ohne Blinken. */
  if(S.modus==='spiel'&&S.abb&&S.abb.fenster) return {aktion:'TSCHUESS', zwei:'SPRUNG'};
  if(S.modus==='pause')    return {aktion:null, zwei:null};
  if(S.modus==='kampf')    return {aktion:'SCHLAG', zwei:'ROLLE', block:true};
  return {aktion:null, zwei:'SPRUNG'};
}
addEventListener('keydown',e=>{
  if(['ShiftLeft','ShiftRight'].includes(e.code)){ e.preventDefault(); if(S) S.blockAn=true; }
  /* Die Ausweichrolle lag bisher NUR auf dem alten Touch-Knopf - auf der
     Tastatur gab es sie im Finale gar nicht. Leertaste wie in Level 3 und 4. */
  if(e.code==='Space'&&S&&S.modus==='kampf'){ e.preventDefault(); rolleGedrueckt=true; }
  if(['ArrowUp','KeyW'].includes(e.code)) hochAn=true;
  if(['ArrowDown','KeyS'].includes(e.code)) runterAn=true;
});
addEventListener('keyup',e=>{
  if(['ShiftLeft','ShiftRight'].includes(e.code)&&S) S.blockAn=false;
  if(['ArrowUp','KeyW'].includes(e.code)) hochAn=false;
  if(['ArrowDown','KeyS'].includes(e.code)) runterAn=false;
});
addEventListener('blur',()=>{ linksAn=rechtsAn=sprungAn=aktionGehalten=false; });




/* ==========================================================================
   INTRO
   ========================================================================== */
function starte(){ neuesSpiel(); kapitelZeigen(8); S.modus='intro'; S.szene=0; S.szeneT=0; piep(330,.1,'sine',.04); }
function starteLevel(){ starteKonfrontation(); }
const INTRO_SKIP=0.5;   // so lange halten, dann ist das Intro vorbei
function intro(dt){ S.szeneT+=dt;
  /* Halten ueberspringt das ganze Intro, Tippen eine Szene. Level 1 hat
     sieben Szenen - beim zweiten Durchlauf war das siebenmal tippen. */
  if(aktionGehalten){ S.skipT=(S.skipT||0)+dt; if(S.skipT>INTRO_SKIP){ starteLevel(); return; } }
  else S.skipT=Math.max(0,(S.skipT||0)-dt*2);
  if(S.szeneT>=INTRO[S.szene].d){ S.szene++; S.szeneT=0;
    if(S.szene>=INTRO.length) starteLevel(); else piep(440,.05,'sine',.03); } }


/* ==========================================================================
   AKTUALISIEREN
   ========================================================================== */
function pruefeSonne(){
  if(S.licht<100||S.modus==='ende') return false;
  /* Wer auf den Sonnenaufgang wartet, verliert nicht gegen die Sonne - er
     sieht sie. Die Nacht endet dann genau hier. */
  if(endeWeg()==='sonne'){ starteFinale(); return true; }
  S.modus='ende'; S.gewonnen=false; S.retry='wettlauf';
  S.faenger='DIE SONNE HAT DICH ERWISCHT.'; SFX.erwischt();
  if(typeof MUSIK!=='undefined') MUSIK.stinger('fail');
  if(typeof SAFT!=='undefined') SAFT.schaden(1);
  return true;
}
function pruefeZiel(){
  if(S.x<ZIEL_X||!S.amBoden||S.modus==='ende') return false;
  if(typeof SAFT!=='undefined') SAFT.fund(Math.round(S.x-S.kamX),BODEN-20,'ZU HAUSE');
  starteFinale();
  return true;
}

/* ==========================================================================
   ABBIEGUNGEN
   Die Crew biegt nach und nach ab. Wer stehenbleibt, um Tschuess zu sagen,
   verliert Sonne: das ist die Frage der Nacht als Mechanik. Freiwillig, keine
   Strafe fuer Durchlaufen. Nur Figuren der Crew; sonst gibt es im Wettlauf
   keine Crew-Sprites und keine Crew-Bewegung.
   ========================================================================== */
/* Wie lange die Sonne bis 100 % braucht - der Schwierigkeitsfaktor frist macht es laenger oder kuerzer. */
function lichtDauer(){ return TUNE.lichtDauerBasis*schwer().frist; }
const sonneVorsprungOk=()=>S.licht<100-TUNE.abbiegeVorsprung*100/lichtDauer();
/* Wie hell ist es bei der Haustuer, wenn man ab hier ohne Pause und ohne
   Treffer weiterlaeuft? (Schatten eingerechnet, Anlauf 5 % Aufschlag.) */
function lichtBeiAnkunft(x,l){
  const v=TUNE.gehTempo*tempoBonus()*.95;
  for(let px=x;px<ZIEL_X;px+=20) l+=(100/lichtDauer())*lichtFaktorBei(px)*(20/v);
  return l;
}
/* Start-Sonne so begrenzen, dass ein sauberer Lauf ab x noch mit zwei Treffern Puffer ankommt. */
function sonneDeckeln(x){ let l=S.licht; while(l>0&&lichtBeiAnkunft(x,l)>100-2*TUNE.hindernisStrafe) l-=1; S.licht=Math.max(0,l); }
/* Ein Abschied darf den Heimweg nicht unschaffbar machen: nach den Kosten muss
   noch eine Reserve an Sonne bleiben, sonst biegt der Abbieger grusslos ab. */
const abschiedLeistbar=x=>lichtBeiAnkunft(x,S.licht+TUNE.abbiegeKosten*100/lichtDauer())
  <=100-TUNE.abbiegeReserve*100/lichtDauer();

function abbiegeTakt(dt){
  const A=S.abb; if(!A) return;
  if(A.steht>0) A.steht=Math.max(0,A.steht-dt);
  if(A.figur){ A.figur.rest-=dt; if(A.figur.rest<=0) A.figur=null; }
  if(A.fenster){
    A.fenster.rest-=dt;
    if(aktionPuffer.length){ tschuessRufen(A.fenster.name); return; }
    if(A.fenster.rest<=0){ A.fenster=null; S.hinweisT=Math.min(S.hinweisT,0); }
    return;
  }
  const p=A.plan.find(e=>!e.erledigt&&S.x>=e.x);
  if(!p) return;
  p.erledigt=true;
  /* Zu wenig Sonne-Vorsprung: der Abbieger geht grusslos. */
  if(!sonneVorsprungOk()||!abschiedLeistbar(S.x)) return;
  const dauer=flag('kiraTschuess')?TUNE.abbiegeFensterKira:TUNE.abbiegeFenster;
  A.fenster={ name:p.name, rest:dauer, gesamt:dauer };
  A.figur={ name:p.name, rest:dauer };
  PLAUSCH.sag(p.name,'HIER LANG. BIS GLEICH.');
  zeigeHinweis(tasteText('E: TSCHUESS SAGEN (KOSTET ETWAS ZEIT)','TSCHUESS-KNOPF: ABSCHIED (KOSTET ZEIT)'),dauer);
}

/* Das Wort zum Abschied. Je Figur ein Zweig mit literalem Flag-Namen, damit
   flagcheck ihn liest. */
function tschuessRufen(name){
  const A=S.abb;
  S.tschuessZahl++;
  if(typeof SAFT!=='undefined') SAFT.erfolg(Math.round(S.x-TUNE.abbiegeAbstand-S.kamX),BODEN-26,'TSCHUESS');
  A.fenster=null; A.steht=TUNE.abbiegeKosten; A.figur={ name, rest:TUNE.abbiegeKosten };
  S.hinweisT=0; S.vx=0;
  const b=TUNE.abbiegeBeziehung;
  if(name==='DENNIS'){ wirke({flag:'tschuess_dennis', mag:['DENNIS',b]}); PLAUSCH.sag('DENNIS','PASST.'); }
  else if(name==='SEMIH'){ wirke({flag:'tschuess_semih', mag:['SEMIH',b]}); PLAUSCH.sag('SEMIH','ICH RUF AN. KENN DEINE NUMMER.'); }
  else if(name==='JONAS'){ wirke({flag:'tschuess_jonas', mag:['JONAS',b]}); PLAUSCH.sag('JONAS','EHRLICH? ICH SCHREIB DIR.'); }
  else if(name==='LEA'){ wirke({flag:'tschuess_lea', mag:['LEA',b]}); PLAUSCH.sag('LEA','SEITE 9. WARTE AB.'); }
  else if(name==='TOBI'){ wirke({flag:'tschuess_tobi', mag:['TOBI',b]}); PLAUSCH.sag('TOBI','05:17. BRUECKE. FALLS DU FRAGST.'); }
  piep(392,.07,'sine',.04);
}

function update(dt){
  /* Im Wettlauf darf geplauscht werden, sonst nicht (nacht/erzaehl.js). */
  PLAUSCH.sperre=S.modus!=='spiel';
  musik();                       /* vor der Kapitelkarte, damit die Musik dort gedaempft wird */
  if(erzaehlTakt(dt)) return;
  S.t+=dt;
  if(S.modus==='pause') return;   // Pause am Handy: auch Kampf und Gespraech stehen still
  if(typeof gespraechAktiv==='function'&&gespraechAktiv()){ gespraechTakt(dt); aktionPuffer.length=0; return; }
  S.ruettel=Math.max(0,S.ruettel-dt*16);
  if(S.hinweisT>0) S.hinweisT-=dt;
  if(S.meldungT>0) S.meldungT-=dt;
  if(S.ansageT>0) S.ansageT-=bildDt;   // Ansage laeuft in Echtzeit, auch in der Zeitlupe
  if(S.modus==='pause'||S.modus==='titel') return;
  if(S.modus==='intro'){ intro(dt); return; }
  if(S.modus==='kampf'){ kampf8(dt); return; }
  if(S.modus==='cutscene'){ cutscene(dt); return; }
  if(S.modus==='finale'){ finale(dt); return; }
  if(S.modus==='ende'){ return; }

  S.zeit+=dt;
  if(S.pegel>0) S.pegel=Math.max(0,S.pegel-TUNE.pegelAbbau*dt);
  abbiegeTakt(dt);
  const steht=S.abb&&S.abb.steht>0;

  /* --- Bewegung (gleiches Gefuehl wie in Level 2) --- */
  const richtung=steht?0:(rechtsAn?1:0)-(linksAn?1:0);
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
  if(steht) S.vx=0;     // Tschuess sagen: Tempo 0
  S.x+=S.vx*dt;
  S.x=Math.max(14,Math.min(LEVEL_B-14,S.x));

  if(S.amBoden&&Math.abs(S.vx)>12){
    S.gehPhase+=Math.abs(S.vx)*dt*.09;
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
      if(typeof SAFT!=='undefined') SAFT.landung(Math.round(S.x-S.kamX),BODEN-2,0.4); }
    S.vy=0; S.amBoden=true; S.letzterBoden=S.t; } else S.amBoden=false;

  /* Reine Menue-Eingaben in diesem Modus ignorieren (kein Reden/Suchen hier) */
  aktionPuffer.length=0;

  /* --- Die Sonne steigt, im Schatten langsamer --- */
  const faktor=lichtFaktorBei(S.x);
  S.licht=Math.min(100,S.licht+(100/lichtDauer())*faktor*dt);

  /* --- Hindernisse: einmaliger Treffer, wenn nicht hoch genug gesprungen --- */
  for(let i=0;i<HINDERNISSE.length;i++){
    if(S.hinTreffer[i]||steht) continue;
    const o=HINDERNISSE[i];
    const effX=o.art==='jogger'?o.x+Math.sin(S.t*TUNE.joggerTempo+i)*TUNE.joggerAmplitude:o.x;
    const breite=HIND_BREITE[o.art]||6;
    if(Math.abs(S.x-effX)<TUNE.warnAbstand&&S.modus==='spiel') hilfeTipp('sprung-halten','LEER HALTEN: HOEHER SPRINGEN','SPRUNG HALTEN: HOEHER SPRINGEN');
    if(Math.abs(S.x-effX)<TUNE.hindernisRadius+breite*.3&&S.y>BODEN-TUNE.hindernisHoehe){
      S.hinTreffer[i]=true;
      S.licht=Math.min(100,S.licht+TUNE.hindernisStrafe);
      S.ruettel=TUNE.hindernisRuettel;
      schuettle(TUNE.hindernisRuettel); if(typeof SAFT!=='undefined') SAFT.schaden(0.5);
      S.vx-=Math.sign(S.vx||1)*TUNE.hindernisKnockback;
      SFX.aua(); meldung(pick(['AUA','MIST','VORSICHT']),1.2);
    }
  }

  if(pruefeZiel()){ kamera(dt); return; }
  if(pruefeSonne()){ kamera(dt); return; }
  kamera(dt);
}

/* ---- Kamera ---- */
function kamera(dt){
  const ziel=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2+S.blick*TUNE.blickVoraus));
  S.kamX+=(ziel-S.kamX)*Math.min(1,TUNE.kameraTraegheit*dt);
}

/* ==========================================================================
   FINALE: SCHICHTWECHSEL
   Ziel erreicht (oder: auf den Sonnenaufgang gewartet). Eine Kartenfolge, ca.
   75 Sekunden, jede Karte antippbar, E halten springt zum Abspann. Wahlen
   laufen ueber starteGespraech (zeit:0, kein Druck). Hier sind nur MORITZ und
   MAX FERDI (beide gehen in Level 7 nie heim) plus Marvin, die Baeckerin und
   Ali; die Abbieger sind weg. Kein Blitz, kein Wackeln: der Himmel hellt ruhig
   auf.
   ========================================================================== */
const finDauer=txt=>Math.max(TUNE.finaleSchrittMin,TUNE.finaleBasis+TUNE.finaleJeZeichen*String(txt).replace(/\|/g,'').length);

function finaleSteps(){
  const F=S.fin, st=[];
  const karte=(txt,o)=>st.push(Object.assign({ txt, d:finDauer(txt) },o||{}));
  const wahl=(baum)=>st.push({ wahl:baum });
  const ort=FIN_ORT[F.ort]||FIN_ORT.heim;
  const uhr=(F.ort==='sonne'&&flag('tobiBruecke'))?'05:17':ort.uhr;
  karte(ort.name+'. '+uhr+'.',{ col:P.gold, d:2.8 });

  /* Moritz, immer da */
  karte('MORITZ: ICH ZIEH IM SEPTEMBER WEG.|ICH HAB VIER ANLAEUFE GEBRAUCHT.');
  if(flag('moritzGeheimnis')) karte('DU: ICH WEISS.',{ d:3.0 });
  else {
    karte('DU: WAS?',{ d:2.4 });
    karte('MORITZ: DIE KARTONS. ICH HAB ES GEPLANT.|NUR NICHT, WIE MAN ES SAGT.');
  }
  if(flag('traumEinsicht')&&ladeCrew().includes('LEA'))
    karte('LEA (HANDY): DU DARFST STEHENBLEIBEN.|ES GEHT NICHTS KAPUTT.',{ handy:true });

  /* Marvin, nur wer ihn aus dem Club kennt */
  if(flag('marvinKennt')){
    const zeile=flag('fightFrieden')?'IHR HABT DAS TRIKOT NOCH. GUT.'
               :flag('fightGewonnen')?'IHR HABT DAS TRIKOT NOCH.':'KEIN STRESS.';
    st.push({ tu:()=>{ F.marvin=true; },
      wahl:{ start:{ wer:'MARVIN', text:zeile, zeit:0, wahl:[
        { txt:'Kommst du mit?', tu:{ flag:'marvinMitkommen', ruf:+4, mag:['MARVIN',6] }, geh:'@weiter' },
        { txt:"Mach's gut.", geh:'@weiter' },
        { txt:'(nicken)',    geh:'@weiter' },
        { txt:'Du hast mich gesehen, Marvin.', probe:{ruf:65}, tu:{ruf:+4, mag:['MARVIN',+6]}, geh:'@weiter' } ] } } });
    karte('*MARVIN SUMMT. WONDERWALL.*',{ d:3.0, col:P.dim,
      wenn:()=>flag('marvinMitkommen')||flag('fightFrieden') });
  }

  /* Die Baeckerin, dazu ein Hupton (kein Blitz) */
  karte('BAECKERIN: FRUEH DRAN HEUT.|BROETCHEN SIND GLEICH FERTIG.',
    { tu:()=>{ F.baeckerin=true; try{ piep(147,.22,'square',.05); }catch(e){} } });

  /* UNBEKANNT und Ali */
  if(!flag('handyZurueck')) karte('MORITZ HAELT DIR SEIN HANDY HIN.',{ d:3.0 });
  if(flag('wirEuchAuch')) karte('UNBEKANNT: WIR SEHEN EUCH.',{ d:3.4 });
  else wahl({ start:{ wer:'UNBEKANNT', text:'WIR SEHEN EUCH.', zeit:0, wahl:[
      { txt:'Wir euch auch.', tu:{ flag:'wirEuchAuch', ruf:+3 }, geh:'@weiter' },
      { txt:'Wer bist du?',   tu:{ ruf:-3 }, geh:'@weiter' },
      { txt:'Ich lass euch nicht vorbei.', probe:{mut:40}, tu:{ruf:+5}, geh:'@weiter' } ] } });
  karte('ALI: ICH MERK MIR GESICHTER.|MEIN VIERTEL PASST AUF SICH AUF.',{ tu:()=>{ F.ali=true; } });
  if(flag('aliNummer')) karte('ALI: DEINE NUMMER STAND AUF DER TUETE.',{ d:3.4 });
  else karte('ALI: KEINE TUETE. EGAL. GESICHT HAB ICH.',{ d:3.4 });

  /* Moritz: Tschuess (Knoten 3) */
  wahl({ start:{ wer:'MORITZ', text:'TSCHUESS.', zeit:0, wahl:[
    { txt:'Tschuess.',      tu:{ flag:'tschuessGesagt', mag:['MORITZ',6] }, geh:'@weiter' },
    { txt:'Bis gleich.',    tu:{ flag:'bisGleichAmEnde' }, geh:'@weiter' },
    { txt:'Bis September.', tu:{ flag:'bisGleichAmEnde' }, geh:'@weiter' },
    { txt:'Ich wuensch dir alles Gute.', probe:{ruf:45}, tu:{ruf:+3, mag:['MORITZ',+8]}, geh:'@weiter' } ] } });
  karte('MAX FERDI SETZT SICH ALS ERSTER.|DAS IST NEU.',{ tu:()=>{ F.maxSitzt=true; } });

  /* Der Schluessel */
  if(flag('schluesselVersprochen'))
    karte('ZWEI SCHLUESSEL IN DER HAND.|EINER ZUM RAUSKOMMEN. EINER ZUM HEIMKOMMEN.');
  else karte('EIN SCHLUESSEL IN DER HAND.|DER ZUM HEIMKOMMEN.');

  /* Das Polaroid kommt von selbst (Lea schickt es aufs Handy) */
  st.push({ auto:true, tu:()=>{ MOMENT.fund(8); F.dreh=true; } });

  karte('DIE SONNE KOMMT. DU RENNST NICHT MEHR.|ES IST GUT.',{ col:P.gold, d:5.5 });
  return st;
}

function starteFinale(){
  if(S.modus==='finale'||S.modus==='cutscene'||S.modus==='ende') return;
  S.modus='finale'; S.vx=0; S.skipT=0; S.hinweisT=0; S.meldungT=0;
  S.abb.fenster=null; S.abb.figur=null;
  S.fin={ i:-1, t:0, d:0, st:null, ort:endeWeg(), hell:66, marvin:false, baeckerin:false, ali:false,
          maxSitzt:false, dreh:false, steps:[] };
  S.fin.steps=finaleSteps();
  finaleWeiter();
}
function finaleWeiter(){
  const F=S.fin; if(!F) return;
  for(;;){
    F.i++;
    const st=F.steps[F.i];
    if(!st){ starteCutscene(); return; }
    if(st.wenn&&!st.wenn()) continue;
    F.st=st; F.t=0; F.d=st.auto?0:(st.d||0);
    if(st.tu) st.tu();
    if(st.wahl){
      starteGespraech(st.wahl,'start',()=>finaleWeiter());
      return;
    }
    return;
  }
}
/* Tippen: die Karte ist durch. Eine kurze Sperre, damit ein Doppeltipp nicht
   gleich zwei Karten schluckt. */
function finaleTippen(){
  const F=S.fin; if(!F||!F.st||F.st.wahl) return;
  if(F.t>=TUNE.finaleFrei) F.t=F.d;
}
function finale(dt){
  const F=S.fin; if(!F) return;
  F.t+=dt;
  /* Der Himmel hellt ruhig auf: nur Interpolation, kein Flackern. */
  const ziel=66+34*Math.min(1,Math.max(0,F.i)/Math.max(1,F.steps.length-1));
  F.hell+=(ziel-F.hell)*Math.min(1,dt*.8);
  if(aktionGehalten){ S.skipT+=dt;
    if(S.skipT>TUNE.ueberspringen){ starteCutscene(); return; }
  } else S.skipT=Math.max(0,S.skipT-dt*2);
  if(F.st&&!F.st.wahl&&F.t>=F.d) finaleWeiter();
}

/* ==========================================================================
   ABSPANN
   ========================================================================== */
function starteCutscene(){
  if(S.modus==='cutscene'||S.modus==='ende') return;
  /* Das Ende zaehlt, sobald der Abspann beginnt - dann stimmt auch die Zahl
     auf der Karte ENDEN GESEHEN. */
  if(!S.registriert){ S.registriert=true; endeRegistrieren(endeTitel()); }
  S.fin=null;
  S.szenen=baueEnde(); S.modus='cutscene'; S.szene=0; S.szeneT=0; S.skipT=0; S.vx=0; SFX.sieg();
}
function levelGeschafft(){
  if(typeof MUSIK!=='undefined') MUSIK.stinger('sieg');
  if(typeof ERFOLG!=='undefined'){
    ERFOLG.gib('nacht_durch');
    if(S.licht<60) ERFOLG.gib('l8_sonne');
  }
  rangAbschluss8();
  const best=ladeBest();
  if(best===null||S.zeit<best){ S.neueBestzeit=true;
    try{ localStorage.setItem(BEST_KEY,String(S.zeit)); }catch(e){} }
  /* Letztes Level - der Pegel wird nicht mehr gebraucht. Ein neuer Durchlauf
     ueber index.html soll wieder nuechtern anfangen. */
  speicherePegel(0);
}
function cutscene(dt){
  if(aktionGehalten){ S.skipT+=dt;
    if(S.skipT>TUNE.ueberspringen){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); return; }
  } else S.skipT=Math.max(0,S.skipT-dt*2);
  S.szeneT+=dt;
  if(S.szeneT>=S.szenen[S.szene].d){
    S.szene++; S.szeneT=0;
    if(S.szene>=S.szenen.length){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); }
  }
}

/* ==========================================================================
   VOR DEM KAMPF
   Wer Marvin im Club gesehen hat, trifft ihn wieder, und er weiss noch,
   wie es lief. Wer nicht, trifft einen Fremden, der seit dem Club hinter
   einem her ist.
   ========================================================================== */
const anfuehrerName=()=>flag('marvinKennt')?'MARVIN':'DER ANFUEHRER';
function vorDemKampf(){
  const wer=anfuehrerName();
  /* Wer Marvin nachgerufen oder ihm Wasser gegeben hat, wird so empfangen. */
  const auftakt =
      flag('marvinNachgerufen')  ? 'Du hast gerufen. Im Club. Ich hab es gehoert.'
    : flag('marvinWasser')       ? 'Danke fuer das Wasser. Das aendert nichts. Kein Stress.'
    : flag('clubKloppeGewonnen') ? 'Du schon wieder. Im Club hattest du Glueck.'
    : flag('clubGekniffen')      ? 'Der, der im Club gekniffen hat. Diesmal laeufst du nicht.'
    : flag('marvinRueckzug')     ? 'Deine Jungs sehen muede aus. Heute Nacht zaehlt das.'
    : flag('marvinKennt')        ? 'Wir haben noch was offen, du und ich.'
    :                              'Ihr lauft seit dem Club durch unsere Strasse.';

  /* Der seltene Weg: ohne Kampf nach Hause ist ein eigenes Ende. Entweder
     mutig UND angesehen (wie bisher) oder der Weg ueber Taten: Wasser gegeben
     und nachgerufen. Die Oder-Bedingung geht nur per JS, nicht per wenn:{}. */
  const mut=wert('mut');
  const friedenOffen =
      (flag('marvinKennt')&&mut>=60&&wert('ruf')>=65)
    ||(flag('marvinWasser')&&flag('marvinNachgerufen')&&mut>=40);

  /* Die Wahlen; die SMS-Frage steht nur beim ersten Mal da. */
  const wahlen=(ohneSms)=>{
    const w=[];
    if(!ohneSms&&flag('marvinKennt')) w.push({ txt:'Hast du die SMS auch gekriegt?', geh:'sms' });
    if(flag('angstZugegeben')) w.push({ txt:'Ich hab Angst. Aber ich geh nicht weg.', geh:'ehrlich' });
    if(friedenOffen) w.push({ txt:'Heute nicht. Geh nach Hause, Marvin.', geh:'frieden' });
    w.push({ txt:'Lass uns einfach vorbei.', geh:'lacht' });
    w.push({ txt:'Dann los.', geh:'@kampf', tu:{mut:2} });
    return w;
  };
  /* Laeuft die Bedenkzeit ab, gilt die letzte Wahl: "Dann los." (wie bisher). */

  return {
    start:{ wer, text:auftakt, wahl:wahlen(false), zeit:9, standard:9 },
    sms:{ wer, text:'Gleiche Nummer. Ich schreib so was nicht. Ich komm vorbei.',
      wahl:wahlen(true), zeit:9, standard:9 },
    ehrlich:{ wer, text:'...Das hat noch keiner zu mir gesagt. Egal. Komm.',
      tu:{flag:'mutigerKopf'}, geh:'@kampf' },
    lacht:{ wer, text:'Vorbei. Klar. Erst durch mich.', geh:'@kampf' },
    frieden:{ wer, text:'...Weisst du was. Du hast recht. Ich bin auch muede.',
      tu:{flag:'friedlich', ruf:10}, geh:flag('traumEinsicht')?'frieden2':'@frieden' },
    frieden2:{ wer, text:'...Lea hat auch zu mir gesagt: Man darf.', geh:'@frieden' },
  };
}
function starteKonfrontation(){
  /* Nur fuer diesen Versuch - sonst zaehlt ein Sieg von vorhin auch fuers
     Ende nach einer Niederlage jetzt. */
  ['fightGewonnen','fightVerloren','fightFrieden','friedlich','mutigerKopf'].forEach(f=>setzeFlag(f,false));
  S.modus='reden';
  starteGespraech(vorDemKampf(),'start',e=>{
    if(e==='@frieden'){
      setzeFlag('fightFrieden');
      sonneDeckeln(S.x);
      merkeWettlauf();
      S.modus='spiel'; meldung(anfuehrerName()+' GEHT EINFACH',2.4);
      zeigeHinweis('JETZT NACH HAUSE',3);
      return;
    }
    starteGrossenKampf();
  });
}

/* ==========================================================================
   DIE ENDEN
   Drei Wege (Level 7) mal drei Ausgaenge des Kampfes. Dazu Zeilen aus der
   ganzen Nacht - wer schreibt, wem man geholfen hat, wer fehlt.
   ========================================================================== */
const endeWeg=()=>flag('endeSonne')?'sonne':flag('endeWeiter')?'weiter':flag('endeHeim')?'heim':'heim';
/* friedlich wird nur im Frieden-Gespraech gesetzt, fightFrieden danach im selben Zug:
   beide zaehlen. Wer weder gewonnen noch Frieden hat, hat verloren (fightVerloren). */
const endeKampf=()=>(flag('fightFrieden')||flag('friedlich'))?'frieden':flag('fightGewonnen')?'gewonnen'
  :flag('fightVerloren')?'verloren':'verloren';
const endeTitel=()=>ENDE_WEG[endeWeg()]+' - '+ENDE_KAMPF[endeKampf()];

/* Zeilen hoechstens 44 Zeichen: lange Saetze brechen an Wortgrenzen um. */
function bricht44(txt){
  const aus=[];
  for(const zl of String(txt).split('|')){
    let z='';
    for(const w of zl.split(' ')){
      if(z&&(z+' '+w).length>44){ aus.push(z); z=w; } else z=z?z+' '+w:w;
    }
    aus.push(z);
  }
  return aus.join('|');
}

/* Der Abspann (Reihenfolge laut STORY-BIBEL Kap. 7): Weg und Kampf, die
   Frauen und das Handy, Marvin/Epilog/Chat/Album (epilog.js), Mama, Nachhall,
   Niewieder/Kater/Wolle (epilog.js), dann die Endkarten. */
function baueEnde(){
  const z=[{ d:1.0, txt:'' }];
  const karte=(txt,d=2.6)=>z.push({ d, txt:bricht44(txt) });
  const weg=endeWeg(), k=endeKampf();
  const p={ weg, kampf:k, anfuehrer:anfuehrerName() };
  if(weg==='heim'){
    karte('*DU SCHLIESST LEISE DIE HAUSTUER*',2.4);
    karte('DRAUSSEN WIRD ES HELL. ABER DU BIST DRIN.',2.2); }
  else if(weg==='weiter'){
    karte('IHR LAUFT AN DEINEM HAUS VORBEI.',2.4);
    karte('IRGENDWO HAT NOCH WAS OFFEN. IRGENDWO IST IMMER WAS OFFEN.',2.4); }
  else {
    karte('OBEN AUF DER BRUECKE SETZT IHR EUCH HIN.',2.4);
    karte('DIE SONNE KOMMT. KEINER SAGT WAS.',2.6); }

  if(k==='frieden') karte(anfuehrerName()+' IST EINFACH GEGANGEN. DAS REICHT.',2.4);
  else if(k==='gewonnen') karte('DEINE HAND TUT WEH. SIE WIRD HEILEN.',2.4);
  else karte('DEIN AUGE WIRD MORGEN BLAU SEIN. DU WIRST ES ERKLAEREN MUESSEN.',2.4);

  /* Wer schreibt - aus Level 5 und dem Traum in Level 6 (geantwortet_* aus handy.js) */
  const geantwortet={ mia:flag('geantwortet_mia'), sophie:flag('geantwortet_sophie'), kira:flag('geantwortet_kira') };
  for(const n of ['mia','sophie','kira']){
    const name=n.toUpperCase();
    if(flag('versprochen_'+n)){ karte('DEIN HANDY VIBRIERT. '+name+': BIST DU GUT HEIMGEKOMMEN?',2.6);
      if(geantwortet[n]) karte('DU HAST SOFORT ZURUECKGESCHRIEBEN.',2.2); }
    else if(flag('schreibt_'+n)){ karte('EINE NACHRICHT VON '+name+'. DU LIEST SIE ERST MITTAGS.',2.6);
      if(geantwortet[n]) karte('DU HAST SOFORT ZURUECKGESCHRIEBEN.',2.2); }
  }
  if(flag('kiraTschuess')) karte('KIRA HAT TSCHUESS GESAGT.|DU AUCH. DAS ZAEHLT.',2.6);
  if(flag('versprochen_kira')) karte('KIRA SCHICKT EIN FOTO VOM ERSTEN MORGEN|IN DER NEUEN STADT.',2.6);
  if(!flag('handyZurueck')){
    const n=(NACHT.nachrichten||[]).length;
    karte('DEIN HANDY LIEGT NOCH IM LEHRERZIMMER. '+n+' NACHRICHTEN.',2.4);
  }

  /* Marvin-Folie, Epilog je Crew-Figur, Gruppenchat, Album, Schluessel */
  abspannMitte(p).forEach(c=>z.push(c));

  /* Mama - aus den Nachrichten in handy.js */
  if(flag('mamaBescheid'))       karte('MAMA HAT GESCHLAFEN. DU HAST IHR JA GESCHRIEBEN.',2.4);
  else if(flag('mamaAngelogen')) karte('MAMA SITZT IN DER KUECHE. UM ZWOELF, HAST DU GESAGT.',2.6);
  else                           karte('IN DER KUECHE BRENNT NOCH LICHT. MAMA HAT GEWARTET.',2.6);
  karte('SIE SAGT NICHT, WORAUF.',2.4);
  if(flag('neleGeholfen'))  karte('NELE IST AUCH HEIMGEKOMMEN.',2.2);

  /* Die staerksten Nachhall-Zeilen dieses Durchlaufs (drei). */
  NACHHALL.filter(e=>e.wenn()).sort((a,b)=>b.g-a.g).slice(0,NACHHALL_ANZAHL)
          .forEach(e=>karte(e.txt,2.6));

  /* Was wir nie wieder erwaehnen, Kater, Wolle */
  abspannSchluss(p).forEach(c=>z.push(c));

  karte('ENDE: '+endeTitel(),2.6);
  karte('ENDEN GESEHEN: '+NACHT.gesehen.length+' VON '+ENDEN_ALLE.length,2.4);
  karte('PARTY GAME DRUNK',3.0);
  return z;
}

/* ==========================================================================
   DER GROSSE FIGHT
   Die Gruppe, die euch seit dem Club verfolgt, stellt euch auf dem Heimweg.

   Drei Phasen, und die Arena wechselt mit jeder: Strasse, Hinterhof,
   Baustelle. Jede Phase bringt etwas dazu, das die vorige Antwort entwertet -
   in Phase 2 Handlanger, die dich einkreisen, in Phase 3 unblockbare
   Angriffe und Wuerfe. Nur Blocken reicht dann nicht mehr.

   Verlieren beendet das Spiel NICHT. Es kostet Licht-Vorsprung fuer den
   Heimweg und faerbt das Ende ein.
   ========================================================================== */
function phase8(){
  const g=S.gegner; if(!g) return 1;
  const a=g.hp/KAMPF8.anfuehrerHp;
  return a<=0.34?3:a<=0.67?2:1;
}

function starteGrossenKampf(){
  S.modus='kampf';
  document.documentElement.classList.add('kampf');
  setzeTiefenband(KAMPF8.tiefeHinten,KAMPF8.tiefeVorne);
  /* Wer im Traum die Angst zugegeben und es ihm gesagt hat, steht
     fester. Ein Leben mehr ist viel in diesem Kampf - gemessen. */
  const leben=flag('mutigerKopf')?4:3;
  S.spielerK=kaempfer({ x:70, t:0.5, blick:1, hp:leben, maxHp:leben });
  S.gegner=kaempfer({ x:210, t:0.5, blick:-1, art:'anfuehrer',
    hp:KAMPF8.anfuehrerHp, maxHp:KAMPF8.anfuehrerHp,
    reichweite:KAMPF8.anfuehrerReich, pauseT:1.2, vorZustand:'frei' });
  S.handlanger=[]; S.flaschen=[]; S.arena=0; S.arenaWechselT=0;
  S.hilfeT=KAMPF8.hilfeIntervall; S.hilfeText='';
  S.blockAn=false;
  if(flag('taxiTipp')) zeigeHinweis('DER TAXIFAHRER HATTE RECHT: STEHENBLEIBEN, BLOCKEN, KONTERN',4);
  else if(!hilfeTipp('konter-gold','WARTE BIS DER BALKEN GOLD IST - DANN E','WARTE BIS DER BALKEN GOLD IST - DANN KONTER',4)) zeigeHinweis(tasteText('E IM GOLD: KONTER - SHIFT BLOCKT - LEER ROLLT','IM GOLD KONTERN - BLOCK - ROLLE'),4);
  hilfeTipp('kampf-tasten','GOLD: E KONTERT. SHIFT BLOCKT. LEER ROLLT','GOLD: SCHLAG KONTERT. BLOCK UND AUSWEICHEN',6);
  HILFE.ziel('UEBERSTEH DEN KAMPF');
  meldung(anfuehrerName()==='MARVIN'?'MARVIN UND SEINE LEUTE':'DIE HABEN AUF EUCH GEWARTET',2);
}

/* Waehrend der RUNDE-Ansage (y ca. 50-105) steigt dort kein Popup (wie Level 4, TUNE.popupBeiAnsage).
   SAFT.popup wird einmal umhuellt, damit auch Popups aus nacht/ (Erfolge, Ruf) mitgezaehlt sind. */
(function(){
  if(typeof SAFT==='undefined'||!SAFT.popup||SAFT.popup.ansageGuard8) return;
  const alt=SAFT.popup;
  const neu=function(txt,x,y,farbe){
    if(!TUNE.popupBeiAnsage&&typeof S!=='undefined'&&S&&S.ansageT>0
       &&y>=TUNE.popupAnsageY0&&y<=TUNE.popupAnsageY1+14) return;   // Start unten bis 14 px darunter: steigt in den Bereich
    return alt.apply(SAFT,arguments);
  };
  neu.ansageGuard8=true; SAFT.popup=neu;
})();

function wechsleArena(neu){
  S.arena=neu; S.arenaWechselT=1.6;
  if(typeof SAFT!=='undefined') SAFT.zeitlupe(TUNE.zeitlupeFaktor,TUNE.zeitlupeSek);
  S.ansage='RUNDE '+(neu+1); S.ansageSatz=neu>=2?TUNE.ansageSatz3:TUNE.ansageSatz2;
  S.ansageT=TUNE.ansageSek;
  S.flaschen.length=0;
  meldung(ARENEN[neu].name,2);
  SFX.aua();
  /* Handlanger tauchen auf, sobald es in den Hinterhof geht. */
  if(neu+1>=KAMPF8.handlangerAb && !S.handlanger.length){
    for(let i=0;i<KAMPF8.handlangerAnzahl;i++)
      S.handlanger.push(gegner(i===0?'flitzer':'schlaeger',
        i===0?250:30, i===0?0.2:0.8));
  }
}

/* ---- Der Anfuehrer ---- */
function naechsterAngriff8(g){
  const ph=phase8();
  /* 'wurf' steht bewusst NICHT hier drin: der wird in anfuehrerTakt nach
     Entfernung gewaehlt. Im Test hat er sonst aus zwei Pixeln Entfernung
     geworfen - die Flasche traf im selben Bild, ohne Ausweichfenster. */
  let moeglich=['schwung','jab'];
  if(ph>=2) moeglich.push('ramme');
  if(ph>=3) moeglich.push('ramme');
  let art=pick(moeglich);
  if(g.letzteArt===art) g.serie=(g.serie||0)+1; else g.serie=0;
  if(g.serie>=2){ art=pick(moeglich.filter(a=>a!==art)); g.serie=0; }
  g.letzteArt=art;
  return art;
}
function starteAngriff8(g,art){
  const ph=phase8();
  /* Mit dem Tipp vom Taxifahrer kennt man sein Muster - sein Ausholen
     ist eine Spur laenger lesbar. */
  const k=(1-(ph-1)*KAMPF8.windupKuerzerProPhase)*(flag('taxiTipp')?1.15:1);
  g.art=art;
  g.ausholenDauer=(art==='schwung'?KAMPF8.schwungWindup
                  :art==='jab'?KAMPF8.jabWindup
                  :art==='ramme'?KAMPF8.rammeWindup:KAMPF8.wurfWindup)*k;
  g.schlagDauer=(art==='schwung'?KAMPF8.schwungSchlag
                :art==='jab'?KAMPF8.jabSchlag
                :art==='ramme'?KAMPF8.rammeSchlag:KAMPF8.wurfSchlag);
  g.unblockbarJetzt=(art==='ramme'||art==='wurf');
  g.fensterAnteil=KAMPF8.konterAnteil8;
  g.zustand='ausholen'; g.zT=0; g.trefferGesetzt=false;
  SFX.aua();
  if(art==='ramme') hilfeTipp('ramme','RAMME: NICHT KONTERN - LEER ROLLT','RAMME: NICHT KONTERN - ROLLE!');
  if(art==='wurf') hilfeTipp('wurf8','FLASCHE: NICHT KONTERN - ROLLEN!','FLASCHE: NICHT KONTERN - ROLLEN!');
}
function anfuehrerTakt(dt,ziel){
  const g=S.gegner;
  kaempferTakt(g,dt);
  if(g.hp<=0) return;
  g.blick=Math.sign(ziel.x-g.x)||g.blick;

  if(g.art==='ramme'){
    if(g.zustand==='ausholen') g.x+=g.blick*30*dt;
    if(g.zustand==='schlag')   g.x+=g.blick*165*dt;
  }
  /* Der Wurf loest beim Schlag eine Flasche aus, kein Nahkampftreffer. */
  if(g.art==='wurf'&&g.zustand==='schlag'&&!g.trefferGesetzt){
    g.trefferGesetzt=true;
    S.flaschen.push({x:g.x,t:g.t,vx:g.blick*KAMPF8.flascheTempo});
  }

  if(g.zustand==='frei'&&g.vorZustand!=='frei')
    g.pauseT=Math.max(0.22,KAMPF8.pause-(phase8()-1)*KAMPF8.pauseKuerzerProPhase);
  g.vorZustand=g.zustand;
  if(g.zustand!=='frei') return;

  g.pauseT-=dt;
  const dx=ziel.x-g.x, dtf=(ziel.t||0)-(g.t||0);
  const abstand=Math.abs(dx);

  /* Ab Phase 3 bleibt er auch mal weg und wirft. Die Flasche braucht dann
     eine halbe Sekunde - Zeit genug, um zur Seite oder in die Tiefe zu gehen. */
  if(g.pauseT<=0 && phase8()>=3 && abstand>KAMPF8.wurfAb){
    starteAngriff8(g,'wurf'); return;
  }

  const zuWeit=abstand>g.reichweite*0.8||Math.abs(dtf)>KAMPF.tiefeToleranz*0.8;
  if(g.pauseT>0||zuWeit){
    if(abstand>g.reichweite*0.75) g.x+=Math.sign(dx)*52*dt;
    if(Math.abs(dtf)>0.05) bewegeTiefe(g,Math.sign(dtf),dt,TIEFE.tempo*0.6,9);
    return;
  }
  starteAngriff8(g,naechsterAngriff8(g));
}

/* ---- Deine Crew mischt sich ein ----
   Wer dabei ist und dich mag, geht dazwischen. Wen du versetzt hast,
   schaut zu. Beziehung kommt aus nacht.js, Crew aus stand.js. */
function crewHilfeTakt(dt){
  const crew=ladeCrew();
  if(!crew.length) return;
  S.hilfeT-=dt;
  if(S.hilfeT>0) return;
  S.hilfeT=KAMPF8.hilfeIntervall;
  const willig=crew.filter(n=>beziehung(n)>=-20);
  if(!willig.length){ meldung('KEINER GEHT DAZWISCHEN',1.4); return; }
  const wer=pick(willig);
  /* Lieber einen Handlanger aufhalten als den Anfuehrer. */
  const ziel=S.handlanger.find(h=>h.hp>0)||S.gegner;
  ziel.zustand='getroffen'; ziel.betaeubt=KAMPF8.hilfeBetaeubung;
  S.hilfeText=wer+' GEHT DAZWISCHEN';
  meldung(S.hilfeText,1.6);
}

function kampf8(dt){
  kampfStopTakt(dt);
  const zdt=dt*kampfZeitFaktor();
  if(zdt<=0) return;
  const s=S.spielerK, g=S.gegner;

  if(S.arenaWechselT>0){ S.arenaWechselT-=zdt; return; }

  /* ---- Eingabe ---- */
  if(rolleGedrueckt){
    rolleGedrueckt=false;
    const r=(runterAn?1:0)-(hochAn?1:0);
    rolle(s,r||(s.t<0.5?1:-1));
  }
  blocke(s,!!S.blockAn && aktionPuffer.length===0);
  if(s.zustand==='frei'||s.zustand==='block'){
    const rx=(rechtsAn?1:0)-(linksAn?1:0);
    const langsamer=s.zustand==='block'?0.45:1;
    if(rx){ s.x+=rx*KAMPF8.gehTempo*langsamer*zdt; s.blick=rx; }
    const rt=(runterAn?1:0)-(hochAn?1:0);
    kampfTiefe(s,rt,zdt,langsamer);
  }
  s.x=Math.max(KAMPF8.arenaLinks,Math.min(W-KAMPF8.arenaRechts,s.x));

  while(aktionPuffer.length){
    aktionPuffer.shift();
    if(s.ausdauer<KAMPF.ausdauerSchlag){ meldung('AUSSER PUSTE',0.9); continue; }
    rasteAufGegner(s,[g].concat(S.handlanger),KAMPF8.anfuehrerReich);
    /* Konter zuerst - gegen den Anfuehrer und gegen jeden Handlanger. */
    let gekontert=konterVersuch(s,g,{schaden:2,unblockbar:g.unblockbarJetzt,konterAnteil:g.fensterAnteil});
    let kontertWer=g;
    if(!gekontert){
      for(const h of S.handlanger){
        if(h.hp>0&&konterVersuch(s,h,{schaden:2})){ gekontert=true; kontertWer=h; break; }
      }
    }
    if(gekontert){ S.ruettel=5; schuettle(5); SFX.warn(); meldung(pick(['SITZT','KONTER','BAM']),1.0);
      if(typeof SAFT!=='undefined'){ const p=bild8(kontertWer,14); SAFT.treffer(p.x,p.y,s.blick,1); }
      continue; }
    schlage(s);
  }

  kaempferTakt(s,zdt);
  anfuehrerTakt(zdt,s);
  for(const h of S.handlanger) if(h.hp>0) gegnerTakt(h,zdt,s,{tempoFaktor:0.9});
  crewHilfeTakt(zdt);

  /* ---- Flaschen ---- */
  for(const f of S.flaschen){ f.x+=f.vx*zdt; }
  S.flaschen=S.flaschen.filter(f=>{
    if(Math.abs(f.x-s.x)<7&&Math.abs(f.t-s.t)<=KAMPF.tiefeToleranz){
      if(s.unverwundbar<=0&&s.zustand!=='rolle'){
        s.hp-=KAMPF8.flascheSchaden; s.unverwundbar=KAMPF.unverwundbarNachTreffer;
        S.ruettel=5; schuettle(5); if(typeof SAFT!=='undefined') SAFT.schaden(0.5); SFX.aua(); meldung('FLASCHE',1.1);
      }
      return false;
    }
    return f.x>-10&&f.x<W+10;
  });

  /* ---- Treffer ---- */
  if(s.zustand==='schlag'&&!s.trefferGesetzt){
    let ziel=g;
    let r=loeseTreffer(s,g,{schaden:1});
    if(!r) for(const h of S.handlanger){ if(h.hp>0){ r=loeseTreffer(s,h,{schaden:1}); if(r){ ziel=h; break; } } }
    if(r==='treffer'){ S.ruettel=3; schuettle(3); SFX.warn();
      if(typeof SAFT!=='undefined'){ const p=bild8(ziel,14); SAFT.treffer(p.x,p.y,s.blick,0.5); } }
    else if(r==='block') meldung('GEBLOCKT',0.7);
  }
  if(g.zustand==='schlag'&&g.art!=='wurf'&&!g.trefferGesetzt){
    const r=loeseTreffer(g,s,{schaden:1,unblockbar:g.unblockbarJetzt,
      reichweite:g.reichweite,betaeubung:0.35});
    if(r==='treffer'||r==='gardebruch'){ S.ruettel=6; schuettle(6); if(typeof SAFT!=='undefined') SAFT.schaden(0.8); SFX.aua();
      meldung(g.art==='ramme'?'UMGERANNT':'VOLL DRAUF',1.2); }
    else if(r==='block'){ S.ruettel=2; schuettle(2); meldung('GEBLOCKT',0.7); }
    else if(r==='daneben') meldung('AUSGEWICHEN',0.9);
  }
  for(const h of S.handlanger){
    if(h.hp>0&&h.zustand==='schlag'&&!h.trefferGesetzt){
      const r=loeseTreffer(h,s,{schaden:1,reichweite:h.reichweite});
      if(r==='treffer'||r==='gardebruch'){ S.ruettel=4; schuettle(4); if(typeof SAFT!=='undefined') SAFT.schaden(0.6); SFX.aua(); meldung('VON HINTEN',1.0); }
    }
  }

  /* ---- Phasenwechsel ---- */
  const ph=phase8();
  if(ph-1>S.arena) wechsleArena(ph-1);

  /* ---- Ausgang ---- */
  if(s.hp<=0){ beendeGrossenKampf(false); return; }
  if(g.hp<=0){ beendeGrossenKampf(true); return; }
}

function beendeGrossenKampf(gewonnen){
  document.documentElement.classList.remove('kampf');
  S.kampfGewonnen=gewonnen;
  /* Niederlage als Scheitern (TUNE.kampfNiederlageEndet): kein Flag, kein Heimweg.
     Das Ende bietet NOCHMAL direkt am Kampf an. */
  if(!gewonnen&&TUNE.kampfNiederlageEndet){
    S.modus='ende'; S.gewonnen=false; S.retry='kampf';
    S.faenger=anfuehrerName()+' HAT EUCH AUFGEHALTEN.';
    if(typeof MUSIK!=='undefined') MUSIK.stinger('fail');
    SFX.aua(); return;
  }
  setzeFlag(gewonnen?'fightGewonnen':'fightVerloren');
  if(gewonnen){
    meldung('ER BLEIBT LIEGEN',2.2); SFX.sieg();
    aendereWert('ruf',12);
  } else {
    meldung('IHR KOMMT GERADE SO WEG',2.2); SFX.aua();
    aendereWert('ruf',-8);
    S.licht=Math.min(95,S.licht+KAMPF8.lichtStrafeBeiNiederlage);
  }
  sonneDeckeln(S.x);
  merkeWettlauf();
  S.modus='spiel';
  zeigeHinweis(gewonnen?'UND JETZT NACH HAUSE':'SONNE +'+KAMPF8.lichtStrafeBeiNiederlage+' - LOS, BEVOR SIE OBEN IST',3);
  hilfeTipp('sonne','OBEN DIE SONNE: DEINE UHR. SCHATTEN BREMST','OBEN DIE SONNE: DEINE UHR. SCHATTEN BREMST',5);
  HILFE.ziel('HEIM, BEVOR DIE SONNE OBEN IST');
}

/* ==========================================================================
   NEUSTART AM ABSCHNITT, SAFT-HELFER, RANG, PHASEN-ANSAGE
   Scheitern im Wettlauf: NOCHMAL startet am Wettlauf neu, mit dem Licht vom damaligen
   Start (kein Titel, kein Intro). Kampf nur mit TUNE.kampfNiederlageEndet, dann direkt
   der Kampf ohne Gespraech. Leertaste im Endbildschirm = GANZ VON VORN (druckSprung).
   ========================================================================== */
/* Schnappschuss beim Start des Weges (nach dem Gespraech oder nach dem Kampf). */
function merkeWettlauf(){ S.absch={x:S.x,licht:S.licht,zeit:S.zeit,pegel:S.pegel}; }
function hinweisNeustart(){
  if(S.neustartGezeigt) return;
  S.neustartGezeigt=true;
  zeigeHinweis('NOCHMAL VON HIER - OHNE TITEL UND INTRO',4);
}
function neustartAbschnitt(){
  if(S.retry==='kampf') return neustartKampf();
  if(S.retry==='wettlauf'&&S.absch) return neustartWettlauf();
  neuesSpiel();
}
function neustartWettlauf(){
  const k=S.absch;
  WEG_FLAGS.forEach(f=>setzeFlag(f,false));
  S.modus='spiel'; S.gewonnen=false; S.faenger=''; S.retry=null; S.fin=null;
  S.x=k.x; S.licht=k.licht; S.zeit=k.zeit; S.pegel=k.pegel; S.tschuessZahl=0;
  S.vx=0; S.vy=0; S.y=BODEN; S.amBoden=true; S.letzterBoden=S.t; S.ruettel=0;
  S.hinTreffer={}; S.abb=abbiegungenPlanen();
  S.kamX=Math.max(0,Math.min(LEVEL_B-W,S.x-W/2));
  S.meldung=''; S.meldungT=0; S.ansageT=0;
  sprungPuffer.length=0; aktionPuffer.length=0;
  hinweisNeustart();
}
function neustartKampf(){
  S.gewonnen=false; S.retry=null; S.faenger=''; S.ansageT=0; S.blockAn=false;
  sprungPuffer.length=0; aktionPuffer.length=0;
  starteGrossenKampf();
  hinweisNeustart();
}
/* Treffer-Wackeln: S.ruettel bleibt als Wert, das Bild wackelt ueber SAFT.trauma. */
function schuettle(n){ if(typeof SAFT!=='undefined') SAFT.trauma(Math.min(1,n/12)); }
/* Bildschirmposition eines Kaempfers im Kampf (dort gibt es keine Kamera). */
function bild8(k,hoch){ return {x:Math.round(k.x+4), y:Math.round(bodenY(k.t)-hoch)}; }

function linearAnteil(v,schlecht,gut){ return Math.max(0,Math.min(1,(v-schlecht)/(gut-schlecht))); }
function rangAbschluss8(){
  if(typeof WERTUNG==='undefined') return;
  const R=TUNE.rang;
  const k=endeKampf();
  const pLicht=Math.round(R.licht.punkte*linearAnteil(S.licht,R.licht.schlecht,R.licht.gut));
  const pKampf=R.kampf[k]||0;
  const n=(S.abb&&S.abb.plan)?S.abb.plan.length:0;
  const pTsch=n?Math.round(R.tschuess.punkte*Math.min(1,S.tschuessZahl/n)):R.tschuess.punkte;
  const pZeit=Math.round(R.zeit.punkte*linearAnteil(S.zeit,R.zeit.schlecht,R.zeit.gut));
  const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
  const KAMPF_WORT={frieden:'FRIEDEN',gewonnen:'GEWONNEN',verloren:'VERLOREN'};
  const zeilen=[
    {name:'LICHT',    wert:Math.round(S.licht)+'%',   pkt:pLicht},
    {name:'KAMPF',    wert:KAMPF_WORT[k]||'',         pkt:pKampf},
    {name:'TSCHUESS', wert:n?(S.tschuessZahl+' VON '+n):'KEINER DA', pkt:pTsch},
    {name:'ZEIT',     wert:min+':'+String(sek).padStart(2,'0'), pkt:pZeit},
  ];
  WERTUNG.abschluss(8,pLicht+pKampf+pTsch+pZeit,zeilen);
}

