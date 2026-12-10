/* ============================================================================
   NACHTSCHICHT - LEVEL 3: DER NACHTBUS - level3/logik.js
   Logik: Kloppe, Spielstand, Zustand, Eingabe, Intro, Sprint, Bus, Kamera, Cutscene, update.
   Teil von level3.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Reihenfolge der Abschnitte wie zuvor im Inline-Skript.
   ========================================================================== */

/* ==========================================================================
   DIE KLOPPE IM LETZTEN WAGGON
   Vor der Tuer stehen drei. Reden geht - auf vier verschiedene Arten.
   ========================================================================== */
const DIE_DREI = {
  start:{ wer:'DER MIT DER KAPPE', text:'Wo willst du hin? Das ist unsere tuer.',
    wahl:[
      { txt:'Wir sind zu viert. Geh zur seite.', wenn:{crew:'JONAS'},  geh:'zurueckgewichen' },
      { txt:'Verschwinde.',                      wenn:{mut:50},        geh:'angeblafft' },
      { txt:'Alles gut, ich warte.',                                   geh:'gewartet' },
      { txt:'Dann macht doch was.',                       tu:{ruf:-4}, geh:'kampf' },
    ], zeit:8, standard:2 },

  zurueckgewichen:{ wer:'DER MIT DER KAPPE', text:'Schon gut. Wir wollten sowieso raus.',
    tu:{ruf:6, flag:'busDurchDieCrew'}, geh:'abschied' },

  angeblafft:{ wer:'DER MIT DER KAPPE', text:'...na dann geh halt. Assi.',
    tu:{mut:5, ruf:3, flag:'busAngeblafft'}, geh:'abschied' },

  gewartet:{ wer:'DER MIT DER KAPPE', text:'Braver junge. Zehn euro und du darfst durch.',
    wahl:[
      { txt:'Hier.',            wenn:{geld:10}, geh:'gezahlt' },
      { txt:'Hab nichts dabei.',                geh:'kampf' },
    ], zeit:6, standard:1 },

  gezahlt:{ wer:'DER MIT DER KAPPE', text:'Siehst du. Geht doch.',
    tu:{geld:-10, mut:-6, ruf:-4, flag:'busGezahlt'}, geh:'abschied' },

  kampf:{ wer:'DER MIT DER KAPPE', text:'Dann machen wir was.',
    tu:{flag:'busKloppe'}, geh:'abschied' },

  /* Jeder der vier Ausgaenge endet hier (Story-Bibel: Kappe, erste Begegnung). */
  abschied:{ wer:'DER MIT DER KAPPE', text:'Den Namen merk ich mir nicht. Das Gesicht schon.', geh:'ende' },

  ende:null,
};

/* JONAS auf dem Sitz im hinteren Waggon. Nur mit Jonas in der Crew, einmal.
   Er hat Angst und sagt es. */
const JONAS_SITZ={
  start:{ wer:'JONAS', text:'Gleich der Club. Ich hab Angst.',
    wahl:[ { txt:'Ich auch.',        tu:{flag:'jonasAngstTeilen', mag:['JONAS',10]}, geh:'auch' },
           { txt:'Wird schon.',      tu:{mag:['JONAS',3]},  geh:'wird' },
           { txt:'Dann bleib hier.', tu:{mag:['JONAS',3]},  geh:'bleib' } ], zeit:9, standard:1 },
  auch:{ wer:'JONAS', text:'Echt? Du siehst so ruhig aus.', geh:'auch2' },
  auch2:{ wer:'DU', text:'Ich bin nur schneller im Verstecken.', geh:'auch3' },
  auch3:{ wer:'JONAS', text:'Das ist auch Angst.', geh:'ende' },
  wird:{ wer:'JONAS', text:'Ja. Klar. Wird schon. ...Hast du das Ticket?', geh:'ende' },
  bleib:{ wer:'JONAS', text:'Hier? Im Bus? Okay. Bis zur Haltestelle.', geh:'ende' },
  ende:null,
};

/* Plauschzeilen (Untertitelleiste, nacht/erzaehl.js). Pflichtinfo steht nie
   hier. Je Zeile hoechstens 44 Zeichen inkl. 'WER: '. */
const PLAUSCH_ZEILEN=[
  {id:'l3a', wer:'MORITZ',    text:'DER BUS RIECHT NACH DOENER.', nach:6, wenn:{flag:'umweg_1'}},
  {id:'l3b', wer:'MAX FERDI', text:'DAS IST DER DOENER.', nach:12, wenn:{flag:'umweg_1'}},
  {id:'l3c', wer:'ROCKY',     text:'WUFF.', ausloeser:'rocky'},
  {id:'l3d', wer:'JONAS',     text:'ICH SITZ NICHT GERN AM GANG.', nach:30, wenn:{crew:'JONAS'}},
  {id:'l3e', wer:'MORITZ',    text:'DU, ICH MUSS DIR WAS...', ausloeser:'kontrolle'},
  {id:'l3f', wer:'KONTROLLEUR', text:'FAHRSCHEINE, BITTE.', ausloeser:'kontrolle', nach:2},
  {id:'l3g', wer:'MAX FERDI', text:'REDEN WIR NIE WIEDER DRUEBER.', ausloeser:'notbremse'},
  {id:'l3h', wer:'ROCKY',     text:'WUFF.', ausloeser:'rockyAus'},
];

/* Der Kampf selbst. Zwei Gegner, unterschiedlich schnell - damit man lernt,
   dass ein Konter auf den Flitzer anders getimt ist als auf den Schlaeger. */
function starteKloppe(){
  /* Jetzt zaehlt die Tiefe: im Kampf ist sie das Ausweichen. */
  setzeTiefe(true);
  S.modus='kloppe'; S.kloppeStand='kampf'; S.kurve=null;
  S.ich=kaempfer({ x:S.x, t:TUNE.kloppeTiefe, blick:1,
                   hp:TUNE.kloppeLeben, maxHp:TUNE.kloppeLeben });
  S.tiefe=TUNE.kloppeTiefe;
  /* Drei, so viele wie im Gespraech stehen. Unterschiedlich schnell, damit
     man merkt, dass ein Konter auf den Flitzer anders getimt ist als auf
     den mit der Kappe. Der Anfuehrer haelt mehr aus - er ist der Grund,
     warum der Kampf laenger dauert als ein Schlagabtausch. */
  const kappe=gegner('schlaeger', TUNE.kloppeX+34, 0.52);
  kappe.hp=kappe.maxHp=3; kappe.anfuehrer=true;
  S.gegner=[ gegner('flitzer',   TUNE.kloppeX+20, 0.70),
             kappe,
             gegner('schlaeger', TUNE.kloppeX+58, 0.38) ];
  if(!hilfeTipp('kampf-tasten','GOLD: E KONTERT. SHIFT BLOCKT. LEER ROLLT','GOLD: SCHLAG KONTERT. BLOCK UND AUSWEICHEN',6)) zeigeHinweis(tasteText('E SCHLAEGT - SHIFT BLOCKT - LEER WEICHT AUS','SCHLAG - BLOCK - AUSWEICHEN: KNOEPFE RECHTS'),4); HILFE.ziel('UEBERSTEH DIE KLOPPE');
  SFX.warn();
}

