/* ============================================================================
   NACHTSCHICHT - LEVEL 1: DIE SCHULE - level1/logik.js
   Logik: Musik, Flucht, Zustand S, Eingabe, Intro, Hilfen, update, Raeume, Lehrer, Reden statt Klauen, Spind, Direktor, Cutscene.
   Teil von index.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Braucht Engine, tune.js und daten.js.
   ========================================================================== */

/* Musik und Saft: Aufrufe nur ueber diese Helfer, damit fehlende Engine-Teile nichts kosten. */
function musikRuf(name,...a){ try{ if(typeof MUSIK!=='undefined'&&MUSIK[name]) return MUSIK[name](...a); }catch(e){} return undefined; }
function saftRuf(name,...a){ try{ if(typeof SAFT!=='undefined'&&SAFT[name]) SAFT[name](...a); }catch(e){} }

/* Naehe des naechsten Lehrers auf dieser Etage: 0 weit weg, 1 sehr nah. */
function lehrerNaehe(){
  let d=Infinity;
  for(const L of S.lehrer){ if(L.e===S.etage) d=Math.min(d,Math.abs(L.x-S.x)); }
  return isFinite(d)?Math.max(0,1-d/TUNE.musikNahe):0;
}
/* Gedaempft bei Pause, offenem Handy oder Kapitelkarte. Wird auch beim Zeichnen gerufen:
   bei offenem Handy rechnet kern.js das Spiel nicht, also kaeme musik() nicht dazu. */
function musikDaempfen(){
  const an = S.modus==='pause' || !!(window.HANDY&&HANDY.offen)
          || (typeof kapitelAktiv==='function'&&!!kapitelAktiv());
  musikRuf('daempfen',an);
}
/* Song Schule. Spannung = Naehe des Lehrers, Abschnitt 'jagd' bei Verfolgung und in der Flucht. */
function musik(){
  if(S.modus==='titel') return;
  musikRuf('spiele','schule');
  const aktiv = S.modus==='spiel'||S.modus==='raum';
  let w = aktiv ? lehrerNaehe() : 0;
  if(aktiv&&S.fluchtAn) w=Math.max(w,0.75);
  musikRuf('spannung', w);
  musikRuf('abschnitt', (aktiv&&(S.lehrerJagt||S.fluchtAn)) ? 'jagd' : null);
  musikDaempfen();
}

/* Flucht nach dem Schluessel. fluchtPruefen startet sie, fluchtTakt zaehlt, true = Ende. */
function fluchtPruefen(){
  if(S.fluchtAn||!S.hatSchluessel) return;
  if(S.modus!=='spiel'&&S.modus!=='raum') return;
  S.fluchtAn=true; S.fluchtT=TUNE.fluchtSek*schwer().frist;
  meldung('SCHLUESSEL MIT ROTER WOLLE - LOS!',2.6);
  if(!S.fluchtHinweis){ S.fluchtHinweis=true; zeigeHinweis('RAUS: ERDGESCHOSS GANZ RECHTS',4); }
  HILFE.ziel('RAUS: ERDGESCHOSS GANZ RECHTS');
  SFX.alarm(); S.blitz=.8;
  saftRuf('treffer',W/2,40,0,0.6);
  saftRuf('blitz','#ff3040',0.3,0.3);
  musikRuf('stinger','alarm');
}
function fluchtTakt(dt){
  if(!S.fluchtAn||(S.modus!=='spiel'&&S.modus!=='raum')) return false;
  S.fluchtT=Math.max(0,S.fluchtT-dt);
  if(S.fluchtT>0) return false;
  S.modus='ende'; S.gewonnen=false; S.faenger='DER HAUSMEISTER HAT ABGESCHLOSSEN';
  SFX.gefangt(); musikRuf('stinger','fail');
  return true;
}

/* ==========================================================================
   AUFBAU
   ========================================================================== */




/* ==========================================================================
   DAS LEVEL
   ========================================================================== */
const ETAGE_H = 66;                      // Abstand zwischen den Etagen
const BODEN   = [ 250, 184, 118 ];       // Boden-Y je Etage (0 = Erdgeschoss)
const LEVEL_B = 760;                     // Korridorlaenge
const TREPPE_L = 30, TREPPE_R = 706;

/* Jeder Raum hat einen eigenen Stil - sonst sehen alle zehn gleich aus. */
const STIL = {
  hausmeister:{ wand:'#2b2519', kante:'#40381f', boden:'#1d1a11', fenster:0,
                licht:'rgba(255,200,110,.13)', deko:'rohre',   schild:'#c9a24a',
                moebel:'#2e281c', moebelHell:'#4d4330', sockel:'#1c1810', boden2:'#40371f', bodenArt:'beton' },
  turnhalle:  { wand:'#1d2b35', kante:'#2f4453', boden:'#33271a', fenster:3,
                licht:'rgba(200,225,255,.12)', deko:'sprossen',schild:'#7fb3d5',
                moebel:'#26384a', moebelHell:'#41607a', sockel:'#17232d', boden2:'#4e3b24', bodenArt:'parkett' },
  buero:      { wand:'#2d2537', kante:'#443756', boden:'#2c2024', fenster:1,
                licht:'rgba(255,205,150,.13)', deko:'akten',   schild:'#d9a066',
                moebel:'#35293f', moebelHell:'#56436b', sockel:'#1d1624', boden2:'#4a3238', bodenArt:'teppich', teppich:'#5a3a46' },
  klasse:     { wand:'#20243a', kante:'#323a58', boden:'#141726', fenster:2,
                licht:'rgba(180,210,255,.12)', deko:'tafel',   schild:'#8fa5c9',
                moebel:'#272c4a', moebelHell:'#414b78', sockel:'#161a2c', boden2:'#2a3050', bodenArt:'linoleum' },
  chemie:     { wand:'#1b2c26', kante:'#2c463c', boden:'#16201c', fenster:2,
                licht:'rgba(150,255,205,.12)', deko:'labor',   schild:'#6fe0b0',
                moebel:'#20382f', moebelHell:'#3a6050', sockel:'#121c18', boden2:'#2c4a3e', bodenArt:'fliesen' },
  biblio:     { wand:'#2b2130', kante:'#413049', boden:'#251a13', fenster:1,
                licht:'rgba(255,200,120,.12)', deko:'buecher', schild:'#d7a86e',
                moebel:'#33283a', moebelHell:'#54405f', sockel:'#1a1210', boden2:'#4a3424', bodenArt:'teppich', teppich:'#5c2f34' },
  lehrer:     { wand:'#292233', kante:'#3d3350', boden:'#201a26', fenster:2,
                licht:'rgba(255,205,150,.12)', deko:'pinnwand',schild:'#e0708f',
                moebel:'#312840', moebelHell:'#53436a', sockel:'#17121e', boden2:'#3a3048', bodenArt:'teppich', teppich:'#3a3a62' },
  keller:     { wand:'#141214', kante:'#221e20', boden:'#0e0c0e', fenster:0,
                licht:'rgba(255,120,60,.06)',  deko:'rohre',   schild:'#8a6a4a',
                moebel:'#1e1b1e', moebelHell:'#3a3338', sockel:'#0a090a', boden2:'#2e2a2c', bodenArt:'beton' },
};

const RAEUME = [
  { e:0, x:120, name:'HAUSMEISTER',  stil:'hausmeister', moebel:['spind','eimer','regal','kiste'] },
  { e:0, x:300, name:'TURNHALLE',    stil:'turnhalle',   moebel:['kiste','kiste'] },
  { e:0, x:470, name:'SEKRETARIAT',  stil:'buero',       moebel:['tisch','regal','pflanze'] },
  { e:0, x:604, name:'KELLER',       stil:'keller',      moebel:['kiste','sicherung','regal'] },
  { e:1, x:110, name:'RAUM 101',     stil:'klasse',      moebel:['tisch','tafel','spind'] },
  { e:1, x:270, name:'RAUM 102',     stil:'klasse',      moebel:['tisch','tisch'] },
  { e:1, x:430, name:'CHEMIE',       stil:'chemie',      moebel:['regal','tisch','kiste','regal'] },
  { e:1, x:590, name:'RAUM 103',     stil:'klasse',      moebel:['tafel','tisch','pflanze'] },
  { e:2, x:130, name:'BIBLIOTHEK',   stil:'biblio',      moebel:['regal','regal','tisch','regal'] },
  { e:2, x:330, name:'LEHRERZIMMER', stil:'lehrer',      moebel:['tisch','spind','pflanze'] },
  { e:2, x:520, name:'RAUM 201',     stil:'klasse',      moebel:['tisch','tafel'] },
];
/* Kleine Unterschiede je Raum (Anteile der Bildbreite): Fenster, Tafel, Uhr, Karte ... */
const RAUM_ART = {
  'RAUM 101': { fen:[.60,.78], tafel:.12, uhr:.355, karte:.42, spalten:4, pflanze:.58 },
  'RAUM 102': { fen:[.10,.28], tafel:.58, tafelB:76, uhr:.455, poster:.43, posterFarbe:'#5a3a6a', spalten:3, schrank:.84 },
  'RAUM 103': { fen:[.40,.58], tafel:.10, uhr:.345, poster:.77, posterFarbe:'#3a5a6a', karte:.865, spalten:4, pflanze:.39 },
  'RAUM 201': { fen:[.09,.26], tafel:.50, uhr:.43, schrank:.82, hoch:true, spalten:3, poster:.40, posterFarbe:'#6a4a3a' },
};
const AUSGANG = { e:0, x:648 };

/* Nachrichten haengen jetzt an dem, was du TUST, nicht an der Uhr.
   Vorher kam die letzte erst nach 118 Sekunden - bei einem schnellen
   Lauf hast du die halbe Story nie gesehen. */
const NACHRICHTEN = {
  start:     [{von:'MAX FERDI', txt:'alter wo bleibst du'}],
  raum:      [{von:'DIE JUNGS', txt:'wir sind schon am spaeti'},
              {von:'MAX FERDI', txt:'ich sitz auch noch fest lol'}],
  zettel:    [{von:'MAX FERDI', txt:'schau im lehrerzimmer, da liegt immer was'},
              {von:'DIE JUNGS', txt:'ohne euch faengt nix an'}],
  etage:     [{von:'MAX FERDI', txt:'ich hau ab durchs fenster'},
              {von:'DIE JUNGS', txt:'letzter macht das licht aus'}],
  erwischt:  [{von:'MAX FERDI', txt:'war das eben ein schrei'},
              {von:'DIE JUNGS', txt:'lebst du noch'}],
  schluessel:[{von:'MAX FERDI', txt:'SAG DASS DU DEN SCHLUESSEL HAST'}],
  knapp:     [{von:'DIE JUNGS', txt:'gleich schliesst der laden'},
              {von:'MAX FERDI', txt:'beeil dich mann'}],
};
/* Notizen, die man beim Durchsuchen findet - reine Welt, kein Nutzen. */
const NOTIZEN = [
  'ZETTEL: NACHSITZEN BIS 16:30 - UNTERSCHRIFT FEHLT',
  'ZETTEL: KLASSENFAHRT ABGESAGT. SCHON WIEDER. - LEA',
  'ZETTEL: HAUSMEISTER SUCHT SEINEN ZWEITSCHLUESSEL',
  'ZETTEL: WER DAS LIEST SCHULDET MIR ZEHN EURO',
  'ZETTEL: LETZTER SCHULTAG. ENDLICH.',
  'ZETTEL: SPIND LEEREN BIS 17:00. DANN IST ZU.',
  'ZETTEL: ABSCHLUSSZEITUNG. SEITEN BIS FREITAG. LEA',
  'ZETTEL: WER HAT MEINE KAMERA? - LEA',
];

/* Freigeschaltete Jungs bleiben ueber Runden hinweg erhalten. */


const BEST_KEY='nachtschicht.bestzeit1';
const ladeBest=()=>ladeBestN(1);
/* Max Ferdi ist Sportler - mit ihm laeufst du schneller. */
const tempoBonus=()=>ladeCrew().includes('MAX FERDI')?1.15:1;

/* Spinde im Gang - hier kannst du dich vor Lehrern verstecken. */
const SPINDE = [
  { e:0, x:200 }, { e:0, x:400 }, { e:0, x:560 },
  { e:1, x:180 }, { e:1, x:350 }, { e:1, x:510 }, { e:1, x:660 },
  { e:2, x:220 }, { e:2, x:420 }, { e:2, x:600 },
];

/* Wohin die Lehrer ihrer Routine nach gehen - einer pro Etage. */
const ROUTINEN = [
  { e:0, x:250, was:'KAFFEE',   spr:'kaffee',   dauer:6.5 },
  { e:1, x:560, was:'KOPIERT',  spr:'kopierer', dauer:7.5 },
  { e:2, x:660, was:'AUF KLO',  spr:'klotuer',  dauer:8.0, weg:true },
];
/* Max Ferdis Spind - verschlossen, drei Ziffern. */
const CODESPIND = { e:2, x:300 };
/* Polaroid moment1: liegt neben Ferdis Spind, erst wenn er offen ist. */
const POLAROID = { e:2, x:332 };

const LEHRER_START = [
  { e:0, von:180, bis:600, x:400, v:1 },
  { e:1, von: 90, bis:660, x:200, v:1 },
  { e:2, von:110, bis:600, x:480, v:-1 },
];

/* ==========================================================================
   ZUSTAND
   ========================================================================== */
let S={};
/* Handy-Moebel und Sicherung haben beim Durchsuchen eigene Zweige - dort darf weder
   Schluessel noch Zettel noch Fund liegen, sonst ist er nie zu finden. */
function sonderMoebel(ri,mi){ const raum=RAEUME[ri];
  return raum.moebel[mi]==='sicherung'||(raum.name===TUNE.handyRaum&&mi===TUNE.handyMoebel); }