function kloppeVorbei(gewonnen){
  setzeTiefe(false);
  S.kloppeStand = gewonnen ? 'gewonnen' : 'verloren';
  S.modus='spiel'; S.gegner=[]; S.ich=null;
  S.tiefe=TUNE.gangTiefe; S.unverwundbarT=TUNE.unverwundbarDauer;
  if(gewonnen){
    wirke({mut:8, ruf:8, flag:'busKloppeGewonnen'});
    meldung('SIE MACHEN PLATZ',2.2); SFX.sieg();
    mitSaft(s=>s.erfolg(W/2,60,'PLATZ!'));
  } else {
    /* Verlieren beendet nichts. Es kostet - und die Tuer ist trotzdem frei,
       weil sie dich nach dem Geld einfach stehen lassen. */
    wirke({geld:TUNE.kloppeGeld, ruf:-6, flag:'busKloppeVerloren'});
    meldung('SIE NEHMEN DAS GELD UND GEHEN',2.6); SFX.erwischt();
  }
}

function kloppe(dt){
  kampfStopTakt(dt);
  const z=kampfZeitFaktor(); if(z===0) return;
  const d=dt*z;

  const ich=S.ich;
  kaempferTakt(ich,d);
  S.tiefe=ich.t;

  /* Laufen und Ausweichen in der Flaeche */
  const richtung=(rechtsAn?1:0)-(linksAn?1:0);
  const rt=(runterAn?1:0)-(hochAn?1:0);
  if(ich.zustand==='frei'||ich.zustand==='block'){
    if(richtung){ ich.x+=richtung*TUNE.gehTempo*0.62*d; ich.blick=richtung; }
    if(rt) kampfTiefe(ich,rt,d);
  }
  ich.x=Math.max(TUNE.kloppeX-40,Math.min(BUS_B-14,ich.x));
  S.x=ich.x;

  if(S.rolleGedrueckt){ S.rolleGedrueckt=false; rolle(ich, rt||(ich.t<0.5?1:-1)); }
  blocke(ich, !!S.blockAn && aktionPuffer.length===0);

  /* Schlagen. Der Konter wird beim DRUECKEN geprueft, nicht wenn der
     eigene Schlag aktiv wird - sonst frisst die eigene Ausholzeit das
     ganze Fenster. Steht so auch in kampf.js. */
  while(aktionPuffer.length){
    aktionPuffer.shift();
    /* Erst auf die Hoehe des naechsten Gegners einrasten - wer knapp
       daneben steht, soll nicht ins Leere hauen, ohne zu wissen warum. */
    rasteAufGegner(ich,S.gegner,TUNE.kloppeReich);
    let gekontert=false;
    for(const g of S.gegner){
      if(g.hp<=0) continue;
      if(konterVersuch(ich,g,{reichweite:TUNE.kloppeReich})){ gekontert=true; SFX.warn(); break; }
    }
    if(!gekontert) schlage(ich);
  }

  if(ich.zustand==='schlag'){
    for(const g of S.gegner){
      if(g.hp<=0) continue;
      const was=spielerTrifft(ich,g,{reichweite:TUNE.kloppeReich,schaden:1});
      if(was==='treffer'||was==='konter'||was==='gardebruch'){
        SFX.stolper();
        const gx=g.x-Math.round(S.kamX);
        mitSaft(s=>s.treffer(gx,bodenY(g.t)-10,ich.blick,0.6));
        break;
      }
    }
  }

  for(const g of S.gegner){
    if(g.hp<=0) continue;
    gegnerTakt(g,d,ich);
    if(g.zustand==='schlag'){
      const was=loeseTreffer(g,ich,{reichweite:g.reichweite,schaden:TUNE.kloppeSchaden});
      if(was==='treffer'){ erschuettern(7); mitSaft(s=>s.schaden(0.6)); S.blitz=.4; SFX.erwischt(); }
      else if(was==='block') SFX.nichts();
    }
  }

  if(S.gegner.every(g=>g.hp<=0)) kloppeVorbei(true);
  else if(ich.hp<=0) kloppeVorbei(false);

  kamera(dt);
}

function zeichneKloppe(){
  zeichneTiefenlinien(Math.round(S.kamX)-4,Math.round(S.kamX)+W+4);
  for(const g of S.gegner) zeichneTiefenMarke(g,S.ich);
  const liste=[];
  for(const g of S.gegner){
    if(g.hp<=0) continue;
    liste.push({ t:g.t, mal:()=>{
      let rows = g.art==='flitzer'?SPR.schmal:(g.anfuehrer?SPR.breit:SPR.sitzend);
      const lauf=laufBild(g);
      if(lauf>=0&&(g.zustand==='frei'||g.zustand==='block')) rows=gehBeine(rows,lauf);
      const fuss=bodenY(g.t), y=fuss-rows.length;
      ctx.globalAlpha=.22; ctx.fillStyle='#000';
      ctx.fillRect(Math.round(g.x-3),Math.round(fuss),7,1); ctx.globalAlpha=1;
      /* Ausholen faerbt die Figur - das ist das Konterfenster, und das
         muss man sehen koennen, sonst ist der Konter Gluecksache.
         Gefaerbt wird der Sprite, nicht der Umriss: outline() kennt keine
         Farbe, das macht bild.js absichtlich nur einfarbig schwarz. */
      const tint = g.zustand==='ausholen' ? P.gold
                 : g.zustand==='block'    ? P.neon2
                 : g.zustand==='getroffen'? '#ff8080' : null;
      outline(rows,g.x-3,y,1,.55);
      if(g.blick<0) spriteFlip(rows,g.x-3,y,1,tint); else sprite(rows,g.x-3,y,1,tint);
      for(let i=0;i<g.maxHp;i++){
        ctx.fillStyle=i<g.hp?P.rot:'#2a2440';
        ctx.fillRect(Math.round(g.x-3+i*3),y-7,2,2);
      }
    }});
  }
  const ich=S.ich;
  liste.push({ t:ich.t, mal:()=>{
    const lauf=laufBild(ich);
    const rows = ich.zustand==='rolle' ? SPR.versteckt
               : ich.zustand==='schlag'||ich.zustand==='ausholen' ? SPR.geh[1]
               : lauf>=0 ? SPR.geh[lauf]
               : SPR.steh;
    const fuss=bodenY(ich.t), y=fuss-rows.length;
    if(ich.unverwundbar>0&&Math.floor(S.t*14)%2===0) return;
    ctx.globalAlpha=.26; ctx.fillStyle='#000';
    ctx.fillRect(Math.round(ich.x-3),Math.round(fuss),7,1); ctx.globalAlpha=1;
    const tint = ich.zustand==='block' ? P.neon2
               : ich.zustand==='getroffen' ? '#ff8080' : null;
    outline(rows,ich.x-3,y,1,.7);
    if(ich.blick<0) spriteFlip(rows,ich.x-3,y,1,tint); else sprite(rows,ich.x-3,y,1,tint);
  }});
  zeichneNachTiefe(liste);
}

/* Ausdauer- und Lebensbalken - ohne die sieht man nicht, warum ein
   Dauerblock irgendwann nicht mehr geht. */
function kloppeHud(){
  const ich=S.ich; if(!ich) return;
  for(let i=0;i<ich.maxHp;i++){
    ctx.fillStyle=i<ich.hp?P.rot:'#2a2440';
    ctx.fillRect(6+i*7,6,5,4);
  }
  const bw=54;
  ctx.fillStyle='#000a'; ctx.fillRect(4,13,bw+4,5);
  ctx.fillStyle='#2a2440'; ctx.fillRect(6,14,bw,3);
  ctx.fillStyle=ich.ausdauer<KAMPF.ausdauerSchlag?P.rot:P.neon2;
  ctx.fillRect(6,14,Math.round(bw*ich.ausdauer/KAMPF.ausdauerMax),3);
  textC('DIE TUER IST HINTER IHNEN',24,P.dim);
  /* Gleicher Balken wie beim Tuersteher: hier lernt man ihn zum ersten Mal. */
  zeichneAusholbalken(naechsterAngreifer(S.gegner,ich),null,34);
}

/* ==========================================================================
   SPIELSTAND
   ========================================================================== */


const BEST_KEY='nachtschicht.bestzeit3';
const ladeBest=()=>ladeBestN(3);
/* Max Ferdi (Level 1) laeuft in jedem Level 15% schneller - so im README versprochen. */
const tempoBonus=()=>ladeCrew().includes('MAX FERDI')?1.15:1;
/* Jonas (dieses Level) redet sich raus - baut Verdacht 20% langsamer auf,
   sobald er einmal freigeschaltet ist (bei einer Wiederholung dieses Levels). */
const verdachtMultiplikator=()=>ladeCrew().includes('JONAS')?0.8:1;
/* Der Pegel ist levelübergreifend - siehe TUNE-Kommentar. Hier wird nicht
   getrunken, er baut sich nur langsam weiter ab, wird aber unveraendert
   an Level 4 weitergereicht, sobald du gewinnst. */


/* ==========================================================================
   ZUSTAND
   ========================================================================== */
let S={};
function neuesSpiel(){
  /* Ein laufendes Gespraech ueberlebt sonst den Neustart: update() steigt
     bei gespraechAktiv() sofort wieder aus und nichts bewegt sich mehr.
     Aufgefallen beim Messen, als der zweite Testlauf komplett stillstand. */
  if(typeof GESPR!=='undefined') GESPR=null;
  setzeFlag('jonasAngstTeilen',false);   // Entscheidungsflag: Wiederholung wirkt nicht nach
  const startPegel=ladePegel();
  S={
    modus:'titel', t:0, zeit:0, letzteSzene:'sprint',
    x:30, y:BODEN, vx:0, vy:0, amBoden:true, letzterBoden:0, blick:1, gehPhase:0, schritte:0,
    kamX:0, pegel:startPegel,

    sprintZeit:0, stolperT:0, hindernisse:erzeugeHindernisse(),

    tiefe:TUNE.gangTiefe, vt:0,
    kloppeStand:'offen', ich:null, gegner:[], rolleGedrueckt:false, blockAn:false,
    /* ticket startet IMMER false, nie aus flag('busTicket') - der Flag ist
       eine Erinnerung fuer gespraechFolgen() in DIESEM Durchlauf, kein
       Dauerabo: sonst wirkt ein frueher gekaufter Fahrschein auch nach
       einem Neustart des Levels noch, ohne dass man ihn neu kauft. */
    ablenkT:0, ticket:false, geredet:{}, verrat:0,
    busZeit:0, verdacht:0, versteckt:null, hp:TUNE.leben+schwer().leben, unverwundbarT:0, warnGespielt:false,
    kontrolleure:erzeugeKontrolleure(),
    ruckelT:0, naechstesRuckel:TUNE.ruckelMin+Math.random()*(TUNE.ruckelMax-TUNE.ruckelMin),

    meldung:'', meldungT:0, hinweis:'', hinweisT:0,
    blitz:0,
    szene:0, szeneT:0, skipT:0, pausiertVon:null,
    gewonnen:false, faenger:'', neueBestzeit:false,
    kontrolleT:false, jonasSitzGesehen:false,
    /* Rang-Zaehler der Fahrt, Stand beim Einsteigen (fuer NOCHMAL AB BUS), Kurven */
    maxVerdacht:0, erwischtZahl:0, imBus:false, einstieg:null,
    kurve:null, kurveNaechste:TUNE.kurveAlle, daempfAn:undefined,
  };
  PLAUSCH.lade(PLAUSCH_ZEILEN);
  PLAUSCH.y=IS_TOUCH?56:H-11;   // frei von Hinweiszeilen und Verdachtsbalken
  S.kamX=Math.max(0,Math.min(SPRINT_B-W,S.x-W/2));
  if(typeof WERTUNG!=='undefined') WERTUNG.reset();
}
neuesSpiel();
/* Flach unterwegs, Tiefe nur in der Kloppe - siehe TIEFE_PRO_SEITE in
   welt.js. Der vierte Wert ist die Bodenlinie fuer den flachen Fall. */
setzeTiefenband(TUNE.tiefeHinten,TUNE.tiefeVorne,TUNE.tiefeWelt,BODEN);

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
  if(S.modus==='pause'){ S.modus=S.pausiertVon||'sprint'; return; }
  if(S.modus==='cutscene') return;
  sprungPuffer.push(S.t); sprungAn=true;
}
function druckAktion(){
  if(erzaehlTaste()) return;
  if(typeof gespraechAktiv==='function'&&gespraechAktiv()){ ensureAudio(); gespraechBestaetigen(); return; }
  ensureAudio();
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='ende'){
    if(S.gewonnen){ location.href='karte.html?nach=3'; return; }
    if(S.imBus){ neustartImBus(); return; }
    neuesSpiel(); return;
  }
  if(S.modus==='cutscene'){ S.szeneT+=99; return; }
  aktionPuffer.push(S.t);
}
/* Was P in diesem Level heisst. nacht/eingabe.js ruft es auf. */
/* Eigene Fassung (nicht pauseTasteSpiel aus nacht/hud.js): dieses Level hat mehrere Spielmodi. */
function pauseTaste(){
  if(!['sprint','spiel','kloppe','pause'].includes(S.modus)) return;
  if(S.modus==='pause'){ S.modus=S.pausiertVon||'sprint'; }
  else { S.pausiertVon=S.modus; S.modus='pause'; }
}