function neuesSpiel(){
  PLAUSCH.lade([]);
  S={
    modus:'titel',            // titel | spiel | raum | gefangen | cutscene | ende | pause
    t:0, zeit:0,
    x:60, y:BODEN[0], vx:0, vy:0, etage:0, amBoden:true, letzterBoden:0,
    blick:1, gehPhase:0,
    hp:TUNE.leben+schwer().leben, unverwundbar:0,
    kamX:0, kamY:0,
    hatSchluessel:false, schluesselRaum:0, schluesselMoebel:0,
    raum:null, raumX:0, suchT:0, suchZiel:-1, meldung:'', meldungT:0,
    imSpind:-1, spindAbkuehlung:0, schleicht:false,
    zettel:[], hinweisStufe:0, dunkelT:0, faenger:'',
    lampe:false, akku:TUNE.akkuStart, stumm:false,
    chat:[], vibriert:0, genutzt:{}, startNachricht:false, knappNachricht:false,
    funde:[], boost:0, skipT:0,
    wurf:null, wurfAbkuehlung:0,
    minute:TUNE.startMinute, zeitWarnung:false,
    lehrer:LEHRER_START.map(l=>({...l, verdacht:0, jagd:0, gesehenPiep:false})),
    lehrerJagt:false,
    entdeckt:new Set(),        // welche Raeume schon betreten wurden
    durchsucht:new Set(),      // "raumIndex:moebelIndex"
    ruettel:0, blitz:0, blende:0,
    szene:0, szeneT:0, packT:0, packSound:false, dirX:0, dirY:0,
    hinweis:'', hinweisT:0,
    schritte:0, gewonnen:false,
    nahesMoebel:-1, anTuerRaus:false,
    alarme:0,                  // wie oft ein Lehrer Verdacht bis zur Jagd hatte (Rang)
    fluchtAn:false, fluchtT:0, fluchtHinweis:false,   // Flucht nach dem Schluessel
    polaroidRunde:false,       // hat den Polaroid in dieser Runde gefunden (Rang)
    momentSchonDa:typeof MOMENT!=='undefined'&&MOMENT.hat(1)&&true,   // dann zaehlt er nicht
  };
  /* Der Schluessel darf nicht im Raum direkt neben dem Start liegen -
     sonst ist die Runde nach zwanzig Sekunden vorbei und fuehlt sich
     jedes Mal gleich an. Etagen werden gleich gewichtet, damit nicht
     immer die Etage mit den meisten Raeumen gewinnt. */
  const startX=60;
  const erlaubt=RAEUME.map((r,i)=>i).filter(i=>!(RAEUME[i].e===0 && Math.abs(RAEUME[i].x-startX)<120));
  const etagen=[...new Set(erlaubt.map(i=>RAEUME[i].e))];
  const etage=etagen[Math.floor(Math.random()*etagen.length)];
  const inEtage=erlaubt.filter(i=>RAEUME[i].e===etage);
  const r=inEtage[Math.floor(Math.random()*inEtage.length)];
  S.schluesselRaum=r;
  const wahl=RAEUME[r].moebel.map((m,mi)=>mi).filter(mi=>!sonderMoebel(r,mi));
  S.schluesselMoebel=wahl[Math.floor(Math.random()*wahl.length)];

  /* Zettel verstecken. Sie liegen bewusst NICHT im Schluesselraum -
     sonst findet man beides auf einmal und der Hinweis ist wertlos. */
  const frei=[];
  RAEUME.forEach((raum,ri)=>{ if(ri===r) return;
    raum.moebel.forEach((m,mi)=>{ if(!sonderMoebel(ri,mi)) frei.push({raum:ri,moebel:mi}); }); });
  for(let i=frei.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1));
    [frei[i],frei[j]]=[frei[j],frei[i]]; }
  /* Keine feste Stufe mehr. Entscheidend ist, in welcher Reihenfolge du
     sie FINDEST - vorher war in 47 Prozent der Runden der Etagenhinweis
     wertlos, weil der Raumhinweis zuerst auf dem Weg lag. */
  S.zettel=frei.slice(0,TUNE.zettelAnzahl).map(f=>({...f,gefunden:false}));

  /* Kleine Funde, damit sich Durchsuchen ueberhaupt lohnt. */
  const rest=frei.slice(TUNE.zettelAnzahl);
  S.funde=rest.slice(0,5).map((f,i)=>({...f,
    art:['akku','akku','energie','code','notiz'][i], gefunden:false }));

  /* Der Direktor wandert ueber alle Etagen. Er ist langsam, sieht aber
     weit und gibt nicht so schnell auf wie die Lehrer. */
  S.lehrer.push({ chef:true, e:TUNE.chefStartEtage, von:40, bis:LEVEL_B-40, x:TUNE.chefStartX, v:-1,
                  verdacht:0, jagd:0, gesehenPiep:false, wechselT:TUNE.chefEtagenWechsel });

  /* Zwei Spielarten, damit sich Runden unterscheiden:
     entweder liegt der Schluessel irgendwo herum, oder der Hausmeister
     traegt ihn am Guertel und muss abgelenkt werden. */
  S.variante = Math.random()<0.5 ? 'hausmeister' : 'raum';
  if(S.variante==='hausmeister'){
    S.schluesselRaum=-1;
    S.lehrer.push({ hausmeister:true, e:0, von:150, bis:LEVEL_B-120, x:420, v:-1,
                    verdacht:0, jagd:0, gesehenPiep:false, hatSchluessel:true });
  }
  /* Start hinten an der Wand: die erste Tuer soll ohne Erklaerung
     funktionieren. Nach vorne gehen entdeckt man beim ersten Lehrer. */
  S.tiefe=0.18; S.vt=0;
  /* Routinen zeitversetzt, damit nicht alle gleichzeitig Kaffee holen */
  S.lehrer.forEach((L,i)=>{ L.routineT=TUNE.routinePauseMin*0.5+i*5; L.routine=null; });
  S.stromAus=0; S.erwischtZahl=0;
  S.code=[0,1,2].map(()=>Math.floor(Math.random()*10));
  S.codeBekannt=false; S.codeOffen=false; S.codeEingabe=[0,0,0]; S.codeStelle=0;
  S.direktorGesprochen=false;
  S.handyGeholt=false; S.redenMit=null;
  S.handyRaumNr=RAEUME.findIndex(r=>r.name===TUNE.handyRaum);
  /* Lehrer verteilen sich ueber die Tiefe, sonst stehen alle auf einer
     Linie und der Flur fuehlt sich wieder flach an. */
  S.lehrer.forEach((L,i)=>{ L.t=0.3+((i*0.37)%0.5); });
  setzeTiefenband(0,0,TUNE.tiefeWelt);
  S.kamX=S.x-W/2; S.kamY=S.y-H*0.62;
  if(typeof WERTUNG!=='undefined'&&WERTUNG.reset) WERTUNG.reset();
}
neuesSpiel();

/* ==========================================================================
   EINGABE
   ========================================================================== */

let linksAn=false, rechtsAn=false, sprungAn=false, hochAn=false, touchRunterAn=false, schleichAn=false;
let aktionGehalten=false;
let sprungPuffer=[], aktionPuffer=[];

function druckSprung(){
  ensureAudio();
  if(S.modus!=='titel'&&erzaehlTaste()) return;
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='intro'){ S.szeneT+=99; return; }
  if(S.modus==='gefangen'){ weiterNachFang(); return; }
  if(S.modus==='ende'){ if(S.gewonnen){ location.href='karte.html?nach=1'; return; } neuesSpiel(); starteLevel(); return; }
  if(S.modus==='pause'){ S.modus='spiel'; return; }
  if(S.modus==='cutscene'){ return; }
  sprungPuffer.push(S.t); sprungAn=true;
}
function druckAktion(){
  if(S.modus!=='titel'&&erzaehlTaste()) return;
  /* Laeuft ein Gespraech, ist E die Bestaetigung - sonst nichts. */
  if(typeof gespraechAktiv==='function'&&gespraechAktiv()){ ensureAudio(); gespraechBestaetigen(); return; }
  ensureAudio();
  if(S.modus==='titel'){ starte(); return; }
  if(S.modus==='gefangen'){ weiterNachFang(); return; }
  /* Nach gewonnenem Level geht es ueber die Stadtkarte weiter. Dieser Zweig
     stand frueher HINTER dem Neustart-Zweig darunter und wurde nie erreicht:
     wer Level 1 geschafft hatte und E drueckte, fing Level 1 von vorn an. */
  if(S.modus==='ende'&&S.gewonnen){ location.href='karte.html?nach=1'; return; }
  if(S.modus==='ende'){ neuesSpiel(); starteLevel(); return; }
  if(S.modus==='cutscene'){ S.szeneT+=99; return; }   // weiterklicken
  if(S.modus==='intro'){ S.szeneT+=99; return; }      // Intro ueberspringen
  aktionPuffer.push(S.t);
}
/* ==========================================================================
   WAS DIE KNOEPFE AM HANDY GERADE TUN
   nacht/mobil.js fragt das hier ab. Am Rechner sieht man an der Figur, was
   in Reichweite ist - am Handy ist der Daumen davor. Also sagt der Knopf,
   was er ausloest: TUER, SPIND, SUCHEN, REDEN.

   Die Lampe (Q) und der Wurf (R) waren am Handy vorher ueberhaupt nicht
   erreichbar, weil die feste Knopfleiste sie nicht kannte. Jetzt melden
   sie sich hier an - und nur dort, wo sie auch etwas bewirken.
   ========================================================================== */
function mobilKontext(){
  const ek=erzaehlKontext(); if(ek) return ek;
  if(S.modus==='titel')    return {aktion:'START',  zwei:null,
    extras:[{txt:'LEICHTER',code:'ArrowLeft'},{txt:'SCHWERER',code:'ArrowRight'}]};
  if(S.modus==='intro')    return {aktion:'WEITER', zwei:null};
  if(S.modus==='cutscene') return {aktion:'WEITER', zwei:null};
  if(S.modus==='gefangen') return {aktion:'WEITER', zwei:null};
  if(S.modus==='ende')     return {aktion:S.gewonnen?'WEITER':'NOCHMAL',zwei:null};
  if(S.modus==='pause')    return {aktion:null,     zwei:null};

  if(S.modus==='raum'){
    return { aktion: S.anTuerRaus ? 'RAUS'
           : S.nahesMoebel>=0 ? (S.durchsucht.has(S.raum+':'+S.nahesMoebel)?'LEER':'SUCHEN')
           : null,
             zwei:null,
             extras:[{txt:'LAMPE',code:'KeyQ'}] };
  }

  /* Korridor. Reihenfolge wie in der Aktionsaufloesung weiter unten -
     sonst steht auf dem Knopf etwas anderes, als er dann macht. */
  const hm=S.lehrer.find(L=>L.hausmeister&&L.hatSchluessel&&L.e===S.etage&&Math.abs(L.x-S.x)<14);
  const zuWeitVorne=tiefeAn()&&S.tiefe>TUNE.tuerTiefe;
  let was=null;
  if(S.codeOffen)            return {aktion:'PROBIEREN', zwei:null};
  if(amCodespind())          was=flag('ferdiSpindOffen')?'LEER':'CODE';
  else if(amPolaroid())      was='FOTO';
  else if(amAusgang(S.x))    was=S.hatSchluessel?'RAUS':'ZU';
  else if(hm)                 was=(hm.suchtX!=null||hm.abgelenkt>0)?'KLAUEN':'REDEN';
  else if(raumBei(S.etage,S.x)>=0)  was=zuWeitVorne?'NACH HINTEN':'TUER';
  else if(spindBei(S.etage,S.x)>=0) was=zuWeitVorne?'NACH HINTEN':'SPIND';

  const extras=[{txt:S.lampe?'LAMPE AUS':'LAMPE',code:'KeyQ'}];
  if(S.wurfAbkuehlung<=0) extras.push({txt:'WERFEN',code:'KeyR'});
  return { aktion:was, zwei:'SPRUNG', extras:extras };
}

/* ---- Intro ---- */
const INTRO=[
  { d:2.6, txt:'FREITAG. LETZTER SCHULTAG.' },
  { d:2.4, txt:'16:40 - NACHSITZEN VORBEI.' },
  { d:2.4, txt:'DU HAST GEPENNT. ALLE SIND WEG.' },
  { d:2.4, txt:'UND DIE TUEREN SIND ZU.' },
  { d:2.6, txt:'HEUTE ABEND GEHT WAS. DA WILLST DU HIN.' },
  { d:2.8, txt:null },      // wird je nach Spielart gefuellt
  { d:2.8, txt:null },
];
/* Die letzten zwei Zeilen sagen dir, wie diese Runde laeuft. */
function introText(i){
  if(INTRO[i].txt!==null) return INTRO[i].txt;
  if(S.variante==='hausmeister')
    return i===INTRO.length-2 ? 'DER HAUSMEISTER HAT DEN SCHLUESSEL AM GUERTEL.'
                              : tasteText('LENK IHN AB - WIRF WAS MIT R.','LENK IHN AB - WIRF WAS (WERFEN).');
  return i===INTRO.length-2 ? 'IRGENDWO HAENGT EIN ZWEITSCHLUESSEL.'
                            : 'DURCHSUCH DIE RAEUME. ZETTEL HELFEN.';
}
/* Level 1 ist der Anfang der Nacht. Vorher setzte nichts den Speicherstand
   zurueck: ein zweiter Durchlauf brachte Crew, Geld, Flags und Beziehungen
   aus dem ersten mit - und damit waeren die Enden nicht mehr erreichbar
   gewesen, die von einer frischen Nacht ausgehen. */
function starte(){ nachtZuruecksetzen(); neuesSpiel(); S.modus='intro'; S.szene=0; S.szeneT=0; piep(330,.1,'sine',.04);
  kapitelZeigen(1); }
function starteLevel(){ S.modus='spiel';
  zeigeHinweis(S.variante==='hausmeister'?'DER HAUSMEISTER HAT DEN SCHLUESSEL':'FIND DEN SCHLUESSEL',2.6);
  hilfeTipp('frist','UM 17:30 SCHLIESST DER HAUSMEISTER AB','UM 17:30 SCHLIESST DER HAUSMEISTER AB');
  HILFE.ziel(S.variante==='hausmeister'?'DER HAUSMEISTER HAT DEN SCHLUESSEL':'FIND DEN SCHLUESSEL - ZETTEL HELFEN'); piep(660,.08); setTimeout(()=>piep(990,.12),90); }
const INTRO_SKIP=0.5;   // so lange halten, dann ist das Intro vorbei
function intro(dt){ S.szeneT+=dt;
  /* Halten ueberspringt das ganze Intro, Tippen eine Szene. */
  if(aktionGehalten){ S.skipT=(S.skipT||0)+dt; if(S.skipT>INTRO_SKIP){ starteLevel(); return; } }
  else S.skipT=Math.max(0,(S.skipT||0)-dt*2);
  if(S.szeneT>=INTRO[S.szene].d){ S.szene++; S.szeneT=0;
    if(S.szene>=INTRO.length) starteLevel(); else piep(440,.05,'sine',.03); } }