addEventListener('keydown',e=>{
  if(keys[e.code]) return; keys[e.code]=true;
  if(['ArrowLeft','KeyA'].includes(e.code)){ e.preventDefault(); linksAn=true; }
  if(['ArrowRight','KeyD'].includes(e.code)){ e.preventDefault(); rechtsAn=true; }
  if(['ArrowUp','KeyW'].includes(e.code)){ e.preventDefault(); hochAn=true; }
  if(['ArrowDown','KeyS'].includes(e.code)){ e.preventDefault(); runterAn=true; }
  if(['ShiftLeft','ShiftRight'].includes(e.code)){ e.preventDefault(); S.blockAn=true; }
  if(e.code==='Space'&&S.modus==='kloppe'){ e.preventDefault(); S.rolleGedrueckt=true; return; }
  if(e.code==='Space'){ e.preventDefault(); druckSprung(); }
  if(['KeyE','Enter'].includes(e.code)){ e.preventDefault(); aktionGehalten=true; druckAktion(); }
});
addEventListener('keyup',e=>{ keys[e.code]=false;
  if(['ArrowLeft','KeyA'].includes(e.code)) linksAn=false;
  if(['ArrowRight','KeyD'].includes(e.code)) rechtsAn=false;
  if(['ArrowUp','KeyW'].includes(e.code)) hochAn=false;
  if(['ArrowDown','KeyS'].includes(e.code)) runterAn=false;
  if(['ShiftLeft','ShiftRight'].includes(e.code)&&S) S.blockAn=false;
  if(['KeyE','Enter'].includes(e.code)) aktionGehalten=false;
  if(e.code==='Space') sprungAn=false; });
addEventListener('blur',()=>{ linksAn=rechtsAn=sprungAn=aktionGehalten=hochAn=runterAn=false;
  if(S) S.blockAn=false; });




/* ==========================================================================
   INTRO
   ========================================================================== */
const INTRO=[
  { d:2.2, txt:'22:00. DER LETZTE BUS FAEHRT GLEICH.' },
  { d:2.4, txt:'GERADE NOCH RAUS BEI MORITZ.' },
  { d:2.4, txt:'JETZT MUESST IHR SIE NOCH KRIEGEN.' },
  { d:2.0, txt:'LOS!' },
];
function starte(){ neuesSpiel(); S.modus='intro'; S.szene=0; S.szeneT=0; piep(330,.1,'sine',.04); kapitelZeigen(3); }
function starteSprint(){ S.modus='sprint'; S.letzteSzene='sprint';
  zeigeHinweis(tasteText('RENN NACH RECHTS - LEER SPRINGT','RENN NACH RECHTS - SPRUNG-KNOPF SPRINGT'),3.5); HILFE.ziel('ZUR HALTESTELLE - NACH RECHTS');
  piep(660,.08); setTimeout(()=>piep(990,.12),90); }
const INTRO_SKIP=0.5;   // so lange halten, dann ist das Intro vorbei
function intro(dt){ S.szeneT+=dt;
  /* Halten ueberspringt das ganze Intro, Tippen eine Szene. Level 1 hat
     sieben Szenen - beim zweiten Durchlauf war das siebenmal tippen. */
  if(aktionGehalten){ S.skipT=(S.skipT||0)+dt; if(S.skipT>INTRO_SKIP){ starteSprint(); return; } }
  else S.skipT=Math.max(0,(S.skipT||0)-dt*2);
  if(S.szeneT>=INTRO[S.szene].d){ S.szene++; S.szeneT=0;
    if(S.szene>=INTRO.length) starteSprint(); else piep(440,.05,'sine',.03); } }

/* ==========================================================================
   WAS DIE KNOEPFE AM HANDY GERADE TUN
   nacht/mobil.js fragt das ab. Im Bus ist E dreierlei: reden, verstecken,
   auftauchen - und am Handy sieht man die Figur nicht, weil der Daumen
   davor ist. Also sagt es der Knopf.
   ========================================================================== */
function mobilKontext(){
  const k=(typeof erzaehlKontext==='function')?erzaehlKontext():null; if(k) return k;
  if(S.modus==='titel')    return {aktion:'START',  zwei:null};
  if(S.modus==='intro')    return {aktion:'WEITER', zwei:null};
  if(S.modus==='cutscene') return {aktion:'WEITER', zwei:null};
  if(S.modus==='ende'){
    if(S.gewonnen) return {aktion:'WEITER', zwei:null};
    if(S.imBus)    return {aktion:'NOCHMAL AB BUS', zwei:'GANZ VON VORN'};
    return {aktion:'NOCHMAL', zwei:null};
  }
  if(S.modus==='pause')    return {aktion:null,     zwei:null};
  /* Im Sprint gibt es nur eine Sache zu tun: springen. */
  if(S.modus==='sprint')   return {aktion:null, zwei:'SPRINGEN'};

  if(S.modus==='kloppe')   return {aktion:'SCHLAG', zwei:'AUSWEICHEN', block:true};
  if(S.versteckt)          return {aktion:'RAUS', zwei:null};
  const f=naherFahrgast();
  if(f) return {aktion:f.ding?(f.id==='automat'?'TICKET':'BREMSE'):'REDEN', zwei:null};
  if(naheFoto())           return {aktion:'FOTO', zwei:null};
  if(naheVersteck())       return {aktion:'VERSTECKEN', zwei:null};
  return {aktion:null, zwei:null};
}


/* ==========================================================================
   TEIL 1: SPRINT ZUR HALTESTELLE
   ========================================================================== */
function sprint(dt){
  S.zeit+=dt; S.sprintZeit+=dt;
  if(TUNE.sprintSekunden-S.sprintZeit<=0){
    S.modus='ende'; S.gewonnen=false; S.faenger='DER BUS IST WEG'; SFX.verpasst();
    if(typeof MUSIK!=='undefined') MUSIK.stinger('fail');
    return;
  }
  S.stolperT=Math.max(0,S.stolperT-dt);

  const richtung=(rechtsAn?1:0)-(linksAn?1:0);
  if(richtung) S.blick=richtung;
  const langsam = S.pegel>TUNE.langsamAb ? 1-(S.pegel-TUNE.langsamAb)/100 : 1;
  const rampe = TUNE.sprintTempo+TUNE.sprintRampe*S.sprintZeit;
  const stolperFaktor = S.stolperT>0 ? (1-TUNE.stolperVerlust) : 1;
  const hoechst = rampe*tempoBonus()*langsam*stolperFaktor;
  const kontrolle = S.amBoden?1:TUNE.luftKontrolle;
  if(richtung){
    S.vx+=richtung*TUNE.beschleunigung*kontrolle*dt;
    if(Math.abs(S.vx)>hoechst) S.vx=hoechst*Math.sign(S.vx);
  } else {
    const brems=TUNE.bremsung*kontrolle*dt;
    S.vx=Math.abs(S.vx)<=brems?0:S.vx-Math.sign(S.vx)*brems;
  }
  S.x+=S.vx*dt;
  S.x=Math.max(14,Math.min(SPRINT_B-14,S.x));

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
  if(S.y>=BODEN){ S.y=BODEN;
    if(!S.amBoden){ SFX.landen(); mitSaft(s=>s.landung(S.x-S.kamX,BODEN,Math.min(1,S.vy/500))); }
    S.vy=0; S.amBoden=true; S.letzterBoden=S.t; } else S.amBoden=false;

  if(S.amBoden){
    for(const h of S.hindernisse){
      if(h.getroffen) continue;
      const dx=Math.abs((h.x+4)-S.x);
      if(dx<TUNE.hindernisBreite){ h.getroffen=true; S.stolperT=TUNE.stolperDauer; erschuettern(6);
        SFX.stolper(); meldung('AUA',1);
        mitSaft(s=>s.treffer(S.x-S.kamX,BODEN-6,-S.blick,0.35)); }
    }
  }

  aktionPuffer.length=0; // im Sprint gibt es nichts zum Anfassen

  kamera(dt);

  if(S.x>=SPRINT_B-20) starteBus();
}
function starteBus(){
  /* Entscheidungen, die nur fuer DIESE Fahrt gelten, muessen zurueck auf
     null. Sonst haette ein "Dann macht doch was" aus dem letzten Versuch
     beim naechsten Mal sofort wieder einen Kampf gestartet, auch wenn man
     gerade bezahlt hat - die Wahl stand ja schon im Speicherstand.
     Der Fahrschein bleibt: der ist bezahlt. */
  ['busSzene','busKloppe','notbremse','jonasDabei','busTipp',
   'busDurchDieCrew','busAngeblafft','busGezahlt',
   'busKloppeGewonnen','busKloppeVerloren'].forEach(f=>setzeFlag(f,false));
  S.modus='spiel'; S.letzteSzene='bus';
  S.x=EINSTIEG_X; S.y=BODEN; S.vx=0; S.vy=0; S.amBoden=true; S.blick=1; S.kamX=0;
  S.verdacht=0; S.versteckt=null; S.warnGespielt=false;
  /* Stand beim Einsteigen: genau dorthin springt NOCHMAL AB BUS zurueck. */
  S.einstieg={pegel:S.pegel, zeit:S.zeit};
  S.imBus=true; S.busZeit=0; S.kontrolleT=false; S.jonasSitzGesehen=false;
  S.maxVerdacht=0; S.erwischtZahl=0;
  S.kurve=null; S.kurveNaechste=TUNE.kurveAlle;
  if(!hilfeTipp('bus-ziel','ZUM AUSSTIEG GANZ RECHTS. NICHT AUFFALLEN','ZUM AUSSTIEG GANZ RECHTS. NICHT AUFFALLEN')) zeigeHinweis('KEIN TICKET. NICHT AUFFALLEN.',3); HILFE.ziel('ZUM AUSSTIEG GANZ RECHTS');
  SFX.einstieg();
}

/* SOFORTNEUSTART IM BUS (Hotline Miami): scheitert man im Bus, geht es direkt dort
   weiter - Pegel und Zeit wie beim Einsteigen, kein Titel, kein Intro, kein Sprint.
   Der Sprint scheitert anders und startet wie bisher ganz neu. */
function neustartImBus(){
  const e=S.einstieg;
  if(!e){ neuesSpiel(); return; }
  neuesSpiel();
  S.pegel=e.pegel; S.zeit=e.zeit;
  starteBus();
  meldung('ZURUECK IM BUS',2);
  if(!flag('busNeustartErklaert')){
    setzeFlag('busNeustartErklaert',true);
    zeigeHinweis('NOCHMAL AB BUS: DU STARTEST DIREKT IM BUS',3.5);
  }
}

/* KURVEN (Overcooked): alle kurveAlle Sekunden Busszeit kippt der Bus. Erst KURVE! mit
   Pfeil (Vorwarnung), dann ein Schub zur Seite. Gegenhalten geht. Im Versteck schiebt
   sie nichts. Die Sitzbloecke sind die Wand in der Tiefe, deshalb schiebt der Schub nur
   laengs im Gang und endet an den Busgrenzen. Laeuft nur im Bus (kein Gespraech). */
function kurveTakt(dt){
  S.kurveNaechste-=dt;
  if(!S.kurve&&S.kurveNaechste<=0){
    S.kurve={phase:'warn', t:0, dir:Math.random()<.5?-1:1};
    S.kurveNaechste+=TUNE.kurveAlle;
    if(!flag('kurveErklaert')){
      setzeFlag('kurveErklaert',true);
      zeigeHinweis('KURVE: DER BUS SCHIEBT DICH. GEGENHALTEN!',3.5);
    }
  }
  const k=S.kurve; if(!k) return;
  k.t+=dt;
  if(k.phase==='warn'&&k.t>=TUNE.kurveVorwarn){
    k.phase='schub'; k.t=0;
    mitSaft(s=>s.trauma(TUNE.kurveTrauma));
  }
  if(k.phase==='schub'){
    if(!S.versteckt) S.x=Math.max(EINSTIEG_X-10,Math.min(BUS_B-10,S.x+k.dir*TUNE.kurveSchub*dt));
    if(k.t>=TUNE.kurveDauer) S.kurve=null;
  }
}