function zeichneIntro(){
  const t=S.t;
  ctx.fillStyle='#0a0912'; ctx.fillRect(0,0,W,H);
  const m=Math.round(W/2), bodenY=132;
  /* Klassenzimmer im Abendlicht */
  ctx.fillStyle='#171b2c'; ctx.fillRect(0,40,W,bodenY-40);
  ctx.fillStyle='#0f1322'; ctx.fillRect(0,bodenY,W,H-bodenY);
  ctx.fillStyle='#252b44'; ctx.fillRect(0,bodenY,W,1);
  /* Fenster mit tief stehender Sonne */
  const fx=m+44;
  ctx.fillStyle='#3d2a18'; ctx.fillRect(fx,56,44,40);
  ctx.fillStyle='#8a5a28'; ctx.fillRect(fx+2,58,40,36);
  ctx.fillStyle='#d98a3a'; ctx.fillRect(fx+2,58,40,14);
  ctx.fillStyle='#f0b45a'; ctx.beginPath(); ctx.arc(fx+30,76,7,0,7); ctx.fill();
  ctx.fillStyle='#3d2a18'; ctx.fillRect(fx+20,56,2,40); ctx.fillRect(fx,74,44,2);
  ctx.drawImage(verlauf('abendlicht',90,80,g=>{
    const gr=g.createLinearGradient(90,0,0,60);
    gr.addColorStop(0,'rgba(240,170,80,.20)'); gr.addColorStop(1,'rgba(240,170,80,0)');
    g.fillStyle=gr; g.fillRect(0,0,90,80); }), fx-46, 56);
  /* Tafel */
  ctx.fillStyle='#1a2a20'; ctx.fillRect(m-86,54,70,30);
  ctx.fillStyle='#6e7f74'; ctx.fillRect(m-78,62,44,1); ctx.fillRect(m-78,70,30,1);
  /* Uhr - Zeiger laufen */
  ctx.fillStyle='#2a3048'; ctx.beginPath(); ctx.arc(m-6,50,8,0,7); ctx.fill();
  ctx.fillStyle='#cfd6ea'; ctx.beginPath(); ctx.arc(m-6,50,6,0,7); ctx.fill();
  ctx.strokeStyle='#1a2030'; ctx.lineWidth=1; ctx.beginPath();
  ctx.moveTo(m-6,50); ctx.lineTo(m-6+Math.cos(t*1.6)*4,50+Math.sin(t*1.6)*4); ctx.stroke();
  /* Bankreihen */
  for(let i=0;i<4;i++){ const bx=26+i*62;
    ctx.fillStyle='#4a3a24'; ctx.fillRect(bx,bodenY-14,34,4);
    ctx.fillStyle='#2a2233'; ctx.fillRect(bx+3,bodenY-10,3,10); ctx.fillRect(bx+28,bodenY-10,3,10); }
  /* Du sitzt hinten - Kopf sinkt langsam */
  const sink=Math.min(3,Math.max(0,(S.szene<2? Math.sin(t*.8)*2+2 : 0)));
  sprite(SPR.steh, 44, bodenY-13+sink);
  /* Vignette und Textkasten */
  ctx.drawImage(verlauf('introvig',W,H,g=>{
    const gr=g.createRadialGradient(m,80,40,m,80,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.8)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.fillStyle='#000000cc'; ctx.fillRect(0,H-38,W,38);
  ctx.fillStyle=P.neon; ctx.fillRect(0,H-38,W,1);
  if(S.szene<INTRO.length) textC(introText(S.szene),H-24,P.weiss);
  if(!IS_TOUCH&&Math.floor(t*2)%2===0) text('E  WEITER',W-textW('E  WEITER')-6,H-10,P.dunkel);
  zeichneUeberspringen(S.skipT,INTRO_SKIP);
}

/* Was P in diesem Level heisst. nacht/eingabe.js ruft es auf. */
const pauseTaste=pauseTasteSpiel;   // gemeinsame Fassung aus nacht/hud.js

addEventListener('keydown',e=>{
  if(keys[e.code]) return; keys[e.code]=true;
  if(S.codeOffen){
    if(['KeyE','Enter','Space'].includes(e.code)){ e.preventDefault(); codeProbieren(); return; }
    if(codeTaste(e.code)){ e.preventDefault(); return; }
  }
  if(['ArrowLeft','KeyA'].includes(e.code)){ e.preventDefault(); linksAn=true; }
  if(['ArrowRight','KeyD'].includes(e.code)){ e.preventDefault(); rechtsAn=true; }
  if(['ArrowUp','KeyW'].includes(e.code)){ e.preventDefault(); hochAn=true; }
  if(e.code==='Space'){ e.preventDefault(); druckSprung(); }
  if(['KeyE','Enter'].includes(e.code)){ e.preventDefault(); aktionGehalten=true; druckAktion(); }
  if(['ShiftLeft','ShiftRight'].includes(e.code)){ e.preventDefault(); schleichAn=true; }
  if(e.code==='KeyQ'){ e.preventDefault(); lampeSchalten(); }
  /* "HANDY STUMM/LAUT" hiess das frueher - verwechselbar mit dem Engine-Handy
     (T, nacht/handy.js), einer ganz anderen Oberflaeche. S.stumm/nachricht()/
     laerm() bleiben unveraendert, nur das Wort HANDY faellt aus der Meldung. H schaltet nur die Vibration (M = Ton
     des ganzen Spiels), deshalb sagt die Meldung VIBRATION, nicht TON. */
  if(e.code==='KeyH'){ e.preventDefault(); S.stumm=!S.stumm;
                       meldung(S.stumm?'VIBRATION AUS':'VIBRATION AN',1.2); piep(S.stumm?300:600,.06); }
  if(e.code==='KeyR'){ e.preventDefault(); wirf(); }
  if(S.modus==='titel'&&e.code==='KeyG'&&typeof MENUE!=='undefined'&&MENUE.galerie){ e.preventDefault(); MENUE.galerie(); }
  if(S.modus==='titel'&&e.code==='KeyU'){ e.preventDefault(); location.href='ueber.html'; }
  if(S.modus==='titel'&&['ArrowLeft','KeyA'].includes(e.code)){ wechsleSchwierigkeit(-1); piep(440,.05); }
  if(S.modus==='titel'&&['ArrowRight','KeyD'].includes(e.code)){ wechsleSchwierigkeit(1); piep(660,.05); }
});
addEventListener('keyup',e=>{ keys[e.code]=false;
  if(['ArrowLeft','KeyA'].includes(e.code)) linksAn=false;
  if(['ArrowRight','KeyD'].includes(e.code)) rechtsAn=false;
  if(['ArrowUp','KeyW'].includes(e.code)) hochAn=false;
  if(['ShiftLeft','ShiftRight'].includes(e.code)) schleichAn=false;
  if(['KeyE','Enter'].includes(e.code)) aktionGehalten=false;
  if(e.code==='Space') sprungAn=false;
});
addEventListener('pointerdown',e=>{
  if(!S||S.modus!=='titel') return;
  const cv=ctx.canvas, b=cv.getBoundingClientRect();
  if(!b.width) return;
  const px=(e.clientX-b.left)/b.width*W, py=(e.clientY-b.top)/b.height*H;
  if(IS_TOUCH?(px>W-60&&py<26):(px>W-56&&py>H-16)){ e.preventDefault(); e.stopPropagation(); location.href='ueber.html'; }
},true);
addEventListener('blur',()=>{ linksAn=rechtsAn=sprungAn=hochAn=touchRunterAn=schleichAn=aktionGehalten=false; });




/* ==========================================================================
   HILFEN
   ========================================================================== */
const raumBei=(e,x)=>RAEUME.findIndex(r=>r.e===e && Math.abs(r.x-x)<12);
const spindBei=(e,x)=>SPINDE.findIndex(s=>s.e===e && Math.abs(s.x-x)<TUNE.spindReichweite);
/* ---- Nachricht ausloesen. Jede Kategorie hat mehrere Zeilen, jede
   wird nur einmal benutzt, damit sich nichts wiederholt. ---- */
function nachricht(art){
  const liste=NACHRICHTEN[art]; if(!liste) return;
  S.genutzt=S.genutzt||{}; S.genutzt[art]=S.genutzt[art]||0;
  if(S.genutzt[art]>=liste.length) return;
  const n=liste[S.genutzt[art]++];
  S.chat.push({...n,alter:0});
  if(S.chat.length>3) S.chat.shift();
  if(S.stumm){ piep(200,.02,'sine',.01); return; }
  /* Vibration ist laut - genau das ist der Preis fuers Mithoeren. */
  S.vibriert=.9; rauschen(.16,.05);
  if(S.modus==='spiel') hilfeTipp('vibration','VIBRIERT - DAS HOEREN SIE. H: AUS','DEIN HANDY VIBRIERT - DAS HOEREN SIE');
  if(S.modus==='spiel'&&S.imSpind<0) laerm(S.x,S.etage,TUNE.vibrationWeite);
}

/* ---- Handy ---- */
function lampeSchalten(){
  if(S.modus!=='spiel'&&S.modus!=='raum') return;
  if(!S.lampe && S.akku<=0){ meldung('AKKU LEER',1.2); SFX.nichts(); return; }
  S.lampe=!S.lampe; piep(S.lampe?880:440,.05,'sine',.04);
  meldung(S.lampe?'TASCHENLAMPE AN':'TASCHENLAMPE AUS',1);
  if(S.lampe) hilfeTipp('lampe','LAMPE AN: SIE SEHEN DICH WEITER','LAMPE AN: SIE SEHEN DICH WEITER');
}
/* ---- Laerm: Lehrer gehen dem Geraeusch nach ----
   brichtJagd=true nur beim Wurf: ein Geraeusch weit weg von dir kann
   eine laufende Verfolgung abbrechen. Genau dafuer wirft man. */
function laerm(x,etage,weite,brichtJagd=false){
  for(const L of S.lehrer){
    if(L.e!==etage) continue;
    if(Math.abs(L.x-x)>=weite) continue;
    if(L.jagd>0){
      if(!brichtJagd) continue;
      if(Math.abs(x-S.x)<50) continue;      // direkt vor die Fuesse geworfen bringt nichts
      L.jagd=0; L.gesehenPiep=false; L.verdacht=.4;
      meldung('ER GEHT DEM NACH',1.2);
    } else {
      L.verdacht=Math.min(1,L.verdacht+.15);
    }
    L.suchtX=x;
  }
}
/* ---- Werfen: macht Laerm woanders, damit du hier durchkommst ---- */
function wirf(){
  if(S.modus!=='spiel'||S.wurfAbkuehlung>0||S.wurf) return;
  /* Flugbahn aus TUNE.wurfWeite berechnen, statt feste Werte zu raten.
     Vorher flog der Gegenstand nur 43 statt der eingestellten 96 Pixel -
     er landete zwischen dir und dem Lehrer und zog ihn zu dir hin. */
  const T=0.6, hoehe=10, g=760;
  S.wurf={ x:S.x+4, y:S.y-hoehe, e:S.etage,
           vx:S.blick*(TUNE.wurfWeite/T),
           vy:(hoehe-(g/2)*T*T)/T };
  S.wurfAbkuehlung=TUNE.wurfAbkuehlung;
  piep(300,.05,'triangle',.03);
  meldung('GEWORFEN',.8);
}

function rein(i){
  S.imSpind=i; S.vx=0; S.x=SPINDE[i].x+1; SFX.tuer();
  meldung('VERSTECKT',1.2);
  /* Wer schon jagt, verliert die Spur - aber er sucht weiter in der Naehe. */
  S.lehrer.forEach(L=>{ if(L.e===S.etage) L.verdacht=0; });
  hilfeTipp('spind-sicher','IM SPIND BIST DU SICHER','IM SPIND BIST DU SICHER');
}
function raus(){
  S.imSpind=-1; S.spindAbkuehlung=TUNE.spindAbkuehlung; SFX.tuer();
  meldung('RAUS AUS DEM SPIND',1);
}
const anTreppe=x=>Math.abs(x-TREPPE_L)<22 || Math.abs(x-TREPPE_R)<22;
const amAusgang=x=>S.etage===AUSGANG.e && Math.abs(x-AUSGANG.x)<13;

/* Eigene Fassung: Standarddauer 1.4 s statt 1.5 s der Engine (nacht/hud.js). */
function meldung(t,d=1.4){ S.meldung=t; S.meldungT=d; }

/* Wohin der Schluessel zeigt - haengt an der Spielart der Runde.
   In der Hausmeister-Variante gibt es keinen Schluesselraum, ein
   ungepruefter Zugriff auf RAEUME[-1] wuerde alles abstuerzen lassen. */
const zielEtage=()=>S.variante==='hausmeister'?0:(RAEUME[S.schluesselRaum]||{e:0}).e;
function zielText(stufe){
  if(S.variante==='hausmeister')
    return stufe>=2 ? 'DER HAUSMEISTER HAT IHN AM GUERTEL'
                    : 'DER SCHLUESSEL IST IM ERDGESCHOSS';
  const kr=RAEUME[S.schluesselRaum]; if(!kr) return '';
  return stufe>=2 ? 'SCHLUESSEL IM RAUM '+kr.name
                  : 'DER SCHLUESSEL IST IN ETAGE '+(kr.e+1);
}
const zielKurz=()=>{
  if(S.hinweisStufe===0) return S.variante==='hausmeister'?'ZIEL: HAUSMEISTER':'ZIEL: SCHLUESSEL FINDEN';
  if(S.variante==='hausmeister') return S.hinweisStufe>=2?'ZIEL: HAUSMEISTER':'ZIEL: ETAGE 1';
  const kr=RAEUME[S.schluesselRaum]; if(!kr) return '';
  return S.hinweisStufe>=2 ? 'ZIEL: '+kr.name : 'ZIEL: ETAGE '+(kr.e+1);
};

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
  if(S.modus==='pause'||S.modus==='titel') return;

  if(S.modus==='intro'){ intro(dt); return; }
  /* Laeuft ein Gespraech, steht der Rest still - sonst laeuft dir ein
     Lehrer waehrend der Antwortauswahl in den Ruecken. */
  if(gespraechAktiv()){ gespraechTakt(dt); aktionPuffer.length=0; return; }
  if(S.codeOffen){ aktionPuffer.length=0; lehrerLogik(dt); return; }
  fluchtPruefen();
  if(S.modus==='cutscene'){ cutscene(dt); kamera(dt,true); return; }
  if(S.modus==='ende'){ S.zeit+=dt; return; }
  if(S.modus==='gefangen'){ S.szeneT+=dt; return; }

  S.zeit+=dt;
  if(S.unverwundbar>0) S.unverwundbar-=dt;
  if(fluchtTakt(dt)) return;

  if(S.modus==='spiel'&&S.zeit>4) hilfeTipp('schleichen','SHIFT: LEISE - SIE SEHEN DICH SPAETER','STICK HALB: LEISE - SIE SEHEN DICH SPAETER');
    if(S.modus==='spiel'&&S.variante!=='hausmeister'&&S.zeit>40&&S.hinweisStufe===0) hilfeTipp('zettel-tipp','TIPP: IN DEN RAEUMEN LIEGEN ZETTEL','TIPP: IN DEN RAEUMEN LIEGEN ZETTEL');
    if(S.modus==='spiel'&&S.lehrer.some(L=>L.hausmeister&&L.hatSchluessel&&L.e===S.etage&&Math.abs(L.x-S.x)<80)) hilfeTipp('hausmeister','R WIRFT: ER GEHT NACHSEHEN. DANN E: KLAUEN','WERFEN: ER GEHT NACHSEHEN. DANN KLAUEN');
  if(S.modus==='raum'){ imRaum(dt); kamera(dt,true); return; }

  if(S.spindAbkuehlung>0) S.spindAbkuehlung=Math.max(0,S.spindAbkuehlung-dt);
  if(S.stromAus>0){ S.stromAus-=dt; if(S.stromAus<=0) meldung('DAS LICHT IST WIEDER AN',1.6); }
  if(S.wurfAbkuehlung>0)  S.wurfAbkuehlung=Math.max(0,S.wurfAbkuehlung-dt);
  if(S.vibriert>0)        S.vibriert-=dt;

  /* Die Uhr laeuft. Um 17:30 schliesst der Hausmeister endgueltig ab. */
  const spanne=TUNE.endMinute-TUNE.startMinute;
  S.minute=TUNE.startMinute+Math.min(spanne,S.zeit/(TUNE.levelSekunden*schwer().frist)*spanne);
  if(!S.zeitWarnung && S.minute>=TUNE.endMinute-15){
    S.zeitWarnung=true; zeigeHinweis('17:15 - GLEICH SCHLIESST ER AB',3.4); SFX.alarm();
  }
  if(S.minute>=TUNE.endMinute && S.modus!=='cutscene'){
    S.modus='ende'; S.gewonnen=false; S.faenger='DER HAUSMEISTER HAT ABGESCHLOSSEN';
    SFX.gefangt(); musikRuf('stinger','fail'); return;
  }

  /* Akku und Taschenlampe */
  if(S.lampe){ S.akku=Math.max(0,S.akku-TUNE.akkuProSek*dt);
    if(S.akku<=0){ S.lampe=false; meldung('AKKU LEER',1.6); SFX.nichts(); } }

  /* Erste Nachricht kurz nach dem Start, spaeter nur noch per Ereignis */
  if(!S.startNachricht && S.zeit>5){ S.startNachricht=true; nachricht('start'); }
  if(!S.knappNachricht && S.minute>=TUNE.endMinute-18){ S.knappNachricht=true; nachricht('knapp'); }
  for(const c of S.chat) c.alter+=dt;
  if(S.boost>0) S.boost-=dt;

  /* Geworfener Gegenstand fliegt und macht beim Aufschlag Laerm */
  if(S.wurf){
    const w=S.wurf; w.vy+=760*dt; w.x+=w.vx*dt; w.y+=w.vy*dt;
    if(w.y>=BODEN[w.e]){
      laerm(w.x,w.e,TUNE.laermWeite,true);
      rauschen(.12,.06); piep(180,.06,'square',.04);
      staub(w.x,BODEN[w.e],6);
      if(w.e===S.etage) saftRuf('treffer',w.x-S.kamX,BODEN[w.e]-S.kamY,0,0.25);
      S.wurf=null;
    } else if(w.x<0||w.x>LEVEL_B) S.wurf=null;
  }

  /* Ab und zu faellt der Strom im Gang kurz aus. Rein atmosphaerisch,
     aber es macht aus dem Schulflur einen Ort, an dem man nicht sein will. */
  if(S.dunkelT>0) S.dunkelT-=dt;
  else if(Math.random()<0.055*dt){ S.dunkelT=0.4+Math.random()*1.1; rauschen(.12,.03); }

  /* ---------- Im Spind: nur rauskommen geht ---------- */
  if(S.imSpind>=0){
    while(aktionPuffer.length){ aktionPuffer.shift(); raus(); }
    lehrerLogik(dt); kamera(dt,false); return;
  }

  /* ---------- Korridor ---------- */
  const richtung=(rechtsAn?1:0)-(linksAn?1:0);
  if(richtung) S.blick=richtung;
  S.schleicht = schleichAn && S.amBoden;
  const hoechst = TUNE.gehTempo*(S.schleicht?TUNE.schleichTempo:1)
                *tempoBonus()*(S.boost>0?1.35:1);
  const kontrolle = S.amBoden?1:TUNE.luftKontrolle;
  if(richtung){
    S.vx += richtung*TUNE.beschleunigung*kontrolle*dt;
    if(Math.abs(S.vx)>hoechst) S.vx=hoechst*Math.sign(S.vx);
  } else {
    const brems=TUNE.bremsung*kontrolle*dt;
    S.vx = Math.abs(S.vx)<=brems ? 0 : S.vx-Math.sign(S.vx)*brems;
  }
  S.x += S.vx*dt;
  S.x = Math.max(14, Math.min(LEVEL_B-14, S.x));

  /* Schrittgeraeusch - beim Schleichen bleibt es still */
  /* tempo2D statt nur vx: auch wer nach hinten oder vorne laeuft, bewegt
     die Beine. Vorher glitt die Figur dabei steif durchs Bild. */
  if(S.amBoden&&tempo2D(S.vx,S.vt)>12){
    S.gehPhase += tempo2D(S.vx,S.vt)*dt*.09;
    const n=Math.floor(S.gehPhase);
    if(n!==S.schritte){ S.schritte=n; if(n%2===0&&!S.schleicht) SFX.schritt(); }
  }

  /* Sprung */
  while(sprungPuffer.length && S.t-sprungPuffer[0]>=0){
    const t0=sprungPuffer.shift();
    if(S.t-t0>TUNE.puffermMs/1000) continue;
    if(S.amBoden||(S.t-S.letzterBoden)<TUNE.coyoteMs/1000){
      S.vy=TUNE.sprungKraft; S.amBoden=false; SFX.sprung(); staub(S.x,S.y,5);
    }
  }
  if(!sprungAn&&S.vy<0) S.vy*=(1-TUNE.kurzsprung*dt*12);
  S.vy+=TUNE.gravitation*dt; S.y+=S.vy*dt;
  const boden=BODEN[S.etage];
  if(S.y>=boden){
    S.y=boden;
    if(!S.amBoden){
      SFX.landen(); staub(S.x,S.y,7); saftRuf('landung',S.x-S.kamX,S.y-S.kamY,0.4);
      /* Landen ist laut. Damit wird Sprungspammen zum Risiko statt zum
         Trick - vorher war es die sicherste Fortbewegung im Spiel. */
      /* Hoerweite muss ueber der Sichtweite liegen, sonst merkt man das
         Risiko nie - man wird eh vorher gesehen. */
      /* schleichAn statt S.schleicht: S.schleicht ist in der Luft immer
         falsch, sonst waere leises Landen gar nicht moeglich. */
      if(!schleichAn) laerm(S.x,S.etage,TUNE.laermWeite*0.8);
    }
    S.vy=0; S.amBoden=true; S.letzterBoden=S.t;
  }
  else S.amBoden=false;

  /* Treppe: hoch und runter.
     Klammern sind hier wichtig - && bindet staerker als ||, sonst haengt
     die halbe Bedingung am falschen Zweig. */
  const treppe = S.amBoden && anTreppe(S.x);
  const runterAn = !!(keys['ArrowDown'] || keys['KeyS']) || touchRunterAn;

  /* Tiefe. W und S sind kontextabhaengig: an der Treppe wechseln sie die
     Etage wie frueher, ueberall sonst gehen sie nach hinten und vorne.
     Das spart zwei zusaetzliche Knoepfe am Handy.

     ACHTUNG, hier steht bewusst KEIN bewegeTiefe(S,...): die Engine-Funktion
     schreibt auf e.t - und S.t ist in diesem Level die Spielzeit. Der Aufruf
     hat die Uhr jeden Frame ueberschrieben und auf 0..1 geklemmt, wodurch
     alle Animationen praktisch stehen blieben. Deshalb hier ausgeschrieben
     auf S.tiefe. */
  /* In diesem Level ist die Tiefe aus (siehe TIEFE_PRO_SEITE in welt.js):
     die Schule lebt von Sicht, Laerm und Timing, nicht vom Ausweichen zur
     Seite. W und S sind hier nur noch die Treppe. */
  if(!treppe&&tiefeAn()){
    const rt=(runterAn?1:0)-(hochAn?1:0);
    const langsam=S.schleicht?0.55:1;
    const zielVt=rt*TUNE.tiefeTempo*langsam;
    S.vt += (zielVt-S.vt)*Math.min(1,14*dt);
    S.tiefe = Math.max(0,Math.min(1,S.tiefe+S.vt*dt));
  }

  if(treppe && hochAn && S.etage < BODEN.length-1){
    S.etage++; S.y=BODEN[S.etage]; S.vy=0; hochAn=false;
    SFX.landen(); meldung('ETAGE '+(S.etage+1),1); nachricht('etage');
  } else if(treppe && runterAn && S.etage > 0){
    S.etage--; S.y=BODEN[S.etage]; S.vy=0;
    keys['ArrowDown']=false; keys['KeyS']=false; touchRunterAn=false;
    SFX.landen(); meldung('ETAGE '+(S.etage+1),1); nachricht('etage');
  }

  /* Aktion: Ausgang, Tuer oder Spind */
  while(aktionPuffer.length){
    aktionPuffer.shift();
    const ri=raumBei(S.etage,S.x), si=spindBei(S.etage,S.x);
    const hm=S.lehrer.find(L=>L.hausmeister&&L.hatSchluessel&&L.e===S.etage&&Math.abs(L.x-S.x)<14);
    if(amCodespind()){ codeOeffnen(); }
    else if(amPolaroid()){
      if(MOMENT.fund(1)){ S.polaroidRunde=true; saftRuf('fund',S.x-S.kamX,S.y-S.kamY-14,'POLAROID'); }
    }
    else if(amAusgang(S.x)){
      if(S.hatSchluessel&&S.erwischtZahl>0&&!S.direktorGesprochen){
        S.direktorGesprochen=true;
        starteGespraech(DIREKTOR_AUSGANG,'start',()=>starteCutscene());
      }
      else if(S.hatSchluessel){ starteCutscene(); }
      else { meldung('ABGESCHLOSSEN'); SFX.nichts(); }
    } else if(hm){
      /* Zwei Wege: ablenken und zugreifen - oder ihn ansprechen.
         Wer ihn anschaut, waehrend er hinschaut, redet eben. */
      if(!(hm.suchtX!=null||hm.abgelenkt>0)){ starteHausmeisterGespraech(hm); }
      else if(hm.suchtX!=null||hm.abgelenkt>0){
        hm.hatSchluessel=false; S.hatSchluessel=true;
        SFX.fund(); S.blitz=1; nimmDing('SCHLUESSEL'); saftRuf('fund',S.x-S.kamX,S.y-S.kamY-14,'SCHLUESSEL');
        meldung('SCHLUESSEL VOM GUERTEL GEZOGEN',2.4); meldung('ROTE WOLLE AM SCHLUESSEL.',2);
        zeigeHinweis('RAUS HIER - ERDGESCHOSS',3);
      } else { meldung('ER SCHAUT DIREKT HIN'); SFX.nichts(); }
    } else if(ri>=0){
      /* Tueren liegen an der Rueckwand - man muss hin. */
      if(tiefeAn()&&S.tiefe>TUNE.tuerTiefe){ meldung('ZU WEIT VORNE - NACH HINTEN'); SFX.nichts(); }
      else betreteRaum(ri);
    }
    else if(si>=0){
      if(tiefeAn()&&S.tiefe>TUNE.tuerTiefe){ meldung('ZU WEIT VORNE - NACH HINTEN'); SFX.nichts(); }
      else
      if(S.spindAbkuehlung>0){ meldung('NOCH '+Math.ceil(S.spindAbkuehlung)+' SEKUNDEN'); SFX.nichts(); }
      else rein(si);
    }
  }

  lehrerLogik(dt);
  kamera(dt,false);
}

/* ---- Raum betreten und verlassen ---- */
function betreteRaum(i){
  const ersterRaum=S.entdeckt.size===0;
  S.raum=i; S.modus='raum'; S.raumX=W/2; S.suchT=0; S.suchZiel=-1;
  S.entdeckt.add(i); SFX.tuer(); S.blende=1;
  meldung(RAEUME[i].name,1.4);
  if(ersterRaum) nachricht('raum');
}
function verlasseRaum(){
  S.modus='spiel'; S.raum=null; SFX.tuer(); S.blende=1; S.vx=0;
}
function imRaum(dt){
  if(S.blende>0) S.blende=Math.max(0,S.blende-dt*3);
  const richtung=(rechtsAn?1:0)-(linksAn?1:0);
  if(richtung) S.blick=richtung;
  S.raumX += richtung*TUNE.gehTempo*.8*dt;
  const links=42, rechts=W-42;
  S.raumX=Math.max(links,Math.min(rechts,S.raumX));
  if(richtung&&Math.random()<.06) SFX.schritt();

  const r=RAEUME[S.raum];
  const plaetze=moebelPlaetze(r);
  let nah=-1;
  plaetze.forEach((p,i)=>{ if(Math.abs(p.x+8-S.raumX)<14) nah=i; });
  const anTuerRaus = S.raumX<=links+2;

  if(S.suchT>0){
    S.suchT-=dt;
    if(S.suchT<=0){
      S.durchsucht.add(S.raum+':'+S.suchZiel);
      const zettel=S.zettel.find(z=>z.raum===S.raum&&z.moebel===S.suchZiel&&!z.gefunden);
      const fund=S.funde.find(f=>f.raum===S.raum&&f.moebel===S.suchZiel&&!f.gefunden);
      if(S.raum===S.handyRaumNr && S.suchZiel===TUNE.handyMoebel && !S.handyGeholt){
        /* Dein eingezogenes Handy. Rein optional - aber ohne das bleibt
           die restliche Nacht ohne Nachrichten, siehe setzeFlag unten. */
        S.handyGeholt=true; SFX.fund(); S.blitz=1;
        setzeFlag('handyZurueck');
        aendereWert('ruf',5);
        meldung('DEIN HANDY - EINGEZOGEN UND WIEDER DA',2.6);
        zeigeHinweis('JETZT SCHREIBEN DIR DIE JUNGS WIEDER',3);
      } else if(S.raum===S.schluesselRaum && S.suchZiel===S.schluesselMoebel && !S.hatSchluessel){
        S.hatSchluessel=true; SFX.fund(); S.blitz=1; nimmDing('SCHLUESSEL'); saftRuf('fund',W/2,50,'SCHLUESSEL');
        meldung('SCHLUESSEL GEFUNDEN',2.4); meldung('ROTE WOLLE AM SCHLUESSEL.',2); zeigeHinweis('RAUS HIER - ERDGESCHOSS',3);
        nachricht('schluessel');
      } else if(RAEUME[S.raum].moebel[S.suchZiel]==='sicherung'){
        /* Der Sicherungskasten: der Flur wird dunkel. Die Lehrer sehen
           dann nur noch halb so weit - mit Lampe an bist du trotzdem ein
           Leuchtturm. */
        S.stromAus=TUNE.stromAusDauer; SFX.alarm(); S.blitz=.2;
        S.durchsucht.delete(S.raum+':'+S.suchZiel);
        meldung('SICHERUNG RAUS - DER FLUR IST DUNKEL',2.6);
      } else if(zettel){
        zettel.gefunden=true;
        S.hinweisStufe++;                     // erster Fund = Etage, zweiter = Raum
        SFX.fund(); S.blitz=.5; saftRuf('fund',W/2,50,'ZETTEL');
        meldung(S.hinweisStufe===1?'ZETTEL GEFUNDEN':'NOTIZ GEFUNDEN',1.6);
        zeigeHinweis(zielText(S.hinweisStufe),4);
        hilfeTipp('zettel','ZETTEL VERRATEN, WO DER SCHLUESSEL IST','ZETTEL VERRATEN, WO DER SCHLUESSEL IST'); HILFE.ziel(zielText(S.hinweisStufe));
        nachricht('zettel');
      } else if(fund){
        fund.gefunden=true; SFX.fund(); S.blitz=.35; saftRuf('fund',W/2,50,'FUND');
        if(fund.art==='akku'){ S.akku=Math.min(100,S.akku+40); meldung('AKKU +40',1.6); }
        else if(fund.art==='energie'){ S.boost=8; meldung('ENERGYDRINK - SCHNELLER',1.8); }
        else if(fund.art==='code'){ S.codeBekannt=true;
          meldung('ZETTEL: FERDIS SPIND, ETAGE 3 - '+S.code.join(' '),5); }
        else { meldung(pick(NOTIZEN),2.6); }
      } else { SFX.nichts(); meldung('NICHTS DRIN',1); }
    }
    return;
  }
  while(aktionPuffer.length){
    aktionPuffer.shift();
    if(anTuerRaus){ verlasseRaum(); return; }
    if(nah>=0){
      if(S.durchsucht.has(S.raum+':'+nah)){ meldung('SCHON DURCHSUCHT',1); SFX.nichts(); }
      else { S.suchT=TUNE.suchDauer; S.suchZiel=nah; SFX.suchen(); }
    }
  }
  S.nahesMoebel=nah; S.anTuerRaus=anTuerRaus;
}
/* ---- Raum-Kulisse (6c) ------------------------------------------------------
   Jeder Raumtyp wird einmal vorgezeichnet (verlauf 'raum'+Index+Breite) und dann nur noch
   als Bild gelegt. Ruhig, statisch, ohne Zufall je Bild. Alles Gedaempfte hier ist Kulisse und
   NICHT durchsuchbar - die Moebel mit Umriss davor (SPR) sind das, was man durchsucht. */
const kr=(g,x,y,w,h,c,a)=>{ if(a!==undefined) g.globalAlpha=a; g.fillStyle=c;
  g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); if(a!==undefined) g.globalAlpha=1; };

/* Mondlicht auf dem Boden: schraeger Streifen unter einem Fenster, durch den Rahmen geteilt. */
function kuMondfleck(g,x,w,y0,laenge,a,teile){
  const rt=teile||2;
  for(let t=0;t<laenge;t++){
    const dx=Math.round(t*TUNE.raum.mondSchraeg), fa=a*(1-t/laenge);
    if(fa<.012) break;
    for(let k=0;k<rt;k++){ const bw=Math.floor(w/rt)-1; kr(g,x+dx+k*(bw+1)+1,y0+t,bw,1,P.mondlicht,fa); }
  }
}
function kuFenster(g,st,x,y,w,h,v){
  kr(g,x-2,y-2,w+4,h+4,st.kante); kr(g,x-1,y-1,w+2,h+2,P.ink);
  g.drawImage(fensterBild(v),x,y,w,h);
  kr(g,x+Math.floor(w/2)-1,y,2,h,P.rahmen); kr(g,x,y+Math.floor(h/2),w,1,P.rahmen);
  kr(g,x-3,y+h+1,w+6,2,st.moebelHell); kr(g,x-3,y+h+3,w+6,1,P.ink,.5);   // Fensterbank
  kr(g,x,y+h-3,w,3,P.mondlicht,.08);                                       // Mondlicht auf der Scheibe
}
function kuHeizung(g,st,x,y,w,h){
  kr(g,x,y,w,h,st.moebel);
  for(let i=1;i<w-1;i+=3){ kr(g,x+i,y+1,1,h-2,st.moebelHell); }
  kr(g,x,y,w,1,st.moebelHell,.8);
}
function kuUhr(g,st,x,y){
  kr(g,x,y,9,9,st.moebelHell); kr(g,x+1,y+1,7,7,P.mond,.55); kr(g,x+4,y+2,1,3,P.ink); kr(g,x+4,y+4,3,1,P.ink);
}
function kuKarte(g,st,x,y,w,h,seed){
  kr(g,x-1,y-1,w+2,h+2,st.moebel); kr(g,x,y,w,h,'#2c4048');
  const R=kulisseZufall(seed);
  for(let i=0;i<7;i++){ const bw=3+Math.floor(R()*7), bh=2+Math.floor(R()*5);
    kr(g,x+1+Math.floor(R()*(w-bw-2)),y+1+Math.floor(R()*(h-bh-2)),bw,bh,['#4f6a4a','#6a6a46','#56664f'][i%3]); }
  kr(g,x-2,y-2,w+4,1,P.kork); kr(g,x-2,y+h+1,w+4,1,P.kork);
}
function kuPoster(g,st,x,y,w,h,c,seed){
  kr(g,x,y,w,h,st.moebel); kr(g,x+1,y+1,w-2,h-2,c,.55);
  const R=kulisseZufall(seed); for(let i=0;i<3;i++) kr(g,x+2,y+3+i*4,w-4-Math.floor(R()*5),1,P.mond,.4);
  kr(g,x+Math.floor(w/2)-1,y+h-6,3,3,P.gold,.5);
}
function kuTafel(g,st,x,y,w,h,seed){
  kr(g,x-2,y-2,w+4,h+4,P.kulHolz); kr(g,x,y,w,h,P.tafelGruen);
  kr(g,x,y,w,1,P.tafelGruen2);
  const R=kulisseZufall(seed); let yy=y+5;
  while(yy<y+h-6){ kr(g,x+4,yy,8+Math.floor(R()*(w-26)),1,P.kreide,.55); yy+=5+Math.floor(R()*3); }
  kr(g,x-3,y+h+2,w+6,2,P.kulHolzHell);                   // Ablage
  kr(g,x+5,y+h+1,5,1,P.kreide,.8); kr(g,x+w-12,y+h,6,2,P.gold,.55);   // Kreide, Schwamm
}
/* Reihe Tisch+Stuhl. Der Stuhl steht davor (man sieht die Lehne), nachts oft hochgestellt. */
function kuTisch(g,st,x,yB,s,hoch){
  const w=13+4*s, h=6+2*s, ty=yB-h;
  kr(g,x+1,yB,w-2,1,P.ink,.35);                          // Schatten
  kr(g,x,ty,w,2,st.moebelHell);
  kr(g,x+1,ty+2,1,h-2,st.moebel); kr(g,x+w-2,ty+2,1,h-2,st.moebel);
  kr(g,x+3,ty+3,w-6,1,st.moebel,.5);
  if(hoch){ kr(g,x+3,ty-2,w-6,1,st.moebelHell); kr(g,x+3,ty-5,1,3,st.moebel); kr(g,x+w-4,ty-5,1,3,st.moebel); kr(g,x+3,ty-6,w-6,1,st.moebel); }
  else { kr(g,x+3,ty+1,w-6,3+s,st.moebel); kr(g,x+3,ty+1,w-6,1,st.moebelHell,.7);
         kr(g,x+4,ty+4+s,1,h-4-s,st.moebel); kr(g,x+w-5,ty+4+s,1,h-4-s,st.moebel); }
}
function kuReihe(g,st,x0,x1,yB,s,abstand,hoch,lueckeX,lueckeB){
  for(let x=x0;x+13+4*s<=x1;x+=abstand){
    if(lueckeX!==undefined&&x+13+4*s>lueckeX&&x<lueckeX+lueckeB) continue;
    kuTisch(g,st,x,yB,s,hoch); }
}
/* Fussboden: Material, Fugen im Fluchtpunkt, Boden unter y0 bis ganz unten. */
function kuBoden(g,st,y0,seed){
  const cx=W/2, hgt=H-y0, R=kulisseZufall(seed);
  g.save(); g.beginPath(); g.rect(26,y0,W-52,136-y0); g.rect(0,136,W,H-136); g.clip();
  kr(g,0,y0,W,hgt,st.boden);
  const grad=g.createLinearGradient(0,y0,0,H); grad.addColorStop(0,'rgba(0,0,0,.35)'); grad.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=grad; g.fillRect(0,y0,W,hgt);
  const fuge=(a)=>{ g.globalAlpha=a; g.fillStyle=st.boden2; };
  const art=st.bodenArt;
  const fan=(n,sp0,sp1,a)=>{ fuge(a);
    for(let i=-n;i<=n;i++) for(let y=y0;y<H;y++){ const f=(y-y0)/hgt; g.fillRect(Math.round(cx+i*(sp0+(sp1-sp0)*f)),y,1,1); }
    g.globalAlpha=1; };
  const quer=(k,a)=>{ fuge(a); for(let i=0;i<k;i++){ const y=y0+Math.round(hgt*Math.pow((i+1)/k,1.6)); g.fillRect(0,y,W,1); } g.globalAlpha=1; };
  if(art==='fliesen'){ fan(14,14,34,.55); quer(8,.55); }
  else if(art==='linoleum'){ fan(9,22,46,.45); quer(6,.35);
    for(let i=0;i<10;i++) kr(g,Math.floor(R()*W),y0+6+Math.floor(R()*(hgt-8)),3+Math.floor(R()*5),1,st.boden2,.5); }
  else if(art==='parkett'){ for(let y=y0+3,k=0;y<H;y+=3+Math.floor((y-y0)/14),k++){ fuge(.5); g.fillRect(0,y,W,1);
      for(let x=(k%2)*9;x<W;x+=18+Math.floor((y-y0)/3)) g.fillRect(x,y,1,3+Math.floor((y-y0)/14)); }
    g.globalAlpha=1; }
  else if(art==='teppich'){ fan(10,20,40,.22); quer(7,.22);
    kr(g,Math.round(cx-70),y0+12,140,hgt-22,st.teppich,.5); kr(g,Math.round(cx-66),y0+16,132,hgt-30,st.boden,.35);
    for(let x=Math.round(cx-66);x<cx+66;x+=6){ kr(g,x,y0+14,3,1,st.teppich,.9); kr(g,x,H-16,3,1,st.teppich,.9); } }
  else { /* beton */
    for(let i=0;i<70;i++) kr(g,Math.floor(R()*W),y0+Math.floor(R()*hgt),1+Math.floor(R()*3),1,st.boden2,.55);
    fuge(.4); g.fillRect(0,y0+Math.round(hgt*.38),W,1); g.fillRect(0,y0+Math.round(hgt*.78),W,1);
    for(const x of [Math.round(W*.28),Math.round(W*.66)]) g.fillRect(x,y0,1,hgt); g.globalAlpha=1; }
  g.restore();
}
/* Pixel-Bogen (Ellipse) - eigener Strich, der Software-Canvas der Pruefung kennt kein ellipse(). */
function kuBogen(g,cx,cy,rx,ry,von,bis,c,a){
  for(let w=von;w<bis;w+=1) kr(g,cx+Math.cos(w*Math.PI/180)*rx,cy+Math.sin(w*Math.PI/180)*ry,1,1,c,a); }
/* Spielfeldlinien der Turnhalle in Perspektive */
function kuFeld(g,st,y0){
  g.save(); g.beginPath(); g.rect(26,y0,W-52,136-y0); g.rect(0,136,W,H-136); g.clip();
  const cx=Math.round(W/2), lc=P.kulLinie;
  kr(g,26,y0+6,W-52,1,lc,.45);                       // Grundlinie
  kr(g,26,H-14,W-52,1,lc,.45);                       // Seitenlinie vorn
  kr(g,cx,y0+6,1,H-14-y0-6,lc,.4);                   // Mittellinie
  kuBogen(g,cx,Math.round(y0+(H-y0)*.55),34,13,0,360,lc,.4);   // Mittelkreis (flache Ellipse)
  kuBogen(g,cx-120,y0+6,44,26,0,180,lc,.4); kuBogen(g,cx+120,y0+6,44,26,0,180,lc,.4);   // Dreierlinien
  g.globalAlpha=1; g.restore();
}
function kuRegalBuecher(g,x,y,w,h,seed,a){
  const R=kulisseZufall(seed); const fb=P.buchFarben;
  kr(g,x,y,w,h,P.kulHolz); kr(g,x+1,y+1,w-2,h-2,P.ink,.55);
  for(let reihe=0;reihe*14+14<=h;reihe++){ const yB=y+(reihe+1)*14-1; let xx=x+2;
    kr(g,x+1,yB,w-2,2,P.kulHolzHell);
    while(xx<x+w-4){ const bw=2+Math.floor(R()*2), bh=7+Math.floor(R()*5);
      if(R()<.07){ xx+=3+Math.floor(R()*5); continue; }
      kr(g,xx,yB-bh,bw,bh,fb[Math.floor(R()*fb.length)],a); kr(g,xx,yB-bh,bw,1,P.mond,.12); xx+=bw; } }
}
function kuAktenschrank(g,st,x,y,w,h){
  kr(g,x,y,w,h,st.moebel); kr(g,x,y,w,1,st.moebelHell); kr(g,x+w-1,y,1,h,P.ink,.4);
  const n=Math.floor(h/10);
  for(let i=0;i<n;i++){ const yy=y+2+i*10; kr(g,x+2,yy,w-4,8,st.moebelHell,.55); kr(g,x+2,yy,w-4,1,P.ink,.5);
    kr(g,x+Math.floor(w/2)-2,yy+3,5,1,P.dim,.7); kr(g,x+4,yy+5,w-8,1,P.kreide,.3); }
}
function kuRohr(g,x,y,laenge,waag,dick,farbe){
  if(waag){ kr(g,x,y,laenge,dick,farbe); kr(g,x,y,laenge,1,P.rohrHell,.8); kr(g,x,y+dick-1,laenge,1,P.ink,.4);
    for(let xx=x+10;xx<x+laenge-4;xx+=46){ kr(g,xx,y-1,3,dick+2,P.rohrHell,.7); kr(g,xx,y-1,3,1,P.ink,.5); } }
  else { kr(g,x,y,dick,laenge,farbe); kr(g,x,y,1,laenge,P.rohrHell,.8); kr(g,x+dick-1,y,1,laenge,P.ink,.4);
    for(let yy=y+8;yy<y+laenge-4;yy+=34){ kr(g,x-1,yy,dick+2,3,P.rohrHell,.7); } }
}
function kuSicherung(g,st,x,y,w,h){
  kr(g,x,y,w,h,P.kulMetall); kr(g,x,y,w,1,P.rohrHell); kr(g,x+1,y+1,w-2,h-2,P.ink,.35);
  for(let i=0;i<Math.floor((w-4)/4);i++){ kr(g,x+2+i*4,y+3,2,5,P.kulMetallHell); kr(g,x+2+i*4,y+3,2,2,i%3?P.dim:P.gold,.7); }
  kr(g,x+2,y+h-5,3,3,P.rot,.7); kr(g,x+w-6,y+h-5,4,2,P.gruen,.5);
}
function kuFlasche(g,x,yB,c,h){ kr(g,x,yB-h,3,h,c,.75); kr(g,x+1,yB-h-2,1,2,P.kreide,.6); kr(g,x,yB-h,3,1,P.mond,.35); }
function kuKolben(g,x,yB,c){ kr(g,x+2,yB-9,2,4,P.licht,.55); kr(g,x+1,yB-5,4,2,c,.75); kr(g,x,yB-3,6,3,c,.75); kr(g,x,yB-3,6,1,P.mond,.3); }

/* ---- je Raumtyp ---- */
function kuKlasse(g,st,ri,o){
  const yb=TUNE.raum.wandUnten;
  /* Fenster (hinten, hoch) - Tafel steht daneben, nicht davor */
  const fb=34,fh=30,fy=52, plan=[];
  for(const f of o.fen){ const x=Math.round(W*f); kuFenster(g,st,x,fy,fb,fh,(ri+f*10|0)%4); kuHeizung(g,st,x+1,fy+fh+6,fb-2,12); plan.push([x,fb]); }
  kuTafel(g,st,Math.round(W*o.tafel),o.tafelY||60,o.tafelB||70,28,ri*17+3);
  kuUhr(g,st,Math.round(W*o.uhr),50);
  if(o.karte) kuKarte(g,st,Math.round(W*o.karte),58,26,20,ri*7+1);
  if(o.poster) kuPoster(g,st,Math.round(W*o.poster),56,18,24,o.posterFarbe,ri*5+2);
  if(o.schrank){ const sx=Math.round(W*o.schrank); kr(g,sx,70,30,yb-70,st.moebel); kr(g,sx,70,30,1,st.moebelHell);
    for(let i=0;i<3;i++){ kr(g,sx+2,73+i*12,26,10,P.ink,.4); kuRegalBuecher(g,sx+2,73+i*12,26,10,ri*3+i,.7); } }
  if(o.pflanze){ const px=Math.round(W*o.pflanze); kr(g,px,fy+fh-4,5,4,st.moebel); kr(g,px-1,fy+fh-9,7,5,P.gruen,.4); kr(g,px+2,fy+fh-12,2,3,P.gruen,.4); }
  /* Sockel + Boden + Tischreihen */
  const n=o.spalten, ab=Math.floor((W-80)/n);
  kuReihe(g,st,36,W-36,TUNE.raum.reiheFern,0,ab-6,o.hoch);
  kuReihe(g,st,30+Math.floor(ab/3),W-30,TUNE.raum.reiheNah,1,ab+4,o.hoch);
  return plan;
}
function kuChemie(g,st,ri,o){
  const yb=TUNE.raum.wandUnten;
  /* Periodentafel */
  kr(g,38,50,66,34,st.moebel); kr(g,39,51,64,32,P.ink,.5);
  for(let r=0;r<7;r++) for(let c=0;c<18;c++){ if(r===0&&c>0&&c<17) continue; if((r===1||r===2)&&c>1&&c<12) continue;
    kr(g,40+c*3.5,52+r*4,3,3,['#3a6a58','#6a5a3a','#3a4a6a','#6a3a52','#4a6a3a'][(c*3+r)%5],.55); }
  /* Regal mit Kolben */
  kr(g,116,56,76,2,st.moebelHell); kr(g,116,58,2,24,st.moebel); kr(g,190,58,2,24,st.moebel); kr(g,116,80,76,2,st.moebelHell);
  [[120,'#6fe0b0'],[132,'#e0e06f'],[144,'#e06f9a'],[156,'#6fb0e0'],[170,'#6fe0b0']].forEach(([x,c])=>kuKolben(g,x,56,c));
  [[124,'#e0e06f'],[137,'#6fb0e0'],[150,'#e06f9a'],[163,'#6fe0b0'],[176,'#e0e06f']].forEach(([x,c])=>kuFlasche(g,x,80,c,8));
  /* hohes Fenster */
  kuFenster(g,st,W-120,52,26,22,2);
  /* Abzug: Glasfront ueber der Bank */
  const ax=W-88; kr(g,ax,52,36,44,st.moebel); kr(g,ax+2,54,32,30,P.mondlicht,.10); kr(g,ax+2,54,32,1,st.moebelHell);
  kr(g,ax+17,54,2,30,st.moebel); kr(g,ax+4,60,10,1,P.mond,.15); kr(g,ax+6,66,5,1,P.mond,.12);
  kr(g,ax+4,86,28,2,P.gruen,.35); kr(g,ax-1,50,38,3,st.moebelHell);
  /* Sicherheitsdusche */
  const dx=W-36; kr(g,dx,46,2,40,P.kulMetallHell); kr(g,dx-1,70,4,2,P.kulMetallHell); kr(g,dx+2,72,1,10,P.gold,.65); kr(g,dx+1,82,3,2,P.gold,.65);
  kr(g,dx-12,58,10,10,P.notgruen,.8); kr(g,dx-8,60,2,6,P.mond,.8); kr(g,dx-10,62,6,2,P.mond,.8);
  /* Laborbank mit Spuele ueber die ganze Wand */
  kr(g,30,yb-24,W-60,3,P.kulMetallHell); kr(g,30,yb-21,W-60,1,P.ink,.5);
  kr(g,30,yb-20,W-60,20,st.moebel);
  for(let x=34;x<W-34;x+=26){ kr(g,x,yb-18,23,16,st.moebelHell,.55); kr(g,x+10,yb-12,3,1,P.dim,.8); kr(g,x,yb-18,23,1,P.ink,.5); }
  const sx=Math.round(W*.46); kr(g,sx,yb-27,26,3,P.ink,.6); kr(g,sx+4,yb-26,18,2,P.kulMetall); // Spuele
  kr(g,sx+12,yb-38,2,11,P.kulMetallHell); kr(g,sx+12,yb-38,8,2,P.kulMetallHell);                      // Hahn
  kr(g,sx+19,yb-37,1,4,P.neon2,.4);
  kuKolben(g,34,yb-24,'#6fe0b0'); kuKolben(g,48,yb-24,'#e06f9a'); kr(g,64,yb-30,10,6,P.kulMetall); kr(g,66,yb-32,6,2,P.gold,.55); // Brenner/Becher
  kuFlasche(g,Math.round(W*.66),yb-24,'#6fb0e0',9); kuFlasche(g,Math.round(W*.66)+6,yb-24,'#e0e06f',7);
  /* Hocker auf dem Boden, hinten */
  for(const x of [60,130,200]){ kr(g,x,yb+12,9,2,st.moebelHell); kr(g,x+1,yb+14,1,6,st.moebel); kr(g,x+7,yb+14,1,6,st.moebel); }
  return [[W-120,26]];
}
function kuBiblio(g,st,ri,o){
  const yb=TUNE.raum.wandUnten;
  /* Regalwand ueber die ganze Breite: vier Felder */
  const feld=Math.floor((W-56)/4);
  for(let i=0;i<4;i++){ if(i===2) continue; kuRegalBuecher(g,28+i*feld,47,feld-1,yb-47,ri*11+i,.55); }
  /* Mitte: Lesenische mit Fenster und Lampe */
  const mx=28+2*feld; kr(g,mx,47,feld-1,yb-47,st.wand); 
  kuFenster(g,st,mx+Math.floor(feld/2)-14,54,28,32,1);
  kr(g,mx,47,feld-1,1,P.kulHolzHell);
  /* Leiter */
  const lx=28+feld-12; kr(g,lx,56,1,yb-56,P.kulHolzHell); kr(g,lx+9,56,1,yb-56,P.kulHolzHell);
  for(let y=62;y<yb-2;y+=8) kr(g,lx,y,10,1,P.kulHolzHell);
  /* Lesetisch mit Leselampe (gruener Schirm, warmer Schein) */
  kr(g,mx+10,yb-18,feld-22,2,P.kulHolzHell); kr(g,mx+12,yb-16,1,16,P.kulHolz); kr(g,mx+feld-14,yb-16,1,16,P.kulHolz);
  kr(g,mx+feld-30,yb-30,1,12,P.kulMetallHell); kr(g,mx+feld-34,yb-34,8,4,'#2f6a4a'); kr(g,mx+feld-34,yb-31,8,1,P.gold,.7);
  const gl=g.createRadialGradient(mx+feld-30,yb-26,2,mx+feld-30,yb-26,40);
  gl.addColorStop(0,'rgba(255,214,120,.32)'); gl.addColorStop(1,'rgba(255,214,120,0)'); g.fillStyle=gl; g.fillRect(mx-10,yb-70,feld+20,90);
  /* Globus */
  const gx=W-62; kr(g,gx+7,yb-8,2,8,P.kulMetallHell); kr(g,gx+3,yb-1,10,1,P.kulMetallHell);
  kr(g,gx+2,yb-24,12,12,'#2a4a6a'); kr(g,gx+3,yb-23,5,4,'#4f6a4a'); kr(g,gx+8,yb-19,4,5,'#4f6a4a'); kr(g,gx+2,yb-24,12,1,P.mond,.3);
  /* Lesetische hinten auf dem Boden */
  kuReihe(g,st,60,W-70,TUNE.raum.reiheFern,0,56,false);
  return [[mx+Math.floor(feld/2)-14,28]];
}
function kuLehrer(g,st,ri,o){
  const yb=TUNE.raum.wandUnten;
  /* Faecherwand: 3 Reihen Postfaecher, Papiere gucken raus */
  const fx=36; kr(g,fx-2,52,104,36,st.moebel); kr(g,fx-2,52,104,1,st.moebelHell);
  const R=kulisseZufall(88);
  for(let r=0;r<3;r++) for(let c=0;c<9;c++){ const x=fx+c*11, y=54+r*11;
    kr(g,x,y,10,10,P.ink,.5); kr(g,x,y,10,1,st.moebelHell,.6);
    if(R()<.7) kr(g,x+1,y+3+Math.floor(R()*3),8,6,['#8c94ad','#d9c07a','#c9a2a2','#a2c9c0'][Math.floor(R()*4)],.45); }
  /* Uhr + Pinnwand + Fenster */
  kuUhr(g,st,Math.round(W*.456),50);
  kr(g,Math.round(W*.5),52,34,24,P.tuer); kr(g,Math.round(W*.5)+1,53,32,22,P.kork);
  [[3,3,9,8,P.dim],[15,5,8,7,P.neon],[25,3,6,9,P.gold],[8,13,10,7,P.dim]].forEach(([x,y,w,h,c])=>{ kr(g,Math.round(W*.5)+x,53+y,w,h,c,.5); });
  kuFenster(g,st,Math.round(W*.62),52,30,28,3);
  /* Kuechenzeile rechts: Arbeitsplatte, Kaffeemaschine, Kanne, Tassenregal */
  const kx=W-86; kr(g,kx,yb-22,58,3,P.kulMetallHell); kr(g,kx,yb-19,58,19,st.moebel);
  for(let x=kx+2;x<kx+56;x+=19){ kr(g,x,yb-17,17,15,st.moebelHell,.5); kr(g,x+7,yb-11,3,1,P.dim,.8); }
  kr(g,kx+6,yb-40,18,18,P.ink); kr(g,kx+7,yb-39,16,16,P.kulMetall); kr(g,kx+9,yb-36,12,4,P.neon,.5); kr(g,kx+10,yb-30,10,3,P.ink); kr(g,kx+12,yb-26,6,4,P.mond,.35);
  kr(g,kx+30,yb-30,8,8,P.mond,.2); kr(g,kx+29,yb-31,10,2,P.kulMetallHell); kr(g,kx+39,yb-28,3,1,P.kulMetallHell);
  kr(g,kx+46,yb-26,4,4,P.mond,.3); kr(g,kx+44,yb-34,10,1,P.kulHolzHell); for(let i=0;i<3;i++) kr(g,kx+45+i*3,yb-37,2,3,P.mond,.35);
  /* Konferenztisch hinten: langer Tisch, Stuehle, Papiere */
  const ty=TUNE.raum.reiheFern, tx=Math.round(W*.2), tw=Math.round(W*.5);
  kr(g,tx,ty-8,tw,3,st.moebelHell); kr(g,tx,ty-5,tw,1,P.ink,.5);
  for(let x=tx+4;x<tx+tw-6;x+=tw-10){ kr(g,x,ty-5,2,6,st.moebel); }
  for(let x=tx+8;x<tx+tw-12;x+=22){ kr(g,x,ty-5,10,5,st.moebel,.0); kr(g,x+2,ty-10,6,2,P.kreide,.35); kr(g,x,ty-3,10,6,st.moebel); kr(g,x,ty-3,10,1,st.moebelHell,.7); }
  return [[Math.round(W*.62),30]];
}
function kuBuero(g,st,ri,o){
  const yb=TUNE.raum.wandUnten;
  /* Pinnwand voller Aushaenge, Uhr */
  kr(g,36,52,52,32,P.tuer); kr(g,37,53,50,30,P.kork);
  [[3,3,12,9,P.dim],[18,4,10,12,P.gold],[31,3,14,8,P.neon],[5,16,9,10,P.neon2],[18,19,12,8,P.dim],[33,15,12,12,P.dim]].forEach(([x,y,w,h,c])=>{ kr(g,37+x,53+y,w,h,c,.45); kr(g,37+x+Math.floor(w/2),53+y,1,1,P.rot); });
  kuUhr(g,st,100,52);
  /* Fenster mit Jalousie */
  const fx=Math.round(W*.42); kuFenster(g,st,fx,52,32,30,0); for(let y=54;y<80;y+=3) kr(g,fx,y,32,1,st.moebel,.75);
  /* Kopierer */
  const kx=Math.round(W*.58); kr(g,kx,yb-34,30,34,P.kulMetall); kr(g,kx,yb-34,30,3,P.kulMetallHell); kr(g,kx+2,yb-30,26,4,P.mond,.35);
  kr(g,kx+3,yb-24,12,3,P.neon2,.5); kr(g,kx+20,yb-24,5,3,P.gruen,.6); kr(g,kx+3,yb-18,24,1,P.ink,.5); kr(g,kx+3,yb-9,24,1,P.ink,.5); kr(g,kx+22,yb-34,6,1,P.kreide,.4);
  /* Aktenschraenke */
  for(let i=0;i<3;i++) kuAktenschrank(g,st,W-28-(i+1)*24-i,yb-52,24,52);
  /* Theke: Platte, Front, Klingel, Telefon, Stempel */
  const tx=30, tw=Math.round(W*.34); kr(g,tx,yb-24,tw,3,st.moebelHell); kr(g,tx,yb-21,tw,21,st.moebel);
  for(let x=tx+3;x<tx+tw-4;x+=15){ kr(g,x,yb-18,12,16,st.moebelHell,.45); kr(g,x,yb-18,12,1,P.ink,.5); }
  kr(g,tx+tw-28,yb-29,8,5,P.kulMetall); kr(g,tx+tw-26,yb-31,4,2,P.kulMetallHell); kr(g,tx+tw-18,yb-28,6,4,P.gold,.6);
  kr(g,tx+10,yb-27,12,3,P.kreide,.3);
  /* Stuehle hinten fuer Wartende */
  for(let x=Math.round(W*.36);x<Math.round(W*.36)+66;x+=14){ kr(g,x,TUNE.raum.reiheFern-8,10,3,st.moebel); kr(g,x,TUNE.raum.reiheFern-5,10,6,st.moebelHell,.5); kr(g,x+1,TUNE.raum.reiheFern+1,1,3,st.moebel); kr(g,x+8,TUNE.raum.reiheFern+1,1,3,st.moebel); }
  return [[fx,32]];
}
function kuTurn(g,st,ri,o){
  const yb=TUNE.raum.wandUnten;
  /* hohe Fensterreihe */
  const plan=[]; const n=5, bw=22, ab=Math.floor((W-72)/n);
  for(let i=0;i<n;i++){ const x=36+i*ab+Math.floor((ab-bw)/2); kuFenster(g,st,x,48,bw,28,(i*7+ri)%4); plan.push([x,bw]); }
  /* Sprossenwand links und rechts */
  const spr=(x,w)=>{ kr(g,x,52,w,yb-52,P.ink,.35); kr(g,x,52,2,yb-52,P.kulHolzHell); kr(g,x+w-2,52,2,yb-52,P.kulHolzHell);
    for(let y=56;y<yb-2;y+=5) kr(g,x,y,w,1,P.kulHolzHell); };
  spr(32,40); spr(W-72,40);
  /* Basketballkorb mit Brett und Netz */
  const kx=Math.round(W/2)-15; kr(g,kx,78,30,18,P.kreide,.22); kr(g,kx,78,30,1,P.kreide,.5); kr(g,kx,95,30,1,P.kreide,.5); kr(g,kx,78,1,18,P.kreide,.5); kr(g,kx+29,78,1,18,P.kreide,.5);
  kr(g,kx+10,86,10,6,P.rot,.0); kr(g,kx+8,92,14,2,'#c9552f'); for(let i=0;i<5;i++) kr(g,kx+9+i*3,94,1,5,P.kreide,.35);
  /* Turnbank und Matten an der Wand */
  kr(g,90,yb-12,50,3,P.kulHolzHell); kr(g,92,yb-9,2,9,P.kulHolz); kr(g,136,yb-9,2,9,P.kulHolz);
  kr(g,W-130,yb-14,40,14,'#2c3a5a'); kr(g,W-130,yb-14,40,2,'#3b4d78'); kr(g,W-130,yb-6,40,1,P.ink,.4);
  /* Ballwagen */
  kr(g,150,yb-12,20,9,P.kulMetall); kr(g,150,yb-12,20,1,P.kulMetallHell); for(let i=0;i<3;i++){ kr(g,152+i*6,yb-15,5,5,'#c9552f',.8); }
  kr(g,152,yb-3,3,3,P.ink); kr(g,166,yb-3,3,3,P.ink);
  return plan;
}
function kuWerk(g,st,ri,o){
  const yb=TUNE.raum.wandUnten, keller=o.keller;
  if(keller){ /* Ziegel */
    for(let y=46,r=0;y<yb;y+=4,r++){ kr(g,28,y,W-56,1,P.ziegelHell,.9); for(let x=28+(r%2)*8;x<W-28;x+=16) kr(g,x,y,1,4,P.ziegelHell,.9); } }
  else { kr(g,28,yb-26,W-56,26,st.moebel,.6); for(let x=30;x<W-30;x+=12) kr(g,x,yb-26,1,26,P.ink,.35); }   // Wandverkleidung
  /* Rohre an der Decke und senkrecht, Ventilrad */
  kuRohr(g,28,52,W-56,true,5,P.rohr); kuRohr(g,28,62,W-56,true,3,P.rohr);
  const vx=keller?Math.round(W*.58):34+Math.round(W*.34)+8; kuRohr(g,vx,56,yb-56,false,4,P.rohr);
  kr(g,vx-3,76,10,2,P.rot,.8); kr(g,vx+1,73,2,8,P.rot,.8);
  if(!keller){
    /* Werkzeugwand: Lochplatte mit Silhouetten */
    const wx=34, ww=Math.round(W*.34); kr(g,wx,70,ww,34,P.kulHolz); kr(g,wx+1,71,ww-2,32,P.ink,.35);
    for(let y=73;y<101;y+=4) for(let x=wx+3;x<wx+ww-3;x+=4) kr(g,x,y,1,1,P.ink,.6);
    kr(g,wx+8,76,2,12,P.kulMetallHell); kr(g,wx+5,76,8,3,P.kulMetallHell);                    // Hammer
    kr(g,wx+22,76,1,14,P.kulMetallHell); kr(g,wx+20,90,5,3,P.rot,.6); kr(g,wx+20,76,5,1,P.kulMetallHell); // Zange
    kr(g,wx+36,78,16,2,P.kulMetallHell); for(let i=0;i<7;i++) kr(g,wx+36+i*2,80,1,1,P.kulMetallHell); kr(g,wx+50,76,4,5,P.kulHolzHell); // Saege
    kr(g,wx+62,76,2,18,P.kulMetallHell); kr(g,wx+60,92,6,2,P.kulMetallHell);                  // Schluessel
    kr(g,wx+ww-16,78,10,10,P.gold,.35); kr(g,wx+ww-12,74,2,4,P.kulMetallHell);                // Lampe
    /* Sicherungskasten */
    kuSicherung(g,st,wx+ww+16,58,30,26);
    /* Putzwagen/Regal: Flaschen, Eimer, Mopp */
    const px=W-84; kr(g,px,64,52,2,P.kulHolzHell); kr(g,px,82,52,2,P.kulHolzHell); kr(g,px+1,66,1,16,P.kulHolz); kr(g,px+50,66,1,16,P.kulHolz);
    [[3,'#6fb0e0'],[9,'#e06f9a'],[15,'#6fe0b0'],[24,'#e0e06f'],[31,'#6fb0e0']].forEach(([x,c])=>kuFlasche(g,px+x,64,c,9));
    kr(g,px+4,76,10,6,P.kulMetall); kr(g,px+20,72,8,10,P.kulMetall); kr(g,px+32,76,12,6,P.kulMetallHell,.5);
    kr(g,W-34,64,2,yb-64,P.kulHolzHell); kr(g,W-37,yb-12,8,12,P.kulMetall,.0); kr(g,W-38,yb-8,9,3,P.kreide,.35);   // Mopp
    /* Tischlampe auf dem Boden */
    const gl=g.createRadialGradient(130,yb-8,2,130,yb-8,46); gl.addColorStop(0,'rgba(255,200,110,.18)'); gl.addColorStop(1,'rgba(255,200,110,0)'); g.fillStyle=gl; g.fillRect(84,yb-54,92,70);
  } else {
    /* Sicherungen gross, Regale mit Kisten und Konserven, Spinnweben, Kellerfenster */
    kuSicherung(g,st,40,74,38,30);
    kr(g,100,68,70,2,P.kulHolzHell); kr(g,100,88,70,2,P.kulHolzHell); kr(g,101,70,2,36,P.kulHolz); kr(g,168,70,2,36,P.kulHolz);
    for(let i=0;i<4;i++){ kr(g,104+i*16,59+10,13,9,P.kulHolzHell,.55); kr(g,104+i*16,69,13,1,P.ink,.5); }
    for(let i=0;i<8;i++) kr(g,104+i*8,81,5,7,['#6a3a3a','#6a5a2a','#3a5a3a'][i%3],.6);
    kr(g,W-96,50,60,5,P.ink); kr(g,W-95,51,58,3,'#16224a'); kr(g,W-95,51,58,1,P.mondlicht,.35);   // Kellerfenster (Schlitz)
    for(let i=0;i<10;i++) kr(g,29+i,47+Math.floor(i/2),10-i,1,P.kreide,.12);                        // Spinnwebe
  }
}

const RAUM_ZEICHNER={ klasse:kuKlasse, chemie:kuChemie, biblio:kuBiblio, lehrer:kuLehrer, buero:kuBuero,
                      turnhalle:kuTurn, hausmeister:kuWerk, keller:kuWerk };
/* Ein Raum, einmal vorgezeichnet: Wand, Decke, Ausstattung, Boden mit Mondlicht. */
function raumKulisse(ri){
  const r=RAEUME[ri], st=STIL[r.stil]||STIL.klasse, o=Object.assign({},RAUM_ART[r.name]||{});
  return verlauf('raum'+ri+'_'+W,W,H,g=>{
    const yb=TUNE.raum.wandUnten, d=44;
    kr(g,0,0,W,H,st.wand);
    /* Decke: Platten, Leuchtstoffroehren (nachts aus), Lueftung */
    kr(g,0,0,W,d,P.ink,.22);
    for(let x=14;x<W;x+=26) kr(g,x,0,1,d,st.kante,.65);
    for(let y=14;y<d;y+=14) kr(g,0,y,W,1,st.kante,.5);
    for(const lx of [Math.round(W*.2),Math.round(W*.6)]){ kr(g,lx,3,46,5,st.moebelHell); kr(g,lx+2,4,42,3,P.licht,.14); kr(g,lx,17,46,5,st.moebelHell); kr(g,lx+2,18,42,3,P.licht,.14); }
    /* Raumrahmen und Wand */
    kr(g,26,d,W-52,yb-d,st.kante); kr(g,28,d+2,W-56,yb-d-2,st.wand);
    const wg=g.createLinearGradient(0,d,0,yb); wg.addColorStop(0,'rgba(0,0,0,.30)'); wg.addColorStop(1,'rgba(255,255,255,.04)'); g.fillStyle=wg; g.fillRect(28,d+2,W-56,yb-d-2);
    for(let x=28+30;x<W-30;x+=40) kr(g,x,d+2,1,yb-d-2,st.kante,.5);                // Wandfugen
    kr(g,26,d,W-52,2,P.ink,.35);
    kuBoden(g,st,yb,ri*31+5);
    if(r.stil==='turnhalle') kuFeld(g,st,yb);
    const fenster=(RAUM_ZEICHNER[r.stil]||kuKlasse)(g,st,ri,Object.assign({keller:r.stil==='keller'},o))||[];
    /* Sockelleiste an der Wand */
    kr(g,28,yb-3,W-56,3,st.sockel); kr(g,28,yb-3,W-56,1,st.kante,.8);
    /* Mondlicht der Fenster auf dem Boden */
    for(const [fx,fw] of fenster) kuMondfleck(g,fx,fw,yb+2,TUNE.raum.mondLaenge,TUNE.raum.mondAlpha,2);
    if(r.stil==='keller') kuMondfleck(g,W-96,60,yb+2,TUNE.raum.mondLaenge,TUNE.raum.mondAlpha,3);
  });
}

/* Raumschild ueber der Tuer (Text kommt zur Laufzeit, der Rest steckt in der Kulisse). */
function raumDeko(st,deckeY){
  /* Schild so breit wie der Name (vorher fest 44 px, BIBLIOTHEK/SEKRETARIAT/LEHRERZIMMER abgeschnitten). */
  const n=RAEUME[S.raum].name;
  ctx.fillStyle='#00000066'; ctx.fillRect(24,deckeY+50,textW(n)+4,9);
  text(n,26,deckeY+52,st.schild);
}

function moebelPlaetze(r){
  const n=r.moebel.length;
  const start=78, abstand=(W-160)/Math.max(1,n-1);
  /* Feste, aber pro Raum unterschiedliche Verschiebung. Vorher standen
     die Moebel in jedem der zehn Raeume exakt gleich. */
  const saat=RAEUME.indexOf(r)+1;
  return r.moebel.map((m,i)=>{
    const versatz=((saat*37+i*61)%23)-11;
    return { typ:m, x:Math.round(start+i*abstand+versatz) };
  });
}

/* ---- Lehrer ---- */
function lehrerLogik(dt){
  let jagt=false;
  const fl = S.fluchtAn ? TUNE.fluchtTempo : 1;    // in der Flucht sind alle schneller
  for(const L of S.lehrer){
    const tempo   = (L.chef?TUNE.chefTempo:TUNE.lehrerTempo)*fl;
    const jagdT   = (L.chef?TUNE.chefJagdTempo:TUNE.jagdTempo)*fl;
    const weite   = L.chef?TUNE.chefSicht:TUNE.sichtWeite;
    const dauer   = L.chef?TUNE.chefJagdDauer:TUNE.jagdDauer;
    if(L.jagd>0){
      if(L.routine){ L.routine=null; L.weg=false; }
      jagt=true; L.jagd-=dt;
      const dir=Math.sign(S.x-L.x)||1;
      L.v=dir; L.x+=dir*jagdT*dt;
      L.x=Math.max(20,Math.min(LEVEL_B-20,L.x));
      /* Der Direktor folgt dir auch die Treppe hoch */
      if(L.chef && L.e!==S.etage && anTreppe(L.x)){ L.e+=Math.sign(S.etage-L.e); }
      if(L.e===S.etage && S.modus==='spiel' && S.imSpind<0
         && Math.abs(L.x-S.x)<TUNE.fangDistanz) gefangen(L);
    } else if(L.suchtX!=null){
      /* Geht einem Geraeusch nach - der eigentliche Nutzen vom Werfen */
      const d=L.suchtX-L.x;
      L.v=Math.sign(d)||1;
      L.x+=L.v*TUNE.suchTempo*dt;
      if(Math.abs(d)<6){ L.suchtX=null; L.v=Math.random()<.5?1:-1;
        /* Am Zielort schaut sich JEDER noch kurz um - das ist dein
           Zeitfenster, nicht nur beim Hausmeister. */
        L.abgelenkt=2.6; }
    } else if(L.routine){
      /* Routine: hingehen, dort stehen und wegschauen. Am Klo ist er ganz
         weg - das ist das groesste Fenster im Level. */
      const r=L.routine, d=r.x-L.x;
      if(!r.da){
        if(Math.abs(d)>3){ L.v=Math.sign(d); L.x+=L.v*tempo*1.1*dt; }
        else { r.da=true; r.rest=r.dauer; L.v=-(Math.sign(S.x-L.x)||1)*0.001; }
      } else {
        r.rest-=dt; L.abgelenkt=Math.max(L.abgelenkt||0,0.2);
        if(r.rest<=0){ L.routine=null; L.weg=false; L.v=Math.random()<.5?1:-1;
          L.routineT=TUNE.routinePauseMin+Math.random()*(TUNE.routinePauseMax-TUNE.routinePauseMin); }
        else if(r.weg) L.weg=true;
      }
    } else if(L.pause>0){
      /* Stehenbleiben und sich umschauen. Ohne das laufen sie wie auf
         Schienen und sind auf die langweilige Art berechenbar. */
      L.pause-=dt;
      if(!L.umgedreht && L.pause<L.pauseDauer*0.5){ L.umgedreht=true; L.v*=-1; }
      if(L.pause<=0){ L.umgedreht=false; }
    } else {
      if(L.abgelenkt>0) L.abgelenkt-=dt;
      /* Zeit fuer die Routine? Nur normale Lehrer - Direktor und Hausmeister
         haben andere Sorgen. */
      if(!L.chef&&!L.hausmeister&&(L.routineT-=dt)<=0){
        const ziel=ROUTINEN.find(r=>r.e===L.e);
        if(ziel){ L.routine={...ziel, da:false, rest:0}; continue; }
      }
      L.x+=L.v*tempo*dt;
      /* dreht=false am Rand: dort ist die Richtung schon korrigiert.
         Wuerde die Pause sie nochmal umdrehen, liefe er sofort wieder
         aus dem Bereich und pausierte endlos - 92 Prozent Stillstand. */
      const halt=(dreht)=>{ L.pauseDauer=0.7+Math.random()*1.1;
                            L.pause=L.pauseDauer; L.umgedreht=!dreht; };
      if(L.x<L.von){ L.x=L.von; L.v=1; halt(false); }
      else if(L.x>L.bis){ L.x=L.bis; L.v=-1; halt(false); }
      /* Und ab und zu mittendrin kurz zurueckschauen */
      else if(Math.random()<0.05*dt) halt(true);
      /* Der Direktor wechselt regelmaessig die Etage */
      if(L.chef){
        L.wechselT-=dt;
        if(L.wechselT<=0 && anTreppe(L.x)){
          const richtung = L.e===0?1 : L.e===BODEN.length-1?-1 : (Math.random()<.5?1:-1);
          L.e+=richtung; L.wechselT=TUNE.chefEtagenWechsel;
          if(L.e===S.etage){ SFX.gesehen(); meldung('SCHRITTE IM TREPPENHAUS',1.6); }
        }
      }
    }
    /* Sicht - nur im Korridor, Raeume und Spinde sind sicher.
       Schleichen halbiert die Reichweite. */
    /* Licht macht dich weithin sichtbar - das ist der Preis der Lampe.
       Wer abgelenkt ist, schaut gerade woanders hin. */
    const abgelenkt = L.abgelenkt>0 || L.suchtX!=null;
    const dunkel = S.stromAus>0 && !S.lampe;
    const reichweite = L.weg ? 0 :
                       weite*(S.schleicht?TUNE.schleichSicht:1)
                     *(S.lampe?TUNE.lampeSichtBonus:1)*(abgelenkt?0.35:1)
                     *(dunkel?TUNE.stromAusSicht:1);
    /* KEINE Hoehenpruefung mehr. Die Etage trennt bereits sauber, und die
       alte Pruefung auf 22 Pixel machte einen Sprung von 34 Pixeln
       faktisch unsichtbar - dadurch kam man durch reines Sprungspammen
       an jedem Lehrer vorbei. */
    /* Sichtkegel in der Flaeche statt auf der Linie. Wer weit genug
       vorne oder hinten laeuft, ist ausserhalb - das ist der eigentliche
       Gewinn der Tiefe. Die seitliche Grenze steckt in welt.js. */
    const wache={x:L.x,t:L.t,blick:Math.sign(L.v)||1};
    const sichtbar = S.modus==='spiel' && S.imSpind<0 && L.e===S.etage
      && imSichtkegel(wache,{x:S.x,t:S.tiefe},reichweite,TUNE.kegelOeffnung||0.5);
    if(sichtbar){
      L.verdacht=Math.min(1,L.verdacht+TUNE.verdachtProSek*schwer().verdacht*dt);
    if(L.verdacht>.05&&HILFE.lernt('verdacht')){ HILFE.zaehle('verdacht'); saftRuf('zeitlupe',0.5,0.8); hilfeTipp('verdacht','BALKEN VOLL: ER JAGT DICH. GEH WEG!','BALKEN VOLL: ER JAGT DICH. GEH WEG!'); }
    if(L.chef) hilfeTipp('direktor','DER DIREKTOR SIEHT WEITER UND FOLGT DIR','DER DIREKTOR SIEHT WEITER UND FOLGT DIR');
      if(!L.gesehenPiep&&L.verdacht>.25){ L.gesehenPiep=true; SFX.gesehen(); }
      if(L.verdacht>=1&&L.jagd<=0){ L.jagd=dauer; SFX.alarm(); S.ruettel=L.chef?6:4; S.alarme++;
        saftRuf('trauma',(L.chef?6:4)/12);
        if(L.e===S.etage) saftRuf('popup','!',L.x-S.kamX,BODEN[L.e]-S.kamY-44,'#ff4d6d');
        meldung(L.chef?'DER DIREKTOR HAT DICH':'ER HAT DICH',1.6);
        hilfeTipp('jagd','LAUF - ODER E AM SPIND: VERSTECK','LAUF - ODER AB IN DEN SPIND: VERSTECK'); }
    } else {
      L.verdacht=Math.max(0,L.verdacht-TUNE.verdachtAbbau*dt);
      if(L.verdacht<=0) L.gesehenPiep=false;
    }
  }
  S.lehrerJagt=jagt;
}

/* ==========================================================================
   REDEN STATT KLAUEN
   Der Hausmeister war bisher ein Hindernis mit genau einer Loesung: ablenken
   und zugreifen. Wer ihn anspricht, hat jetzt einen zweiten Weg - und der
   haengt daran, wie die Nacht bisher lief (Mut, Ruf, wer dabei ist).
   ========================================================================== */
const HAUSMEISTER_GESPRAECH = {
  start:{ wer:'HAUSMEISTER', text:'Ich schliess jeden Abend ab. Ihr seht die Schule am Tag.', geh:'sage2' },
  sage2:{ wer:'HAUSMEISTER', text:'Ich seh sie, wenn ihr weg seid.', geh:'frage' },

  frage:{ wer:'HAUSMEISTER', text:'Was machst du hier? Schule ist seit zwei stunden aus.',
    wahl:[
      { txt:'Ich hab mein handy vergessen.',            geh:'handy' },
      { txt:'Ich bin beim nachsitzen eingepennt.',      geh:'ehrlich' },
      { txt:'Machen sie einfach die tuer auf.',         wenn:{mut:45}, geh:'frech' },
      { txt:'Max ferdi laesst gruessen.',               wenn:{crew:'MAX FERDI'}, geh:'ferdi', tu:{ruf:4} },
      { txt:'Kennen sie mich wirklich nicht?', probe:{ruf:65}, tu:{ruf:4, mag:['HAUSMEISTER',6]}, geh:'mitleid' },
    ], zeit:9, standard:1 },

  handy:{ wer:'HAUSMEISTER', text:'Handys liegen im lehrerzimmer. Zweiter stock, und beeil dich.',
    tu:{ruf:2}, geh:'ende' },

  ehrlich:{ wer:'HAUSMEISTER', text:'Eingepennt. Beim nachsitzen. Das muss man erstmal schaffen.',
    wahl:[
      { txt:'War ne lange woche.',        geh:'mitleid', tu:{ruf:3} },
      { txt:'Passiert den besten.',       geh:'genervt', tu:{mut:3} },
      { txt:'Ja, und ich werd nicht wieder pennen.', probe:{mut:35}, tu:{mut:4}, geh:'mitleid' },
    ], zeit:7, standard:0 },

  mitleid:{ wer:'HAUSMEISTER', text:'Kenn ich. Komm, ich lass dich raus - aber du hast mich nie gesehen.',
    tu:{flag:'hausmeisterHilft', ruf:6, mag:['HAUSMEISTER',10]}, geh:'schluessel' },

  genervt:{ wer:'HAUSMEISTER', text:'Bei den besten. Klar. Ich hab zu tun.',
    tu:{mag:['HAUSMEISTER',-5]}, geh:'ende' },

  frech:{ wer:'HAUSMEISTER', text:'Ich mach hier gar nichts auf. Verschwinde.',
    tu:{ruf:-4, mag:['HAUSMEISTER',-12]}, geh:'ende' },

  ferdi:{ wer:'HAUSMEISTER', text:'Der ferdi. Der ist heute schon durchs fenster raus. Ihr seid mir welche.',
    wahl:[
      { txt:'Dann lassen sie mich auch raus.', geh:'mitleid', tu:{ruf:-3} },
      { txt:'Ich sag ihm schoene gruesse.',    geh:'ende', tu:{ruf:2} },
      { txt:'Ich bin nicht Ferdi, Herr Hausmeister.', probe:{ruf:45}, tu:{ruf:4, mag:['HAUSMEISTER',6]}, geh:'mitleid' },
    ], zeit:7, standard:1 },

  schluessel:{ wer:'HAUSMEISTER', text:'Der zweitschluessel haengt am haken. Nimm ihn.',
    geh:'wolle' },

  wolle:{ wer:'HAUSMEISTER', text:'Rote Wolle dran. Damit ich ihn finde. Tu ihn zurueck.',
    geh:'ende' },

  ende:null,
};

function starteHausmeisterGespraech(hm){
  S.redenMit=hm;
  starteGespraech(HAUSMEISTER_GESPRAECH,'start',()=>{
    S.redenMit=null;
    /* Wer ihn ueberzeugt hat, bekommt den Schluessel ohne Klauerei. */
    if(flag('hausmeisterHilft')&&hm.hatSchluessel){
      hm.hatSchluessel=false; S.hatSchluessel=true;
      SFX.fund(); S.blitz=1; nimmDing('SCHLUESSEL'); saftRuf('fund',S.x-S.kamX,S.y-S.kamY-14,'SCHLUESSEL');
      meldung('ROTE WOLLE AM SCHLUESSEL.',2);
      zeigeHinweis('RAUS HIER - ERDGESCHOSS',3);
    }
  });
}


/* ==========================================================================
   MAX FERDIS SPIND - drei Ziffern
   Links/rechts waehlt die Stelle, hoch/runter die Ziffer, E probiert.
   Falsche Versuche machen Laerm - das ist der Preis fuers Raten.
   ========================================================================== */
const amPolaroid=()=>flag('ferdiSpindOffen')&&typeof MOMENT!=='undefined'&&!MOMENT.hat(1)
  &&S.etage===POLAROID.e&&Math.abs(S.x-(POLAROID.x+4))<12&&(!tiefeAn()||S.tiefe<=TUNE.tuerTiefe);
const amCodespind=()=>S.etage===CODESPIND.e&&Math.abs(S.x-(CODESPIND.x+3))<12
  &&(!tiefeAn()||S.tiefe<=TUNE.tuerTiefe);
function codeOeffnen(){
  if(flag('ferdiSpindOffen')){ meldung('SCHON LEER',1); SFX.nichts(); return; }
  S.codeOffen=true; S.codeStelle=0; S.vx=0; S.vt=0;
  if(!S.codeBekannt) zeigeHinweis('DEN CODE HAST DU NOCH NICHT - RATEN MACHT LAERM',3);
}
function codeTaste(code){
  if(['ArrowLeft','KeyA'].includes(code)) S.codeStelle=(S.codeStelle+2)%3;
  else if(['ArrowRight','KeyD'].includes(code)) S.codeStelle=(S.codeStelle+1)%3;
  else if(['ArrowUp','KeyW'].includes(code)) S.codeEingabe[S.codeStelle]=(S.codeEingabe[S.codeStelle]+1)%10;
  else if(['ArrowDown','KeyS'].includes(code)) S.codeEingabe[S.codeStelle]=(S.codeEingabe[S.codeStelle]+9)%10;
  else if(['Escape','KeyQ'].includes(code)) S.codeOffen=false;
  else return false;
  piep(700+S.codeStelle*80,.02,'square',.02); return true;
}
function codeProbieren(){
  if(S.codeEingabe.join('')===S.code.join('')){
    S.codeOffen=false; setzeFlag('ferdiSpindOffen');
    aendereWert('geld',TUNE.codeGeld); SFX.fund(); S.blitz=.6;
    saftRuf('erfolg',W/2,H/2-40,'SPIND OFFEN');
    meldung('FERDIS SPIND: '+TUNE.codeGeld+' EURO UND EIN ZETTEL: DU SCHULDEST MIR NIX MEHR',3.2);
  } else {
    SFX.nichts(); S.ruettel=3; saftRuf('trauma',3/12);
    laerm(S.x,S.etage,TUNE.laermWeite*TUNE.codeLaerm);
    meldung('FALSCH - DAS KLAPPERT',1.4);
  }
}
function zeichneCode(){
  if(!S.codeOffen) return;
  ctx.fillStyle='#000000d8'; ctx.fillRect(W/2-60,H/2-30,120,66);
  ctx.fillStyle=P.neon||'#ff3d8b'; ctx.fillRect(W/2-60,H/2-30,120,1);
  textC('FERDIS SPIND',H/2-24,P.dim);
  for(let i=0;i<3;i++){
    const x=W/2-22+i*18, an=i===S.codeStelle;
    ctx.fillStyle=an?'#2a2440':'#15121f'; ctx.fillRect(x-4,H/2-12,14,16);
    text(String(S.codeEingabe[i]),x+1,H/2-7,an?P.gold:P.weiss);
    if(an&&Math.floor(S.t*3)%2===0){ text('+',x+2,H/2-18,P.dim); text('-',x+2,H/2+6,P.dim); }
  }
  textC(IS_TOUCH?'STICK: ZIFFER - KNOPF: PROBIEREN':'PFEILE: ZIFFER - E: PROBIEREN - Q: WEG',H/2+16,P.dunkel);
  if(S.codeBekannt) textC('CODE: '+S.code.join(' '),H/2+26,P.gold);
}

/* ==========================================================================
   DER DIREKTOR AM AUSGANG
   Wer heute erwischt wurde, wird an der Tuer erwartet.
   ========================================================================== */
const DIREKTOR_AUSGANG = {
  start:{ wer:'DIREKTOR', text:'Da ist ja unser Nachsitzer. Mit einem Schluessel, der nicht ihm gehoert.',
    wahl:[
      { txt:'Sie haben mich eingeschlossen.',     wenn:{mut:40}, geh:'versehen', tu:{ruf:-4} },
      { txt:'Ich wollte nur nach Hause.',         geh:'hause' },
      { txt:'(Rennen.)',                          geh:'rennen' },
      { txt:'Ich hab keine Angst vor ihnen.', probe:{mut:50}, tu:{mut:4, ruf:3}, geh:'versehen' },
    ], zeit:8, standard:1 },
  versehen:{ wer:'DIREKTOR', text:'...Das war ein Versehen. Geh. Und kein Wort zu deinen Eltern.',
    tu:{mut:5, flag:'direktorVersehen'}, geh:'@raus' },
  hause:{ wer:'DIREKTOR', text:'Montag, sieben Uhr. Mein Buero. Und jetzt raus.',
    tu:{ruf:-2, flag:'direktorMontag'}, geh:'@raus' },
  rennen:{ wer:'DIREKTOR', text:'HEY! BLEIB STEHEN!', tu:{mut:3, ruf:-3, flag:'direktorGeflohen'}, geh:'@raus' },
};

function gefangen(L){
  if(S.unverwundbar>0) return;
  S.hp--; S.erwischtZahl++; S.modus='gefangen'; S.szeneT=0; S.ruettel=6; SFX.gefangt();
  saftRuf('schaden',1); saftRuf('trauma',6/12); saftRuf('treffer',S.x-S.kamX,S.y-S.kamY,0,1);
  saftRuf('popup','ERWISCHT',S.x-S.kamX,S.y-S.kamY-22,'#ff4d6d');
  musikRuf('stinger','alarm');
  /* Ein Fehler kostet nicht nur ein Herz, sondern auch Zeit. Damit
     bekommt die Uhr ueberhaupt erst Zaehne. */
  S.zeit+=TUNE.zeitstrafe;
  nachricht('erwischt');
  S.faenger = L&&L.chef ? 'DER DIREKTOR HAT DICH'
            : L&&L.hausmeister ? 'DER HAUSMEISTER HAT DICH'
            : 'EIN LEHRER HAT DICH';
  S.lehrer.forEach(x=>{ x.jagd=0; x.verdacht=0; x.gesehenPiep=false; });
}
function weiterNachFang(){
  if(S.hp<=0){ S.modus='ende'; S.gewonnen=false; musikRuf('stinger','fail'); return; }
  S.modus='spiel'; S.unverwundbar=TUNE.unverwundbarMs/1000;
  S.x = S.x < LEVEL_B/2 ? TREPPE_L+20 : TREPPE_R-20;
  S.vx=0; S.vy=0; S.y=BODEN[S.etage];
}

/* ---- Kamera ---- */
function kamera(dt,sanft){
  const zielX = Math.max(0, Math.min(LEVEL_B-W, S.x - W/2 + S.blick*TUNE.blickVoraus));
  const zielY = S.y - H*0.62;
  const f = Math.min(1, TUNE.kameraTraegheit*dt);
  S.kamX += (zielX-S.kamX)*f;
  S.kamY += (zielY-S.kamY)*f;
}

/* ---- Staub ---- */
let STAUB=[];
function staub(x,y,n){ if(!TUNE.staub) return;
  for(let i=0;i<n;i++) STAUB.push({x,y,vx:(Math.random()-.5)*34,vy:-Math.random()*18,
    leben:.28+Math.random()*.3,max:.58}); }
function staubUpdate(dt){ for(const p of STAUB){ p.leben-=dt; p.vy+=110*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; }
  STAUB=STAUB.filter(p=>p.leben>0); }

/* ==========================================================================
   CUTSCENE - der Direktor stellt sich in den Weg
   ========================================================================== */
const SZENEN=[
  { d:1.2,  txt:'' },
  { d:2.4,  txt:'DIREKTOR: WO WILLST DU HIN' },
  { d:2.2,  txt:'DIREKTOR: DIE SCHULE IST ZU' },
  { d:2.0,  txt:'DU: MEIN ABEND FAENGT GRAD ERST AN' },
  { d:1.0,  txt:'' },
  { d:1.6,  txt:'*DU PACKST IHN AM KRAGEN*' },
  { d:1.4,  txt:'DIREKTOR: ...' },
  { d:1.6,  txt:'DU: GUTE NACHT, HERR DIREKTOR' },
  { d:1.2,  txt:'' },
  /* Ab hier: draussen. Max Ferdi kommt aus dem Fenster. */
  { d:2.0,  txt:'*DU STEHST DRAUSSEN*' },
  { d:2.2,  txt:'???: EY! HIER DRUEBEN!' },
  { d:2.2,  txt:'MAX FERDI: ICH DACHTE SCHON ICH PENN HIER' },
  { d:2.2,  txt:'DU: DU WARST AUCH NOCH DRIN?' },
  { d:2.4,  txt:'MAX FERDI: FENSTER. ERDGESCHOSS. ZWEI SEKUNDEN.' },
  { d:2.2,  txt:'DU: ANGEBER' },
  { d:2.4,  txt:'MAX FERDI: KOMM, ICH GEB DAS TEMPO VOR' },
  { d:2.6,  txt:'MAX FERDI IST JETZT DABEI  -  +15% TEMPO' },
  { d:2.4,  txt:'DU: DU BIST DURCHS FENSTER GESPRUNGEN.' },
  { d:2.4,  txt:'MAX FERDI: REDEN WIR NIE WIEDER DRUEBER.' },
  { d:2.2,  txt:'MAX FERDI: BIS GLEICH!' },
  { d:2.6,  txt:'MORITZ: 21 UHR BEI MIR.|ICH HAB ALLES VORBEREITET.' },
  { d:2.4,  txt:'LEVEL 1 GESCHAFFT' },
];
const SZENE_DRAUSSEN=9;                 // ab hier spielt es vor der Schule
function starteCutscene(){
  S.modus='cutscene'; S.szene=0; S.szeneT=0; S.vx=0;
  S.dirX=S.x+58; S.dirY=BODEN[0]; S.packT=0;
  S.maxX=W+40; S.maxDa=false;
  SFX.tuer(); zeigeHinweis('',0);
}
/* Abschluss des Levels - egal ob durchgesehen oder uebersprungen. */
function levelGeschafft(){
  speichereCrew('MAX FERDI');
  if(typeof ERFOLG!=='undefined'&&S.alarme===0) ERFOLG.gib('l1_unsichtbar');
  const best=ladeBest();
  if(best===null||S.zeit<best){ S.neueBestzeit=true;
    try{ localStorage.setItem(BEST_KEY,String(S.zeit)); }catch(e){} }
  musikRuf('stinger','sieg');
  saftRuf('fund',W/2,60,'SCHULE GESCHAFFT');
  rangSchluss();
}
/* Rang: vier Kriterien, je linear zwischen schlecht und gut (TUNE.rang). Summe 100. */
function rangSchluss(){
  if(typeof WERTUNG==='undefined'||!WERTUNG.abschluss) return;
  const R=TUNE.rang, lin=(w,schlecht,gut)=>Math.max(0,Math.min(1,(w-schlecht)/(gut-schlecht)));
  const gefunden = S.zettel.filter(z=>z.gefunden).length + S.funde.filter(f=>f.gefunden).length
                 + (S.polaroidRunde?1:0);
  const zaehl = S.zettel.length + S.funde.length + (S.momentSchonDa?0:1);
  const anteil = zaehl>0 ? gefunden/zaehl : 0;
  const pZeit  = Math.round(40*lin(S.zeit, R.zeitSchlecht, R.zeitGut));
  const pAlarm = Math.round(30*lin(S.alarme, R.alarmSchlecht, 0));
  const pHerz  = Math.round(15*lin(S.hp, 0, TUNE.leben+schwer().leben));
  const pFunde = Math.round(15*lin(anteil, 0, R.fundeGut));
  const m=Math.floor(S.zeit/60), s=Math.floor(S.zeit%60);
  const zeilen=[
    {name:'ZEIT',   wert:m+':'+String(s).padStart(2,'0'), pkt:pZeit},
    {name:'ALARM',  wert:String(S.alarme),                pkt:pAlarm},
    {name:'HERZEN', wert:S.hp+'/'+(TUNE.leben+schwer().leben),             pkt:pHerz},
    {name:'FUNDE',  wert:gefunden+'/'+zaehl,              pkt:pFunde},
  ];
  try{ WERTUNG.abschluss(1, pZeit+pAlarm+pHerz+pFunde, zeilen); }catch(e){}
}

function cutscene(dt){
  /* E halten ueberspringt die ganze Szene. 35 Sekunden beim fuenften
     Anlauf sind eine Strafe, keine Belohnung. */
  if(aktionGehalten){
    S.skipT+=dt;
    if(S.skipT>0.7){ S.modus='ende'; S.gewonnen=true; levelGeschafft(); SFX.gewonnen(); return; }
  } else S.skipT=Math.max(0,S.skipT-dt*2);
  S.szeneT+=dt;
  const s=SZENEN[S.szene];
  if(S.szene<=1) S.dirX += (S.x+30 - S.dirX)*Math.min(1,3*dt);
  if(S.szene===5){ S.packT=Math.min(1,S.packT+dt*2.6);
    if(S.packT>=1&&!S.packSound){ S.packSound=true; SFX.packen(); S.ruettel=6; S.blitz=.8; saftRuf('trauma',6/12); } }
  if(S.szene===7){ S.dirX += 220*dt; S.dirY -= 40*dt; }
  /* Max Ferdi laeuft von rechts ins Bild */
  if(S.szene>=SZENE_DRAUSSEN+1){
    if(!S.maxDa){ S.maxDa=true; S.maxX=S.x+150; SFX.gesehen(); }
    const ziel=S.x+34;
    if(S.maxX>ziel) S.maxX=Math.max(ziel,S.maxX-130*dt);
  }
  /* Freischaltung */
  if(S.szene===SZENE_DRAUSSEN+7 && !S.crewGespeichert){
    S.crewGespeichert=true; speichereCrew('MAX FERDI'); S.blitz=.9; SFX.fund();
  }
  if(S.szeneT>=s.d){
    S.szene++; S.szeneT=0;
    if(S.szene===SZENE_DRAUSSEN) S.blende=1;          // Schnitt nach draussen
    if(S.szene>=SZENEN.length){
      S.modus='ende'; S.gewonnen=true; SFX.gewonnen(); levelGeschafft();
    }
  }
}
/* Die Szene vor der Schule - eigener Hintergrund, kein Korridor mehr */
const DIALOG_OBEN = H-40;                 // ab hier liegt der Textkasten
function zeichneDraussen(){
  /* Boden bewusst deutlich ueber dem Textkasten, sonst stehen die Figuren
     mit den Fuessen im Dialog. Genau das war vorher der Fall. */
  const bodenY = DIALOG_OBEN - 26;
  ctx.fillStyle='#0d1024'; ctx.fillRect(0,0,W,H);
  ctx.drawImage(verlauf('abendhimmel',W,bodenY,g=>{
    const gr=g.createLinearGradient(0,0,0,bodenY);
    gr.addColorStop(0,'#150f36'); gr.addColorStop(.55,'#4a2a48'); gr.addColorStop(1,'#9a5230');
    g.fillStyle=gr; g.fillRect(0,0,W,bodenY); }),0,0);
  for(let i=0;i<34;i++){ const x=(i*97)%W, y=(i*41)%46;
    ctx.fillStyle=i%5===0?'#ffffff66':'#ffffff26'; ctx.fillRect(x,y,1,1); }

  /* Schulgebaeude links, endet ueber dem Boden */
  const gebH=bodenY-24;
  ctx.fillStyle='#141828'; ctx.fillRect(0,24,116,gebH);
  ctx.fillStyle='#232a44'; ctx.fillRect(0,24,116,2);
  for(let y=34;y<bodenY-12;y+=15) for(let x=8;x<104;x+=20){
    ctx.fillStyle=((x+y)%3===0)?'#3f4a72':'#0e1120'; ctx.fillRect(x,y,13,8); }
  /* offenes Fenster, aus dem Max gestiegen ist */
  ctx.fillStyle='#4a5580'; ctx.fillRect(24,bodenY-26,20,15);
  ctx.fillStyle='#090b12'; ctx.fillRect(26,bodenY-24,16,11);
  ctx.fillStyle='#6a76a0'; ctx.fillRect(24,bodenY-27,20,1);
  sprite(SPR.tuer,92,bodenY-12);

  /* Boden und Zaun */
  ctx.fillStyle='#101320'; ctx.fillRect(0,bodenY,W,H-bodenY);
  ctx.fillStyle='#2e3550'; ctx.fillRect(0,bodenY,W,1);
  ctx.fillStyle='#1d2233';
  for(let x=126;x<W;x+=9) ctx.fillRect(x,bodenY-18,2,18);
  ctx.fillRect(126,bodenY-18,W-126,2);

  /* Strassenlaterne rechts */
  sprite(SPR.lampe,W-42,26);
  ctx.drawImage(verlauf('laternendraussen',80,80,g=>{
    const gr=g.createRadialGradient(40,5,2,40,5,64);
    gr.addColorStop(0,'rgba(255,220,150,.20)'); gr.addColorStop(1,'rgba(255,220,150,0)');
    g.fillStyle=gr; g.fillRect(0,0,80,80); }),W-82,26);

  /* Du - links von der Mitte, damit Max rechts Platz hat */
  const spielerX=Math.round(W*0.30);
  outline(SPR.steh,spielerX,bodenY-13,1,.6);
  sprite(SPR.steh,spielerX,bodenY-13);

  /* Max Ferdi */
  if(S.maxDa){
    const mx=Math.round(spielerX+(S.maxX-S.x));
    const laeuft=Math.abs(mx-(spielerX+34))>2;
    const rows=laeuft?SPR.geh[Math.floor(S.t*10)%4]:SPR.steh;
    outline(rows,mx,bodenY-13,1,.6);
    sprite(rows,mx,bodenY-13);
    ctx.fillStyle=P.neon2; ctx.fillRect(mx+2,bodenY-9,3,4);
    if(!laeuft&&Math.floor(S.t*2)%2===0)
      text('MAX FERDI',mx+4-textW('MAX FERDI')/2,bodenY-22,P.neon2);
  }
  /* Vignette, damit die Szene nicht flach wirkt */
  ctx.drawImage(verlauf('aussenvig',W,H,g=>{
    const gr=g.createRadialGradient(W/2,bodenY-20,50,W/2,bodenY-20,W*.62);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.6)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
}