/* Rang der Fahrt. Die Kriterien stehen in TUNE.rang; hier nur die Rechnung. */
function rangAbschluss(){
  if(typeof WERTUNG==='undefined') return;
  const R=TUNE.rang;
  const teil=(wert,k)=>{ const r=R[k];
    return Math.round(r.pkt*Math.max(0,Math.min(1,(wert-r.schlecht)/(r.gut-r.schlecht)))); };
  const zeitP=teil(S.zeit,'zeit'), vP=teil(S.maxVerdacht,'verdacht'),
        eP=teil(S.erwischtZahl,'erwischt'), fP=teil(MOMENT.hat(3)?1:0,'funde');
  const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
  WERTUNG.abschluss(3, zeitP+vP+eP+fP, [
    {name:'ZEIT',     wert:min+':'+String(sek).padStart(2,'0'), pkt:zeitP},
    {name:'VERDACHT', wert:String(Math.round(S.maxVerdacht)),   pkt:vP},
    {name:'ERWISCHT', wert:String(S.erwischtZahl),              pkt:eP},
    {name:'FUND',     wert:MOMENT.hat(3)?'JA':'NEIN',           pkt:fP},
  ]);
}

/* ==========================================================================
   TEIL 2: IM BUS
   ========================================================================== */
function naheVersteck(){
  let besten=null,d0=1e9;
  for(const v of VERSTECKE){
    /* Verstecke liegen alle in der Sitzreihe - wer im Gang steht, greift
       ins Leere. Damit ist auch das Verstecken eine Bewegung. */
    if(!tiefeNah(v.t!=null?v.t:TUNE.sitzTiefe,S.tiefe)) continue;
    const d=Math.abs(v.x-S.x);
    if(d<TUNE.versteckReichweite&&d<d0){ besten=v; d0=d; }
  }
  return besten;
}
/* Polaroid moment3 liegt auf dem Fenstersitz (Seitenreihe, kein Versteck). */
const FOTO3={ x:535, t:0.14 };
function naheFoto(){
  return !MOMENT.hat(3)&&S.modus==='spiel'&&!S.versteckt
    &&Math.abs(FOTO3.x-S.x)<TUNE.versteckReichweite*0.6&&tiefeNah(FOTO3.t,S.tiefe);
}
function verlasseVersteck(){ S.versteckt=null; SFX.auftauchen(); }
function ruckeln(){
  S.ruckelT=TUNE.ruckelDauer;
  S.naechstesRuckel=TUNE.ruckelMin+Math.random()*(TUNE.ruckelMax-TUNE.ruckelMin);
  S.vx+=(Math.random()-.5)*40;
  S.verdacht=Math.max(0,S.verdacht-TUNE.ruckelVerdachtNachlass);
  SFX.ruckel();
}
function erwischt(){
  S.hp--; S.verdacht=0; S.unverwundbarT=TUNE.unverwundbarDauer; S.warnGespielt=false;
  S.erwischtZahl++;
  /* Die Kontrolle beendet die Verfolgung. Ohne das blieb der Alarm stehen,
     der Verdacht war nach der Unverwundbarkeit sofort wieder voll, und man
     verlor alle drei Leben am selben Kontrolleur - in jedem einzelnen
     Testlauf exakt drei Kontrollen hintereinander. Er hat dich ja gerade
     kontrolliert; er faengt nicht sofort wieder von vorn an. */
  S.kontrolleure.forEach(k=>{ k.alarm=0; k.zielX=null; });
  S.x=Math.max(EINSTIEG_X-10,S.x-TUNE.erwischtRueckstoss);
  erschuettern(8); mitSaft(s=>s.schaden(1)); S.blitz=.5; SFX.erwischt();
  meldung(pick(['AUSWEIS BITTE','KONTROLLE','SIE DA']),1.6);
  if(S.hp<=0){
    S.modus='ende'; S.gewonnen=false; S.faenger='KEIN TICKET. RAUSGESCHMISSEN.';
    if(typeof MUSIK!=='undefined') MUSIK.stinger('fail');
  }
}

function bus(dt){
  S.zeit+=dt; S.busZeit+=dt;
  if(S.pegel>0) S.pegel=Math.max(0,S.pegel-TUNE.pegelAbbau*dt);

  S.naechstesRuckel-=dt;
  if(S.ruckelT>0) S.ruckelT-=dt;
  if(S.naechstesRuckel<=0) ruckeln();
  if(S.unverwundbarT>0) S.unverwundbarT-=dt;

  if(S.ablenkT>0){
    S.ablenkT-=dt;
    if(S.ablenkT<=0) S.kontrolleure.forEach(k=>{ k.zielX=null; });
  }

  /* Bewegung aus dem Versteck bricht es automatisch ab */
  if(S.versteckt&&(linksAn||rechtsAn||hochAn||runterAn)) verlasseVersteck();

  /* Tiefe. Ausgeschrieben statt bewegeTiefe(S,...): die Engine-Funktion
     schreibt auf obj.t - und S.t ist hier die Spielzeit. Der Aufruf wuerde
     jeden Frame die Uhr ueberschreiben, ohne dass etwas abstuerzt. */
  if(!S.versteckt&&tiefeAn()){
    const rt=(runterAn?1:0)-(hochAn?1:0);
    S.vt += (rt*TUNE.tiefeTempo-S.vt)*Math.min(1,14*dt);
    S.tiefe = Math.max(0,Math.min(1,S.tiefe+S.vt*dt));
    /* Wo Sitze stehen, kommt man nicht hinten durch. */
    for(const b of TUNE.sitzbloecke){
      if(S.x>b.von&&S.x<b.bis&&S.tiefe<b.tiefe){ S.tiefe=b.tiefe; S.vt=0; }
    }
  } else S.vt=0;

  const richtung = S.versteckt?0:(rechtsAn?1:0)-(linksAn?1:0);
  if(richtung) S.blick=richtung;
  if(!S.versteckt){
    const langsam=S.pegel>TUNE.langsamAb?1-(S.pegel-TUNE.langsamAb)/100:1;
    const hoechst=TUNE.gehTempo*tempoBonus()*langsam;
    if(richtung){ S.vx+=richtung*TUNE.beschleunigung*dt; if(Math.abs(S.vx)>hoechst) S.vx=hoechst*Math.sign(S.vx); }
    else { const brems=TUNE.bremsung*dt; S.vx=Math.abs(S.vx)<=brems?0:S.vx-Math.sign(S.vx)*brems; }
    S.x+=S.vx*dt;
    S.x=Math.max(EINSTIEG_X-10,Math.min(BUS_B-10,S.x));
    if(tempo2D(S.vx,S.vt)>12){ S.gehPhase+=tempo2D(S.vx,S.vt)*dt*.09; const n=Math.floor(S.gehPhase);
      if(n!==S.schritte){ S.schritte=n; if(n%2===0) SFX.schritt(); } }
  } else S.vx=0;

  kurveTakt(dt);

  while(aktionPuffer.length){
    aktionPuffer.shift();
    if(S.versteckt){ verlasseVersteck(); continue; }
    /* Reden geht vor Verstecken: wer direkt vor jemandem steht, meint den. */
    const f=naherFahrgast();
    if(f){
      if(f.id==='frau') PLAUSCH.ausloeser('rocky');
      const vorher={geld:wert('geld'),bremse:flag('notbremse'),szene:flag('busSzene')};
      starteGespraech(BAUM_FUER[f.id],'start',()=>gespraechFolgen(f,vorher));
      continue;
    }
    if(naheFoto()){
      if(MOMENT.fund(3)){
        if(typeof SAFT!=='undefined') SAFT.fund(FOTO3.x-S.kamX,bodenY(FOTO3.t)-12,'FOTO');
        else SFX.fund();
        S.vx=0;
      }
      continue;
    }
    const spot=naheVersteck();
    if(spot){ S.versteckt=spot.id; SFX.verstecken(); meldung('VERSTECKT',1); hilfeTipp('versteck-warten','BLEIB DRIN, BIS ER VORBEI IST','BLEIB DRIN, BIS ER VORBEI IST'); }
    else { meldung('HIER NICHT',0.8); SFX.nichts(); }
  }

  /* Moritz' zweiter Anlauf: der erste Kontrolleur betritt den Gang. */
  if(!S.kontrolleT&&S.busZeit>2.5){ S.kontrolleT=true; PLAUSCH.ausloeser('kontrolle'); }
  /* Jonas auf seinem Sitz, einmal, beim ersten Betreten des hinteren Waggons. */
  if(!S.jonasSitzGesehen&&S.x>=TUNE.waggonGrenzen[1]+20&&!S.versteckt&&ladeCrew().includes('JONAS')){
    S.jonasSitzGesehen=true; S.vx=0;
    starteGespraech(JONAS_SITZ,'start',null);
    return;
  }

  for(const k of S.kontrolleure){
    if(k.alarm>0) k.alarm-=dt;
    /* Verstecken bricht die Verfolgung ab - das ist der Zweck der
       Verstecke, und ohne das waere eine Jagd nicht mehr abzuschuetteln.
       Der Fahrschein tut das nicht mehr: er rettet nur noch die naechste
       Kontrolle, siehe erwischt()-Aufruf unten. */
    if(S.versteckt) k.alarm=0;

    /* Alarm geht vor allem anderen: er laesst seine Zone stehen und
       kommt hinterher. */
    if(k.alarm>0&&S.modus==='spiel'){
      const d=S.x-k.x;
      if(Math.abs(d)>2) k.blick=Math.sign(d);
      k.x+=k.blick*TUNE.jagdTempo*dt;
      k.t += Math.sign((S.tiefe-k.t)||0)*Math.min(Math.abs(S.tiefe-k.t),0.9*dt);
      continue;
    }

    /* Abgelenkt: sie verlassen ihre Zone und gehen zum Laerm. Solange sie
       unterwegs sind, schauen sie dorthin und nicht auf dich. */
    if(k.zielX!=null){
      const d=k.zielX-k.x;
      if(Math.abs(d)>3){ k.blick=Math.sign(d); k.x+=k.blick*TUNE.kontrolleurTempo*1.6*dt; }
      continue;
    }
    /* Zurueck auf Posten, nachdem die Ablenkung vorbei ist */
    if(Math.abs(k.x-k.heim)>60){
      const d=k.heim-k.x; k.blick=Math.sign(d);
      k.x+=k.blick*TUNE.kontrolleurTempo*1.2*dt; continue;
    }
    /* Sie stehen nicht auf einer festen Linie: wer im Gang pendelt,
       verschiebt seinen Kegel - damit gibt es keine Spur, die immer
       sicher ist. */
    k.t = k.heimT + Math.sin(S.busZeit*TUNE.kontrolleurPendelTempo + k.heim)*TUNE.kontrolleurPendel;
    if(k.pauseT>0){ k.pauseT-=dt; continue; }
    k.x+=k.blick*TUNE.kontrolleurTempo*dt;
    if(k.x>=k.maxX){ k.x=k.maxX; k.blick=-1; k.pauseT=TUNE.patrouillePause; }
    else if(k.x<=k.minX){ k.x=k.minX; k.blick=1; k.pauseT=TUNE.patrouillePause; }
  }

  if(!S.versteckt&&S.unverwundbarT<=0){
    /* Sichtkegel in der Flaeche: wer weit genug in der Sitzreihe ist,
       liegt seitlich ausserhalb und kommt vorbei. Genau davon lebt die
       Tiefe - ohne die Kappung in welt.js waere der Kegel am Ende so
       breit wie der Bus und Ausweichen braechte nichts. */
    let gesehen=false;
    for(const k of S.kontrolleure){
      if(imSichtkegel({x:k.x,t:k.t,blick:k.blick},{x:S.x,t:S.tiefe},
                      TUNE.sichtWeite,TUNE.kegelOeffnung)){
        gesehen=true;
        k.alarm=TUNE.jagdDauer;          // er hat dich, und er bleibt dran
      }
    }
    if(gesehen) hilfeTipp('bus-alarm','ER HAT DICH GESEHEN - VERSTECKEN!','ER HAT DICH GESEHEN - VERSTECKEN!');
    /* Wer verfolgt wird, wird auch dann verdaechtiger, wenn er gerade
       aus dem Kegel raus ist - sonst reicht ein Schritt zur Seite.
       Direkt neben dir geht es schnell: dann bleibt etwa eine Sekunde, um
       in ein Versteck zu kommen oder durch einen Durchgang zu sein.
       Bewusst KEIN sofortiges Zugreifen - das hat im Test jeden erwischt,
       der stehen geblieben ist, ohne dass der Balken je etwas gezeigt
       haette. Ein Tod ohne Vorwarnung ist kein Stealth, das ist eine
       Falle. */
    let jagdRate=0;
    for(const k of S.kontrolleure){
      if(k.alarm<=0) continue;
      const nah=Math.abs(S.x-k.x)<TUNE.jagdNah;
      jagdRate=Math.max(jagdRate, nah?TUNE.jagdVerdachtNah:TUNE.jagdVerdacht);
    }
    if(jagdRate)
      S.verdacht=Math.min(100,S.verdacht+jagdRate*verdachtMultiplikator()*schwer().verdacht*dt);
    if(gesehen) S.verdacht=Math.min(100,S.verdacht+TUNE.verdachtProSek*verdachtMultiplikator()*schwer().verdacht*dt);
    else S.verdacht=Math.max(0,S.verdacht-TUNE.verdachtAbbau*dt);
  } else if(S.versteckt){
    S.verdacht=Math.max(0,S.verdacht-TUNE.verdachtAbbauVersteckt*dt);
  }

  if(S.verdacht>S.maxVerdacht) S.maxVerdacht=S.verdacht;
  if(S.modus==='spiel'){
    if(S.kontrolleure.some(k=>Math.abs(k.x-S.x)<120)) hilfeTipp('kegel','ROTER KEGEL: DA SIEHT ER HIN','ROTER KEGEL: DA SIEHT ER HIN');
    if(!S.versteckt&&naheVersteck()) hilfeTipp('versteck','E: HINTER DEN SITZ DUCKEN','VERSTECKEN: HINTER DEN SITZ DUCKEN');
    if(FAHRGAESTE.some(f=>Math.abs(f.x-S.x)<40)) hilfeTipp('fahrgaeste','LEUTE IM BUS KOENNEN DIR HELFEN','LEUTE IM BUS KOENNEN DIR HELFEN');
  }
  if(S.verdacht>=TUNE.vorsichtAb&&!S.warnGespielt){ S.warnGespielt=true; SFX.warn(); meldung('VORSICHT - ER SIEHT DICH',1.4); }
  if(S.verdacht<TUNE.vorsichtAb*0.5) S.warnGespielt=false;
  if(S.verdacht>=100&&S.unverwundbarT<=0){
    /* Der Fahrschein rettet genau diese eine Kontrolle - kein Leben weg,
       aber er ist danach verbraucht. Die zweite Kontrolle trifft normal. */
    if(S.ticket){
      S.ticket=false; S.verdacht=0; S.unverwundbarT=TUNE.unverwundbarDauer; S.warnGespielt=false;
      S.kontrolleure.forEach(k=>{ k.alarm=0; k.zielX=null; });
      erschuettern(4); SFX.warn();
      meldung('FAHRSCHEIN GEZEIGT - DIESMAL GEHTS GUT',2);
    } else erwischt();
  }

  kamera(dt);

  /* Der letzte Waggon: vor der Tuer stehen drei. Erst wird geredet. */
  if(S.modus==='spiel'&&S.kloppeStand==='offen'&&S.x>=TUNE.kloppeX&&!S.versteckt){
    S.kloppeStand='geredet';
    starteGespraech(DIE_DREI,'start',()=>{
      if(flag('busKloppe')) starteKloppe();
      else { S.kloppeStand='vorbei'; meldung('SIE LASSEN DICH DURCH',1.8); }
    });
    return;
  }
  /* Solange sie noch da stehen, kommt niemand an der Tuer vorbei. */
  if(S.kloppeStand==='geredet'||S.kloppeStand==='kampf'){
    S.x=Math.min(S.x,TUNE.kloppeX+2);
  }

  if(S.modus==='spiel'&&S.x>=TUER_X&&!S.versteckt) starteCutscene();
}

/* ==========================================================================
   KAMERA
   ========================================================================== */
function szeneFuerModus(){
  if(S.modus==='sprint') return 'sprint';
  if(S.modus==='spiel'||S.modus==='kloppe') return 'bus';
  return S.letzteSzene;
}
function kamera(dt){
  const lvlB = szeneFuerModus()==='sprint' ? SPRINT_B : BUS_B;
  const ziel=Math.max(0,Math.min(lvlB-W,S.x-W/2+S.blick*TUNE.blickVoraus));
  S.kamX+=(ziel-S.kamX)*Math.min(1,TUNE.kameraTraegheit*dt);
}

/* ==========================================================================
   CUTSCENE UND ENDE
   ========================================================================== */
const SZENEN=[
  { d:1.0, txt:'' },
  { d:2.2, txt:'*DER BUS HAELT AN DEINER HALTESTELLE*' },
  { d:2.2, txt:'DU: GESCHAFFT. NIEMAND HATS GEMERKT.' },
  { d:2.4, txt:'FRAU: ICH HAB ES GEMERKT. VIEL SPASS.' },
  { d:2.2, txt:'MAX FERDI: REDEN WIR NIE WIEDER DRUEBER.' },
  { d:2.4, txt:'LEVEL 3 GESCHAFFT' },
];
function starteCutscene(){
  PLAUSCH.ausloeser('rockyAus'); S.modus='cutscene'; S.szene=0; S.szeneT=0; S.skipT=0; SFX.sieg();
  /* Levelziel: die Tuer ist erreicht */
  mitSaft(s=>s.erfolg(TUER_X-Math.round(S.kamX),bodenY(TUNE.gangTiefe)-24,'AUSSTIEG!'));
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
function levelGeschafft(){
  /* Jonas kommt nur mit, wenn man ihn ueberzeugt hat. Vorher stand er
     automatisch in der Crew, egal ob man ihn ueberhaupt gesehen hat -
     das war keine Begegnung, das war eine Zeile Code. */
  if(flag('jonasDabei')) speichereCrew('JONAS');
  /* Wer die Notbremse gezogen hat, kommt spaeter an. Level 4 liest das:
     die Schlange ist dann laenger und der Tuersteher schlechter gelaunt. */
  if(flag('notbremse')) setzeFlag('spaetDran');
  setzeKapitel(4);
  const best=ladeBest();
  if(best===null||S.zeit<best){ S.neueBestzeit=true;
    try{ localStorage.setItem(BEST_KEY,String(S.zeit)); }catch(e){} }
  if(typeof MUSIK!=='undefined') MUSIK.stinger('sieg');
  mitSaft(s=>s.teilchen('konfetti',W/2,H/2-20,30));
  /* Schwarzfahrer: nie von einer Kontrolle erwischt. */
  if(S.erwischtZahl===0 && typeof ERFOLG!=='undefined') ERFOLG.gib('l3_schwarz');
  rangAbschluss();
  /* Der Pegel wird unveraendert an Level 4 weitergereicht. */
  speicherePegel(S.pegel);
}

/* ==========================================================================
   AKTUALISIEREN
   ========================================================================== */
function update(dt){
  if(erzaehlTakt(dt)) return;
  PLAUSCH.sperre=gespraechAktiv();
  S.t+=dt;
  S.blitz=Math.max(0,S.blitz-dt*2.2);
  if(S.hinweisT>0) S.hinweisT-=dt;
  if(S.meldungT>0) S.meldungT-=dt;
  if(S.modus==='pause'||S.modus==='titel') return;
  if(S.modus==='intro'){ intro(dt); return; }
  /* Waehrend eines Gespraechs steht der Bus still - sonst laeuft dir ein
     Kontrolleur waehrend der Antwortauswahl in den Ruecken. */
  if(gespraechAktiv()){ gespraechTakt(dt); aktionPuffer.length=0; return; }
  if(S.modus==='sprint'){ sprint(dt); return; }
  if(S.modus==='spiel'){ bus(dt); return; }
  if(S.modus==='kloppe'){ kloppe(dt); return; }
  if(S.modus==='cutscene'){ cutscene(dt); kamera(dt); return; }
  if(S.modus==='ende'){ return; }
}
