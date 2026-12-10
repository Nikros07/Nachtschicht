/* ============================================================================
   NACHTSCHICHT - LEVEL 8: HEIMWEG - level8/daten.js
   Daten: Farbschluessel, Sprites, Klang-Tabelle, Strecke (Zonen, Schatten, Hindernisse), Abbieger, Plauschzeilen, Intro, Himmelsfarben, Finale-Orte, Ende-Namen, Nachhall-Vorrat, Arenen, Kulissen-Regler.
   Teil von level8.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Nur Tabellen und Konstanten - Zugriffe auf andere Dateien: TUNE (tune.js) und die Engine.
   ========================================================================== */

const KEY={ k:'#08060f', s:'#e8b088', h:'#2a1c14', t:'#3ad1a0', p:'#2b2b48', w:'#f2f0ff',
  g:'#ffd447', n:'#ff3d8b', c:'#42d9ff', r:'#ff4d4d', d:'#4a4363', b:'#6b4a2a',
  o:'#a8681f', e:'#20182e', l:'#ffe08a', v:'#c8324a', m:'#7a2d3d', a:'#1a1626',
  j:'#3d2f22', u:'#8c94ad', q:'#2e3350', z:'#5a4632',
  /* neu in diesem Level: Muellwagen, Jogger, Baumkrone */
  x:'#5a5a66', y:'#8bd6ff', f:'#1f5c3a' };


/* ==========================================================================
   SPRITES
   ========================================================================== */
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

  /* Muelltonne */
  tonne:['.xxx.','xxxxx','x...x','x...x','x...x','xxxxx'],
  /* Jogger - fremde Person, neonfarbene Jacke, immer in Bewegung */
  jogger: geh(['.yyyyy.','k.yyy.k','..yyy..','..ppp..','..p.p..','.p...p.','.p...p.','kk...kk']),
  /* Muellwagen - der grosse Brocken kurz vor der Zielgeraden */
  laster:[
    '.xxxxxxxxxxxx.',
    'xxxxxxxxxxxxxx',
    'x..ll.....oo.x',
    'xxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxx',
    'x............x',
    '.kk........kk.',
  ],
  /* Baum, wirft Schatten */
  baum:['..fff..','.fffff.','fffffff','.fffff.','...b...','...b...'],
  /* Die eigene Haustuer - das Ziel */
  haustuer:[
    'zzzzzzzz','zjjjjjjz','zjjllljz','zjjjjjjz','zjjjjjjz',
    'zjjjjgjz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zzzzzzzz',
  ],
  /* Laterne */
  laterne:['..d..','..d..','..d..','..d..','ddddd'],
};

const SFX={
  schritt:()=>piep(95+Math.random()*20,.03,'triangle',.016),
  sprung: ()=>piep(430,.06,'square',.032),
  landen: ()=>piep(160,.05,'triangle',.028),
  aua:    ()=>{ rauschen(.16,.07); glissando(260,80,.18,'sawtooth',.05); },
  warn:   ()=>piep(880,.07,'square',.05),
  sieg:   ()=>{ [660,880,1100,1320,1568].forEach((f,i)=>setTimeout(()=>piep(f,.16),i*110)); },
  erwischt:()=>{ rauschen(.4,.1); glissando(300,60,.5,'sawtooth',.07); },
};

const BODEN=142;

const LEVEL_B=TUNE.levelBreite;
const ZIEL_X=LEVEL_B-TUNE.zielPuffer;
const ZONEN=[
  { von:0,    bis:900,  name:'HAUPTSTRASSE' },
  { von:900,  bis:1900, name:'AN DEN BAEUMEN' },
  { von:1900, bis:2700, name:'UNTERFUEHRUNG' },
  { von:2700, bis:3700, name:'WOHNBLOCKS' },
  { von:3700, bis:4600, name:'LETZTE KREUZUNG' },
  { von:4600, bis:LEVEL_B, name:'DEINE STRASSE' },
];

/* Schattenspender - hier waechst die Sonne langsamer (Unterfuehrung am meisten) */
const SCHATTEN=[
  { von:300,  bis:750,  art:'baum',   label:'BAEUME' },
  { von:1550, bis:2050, art:'tunnel', label:'UNTERFUEHRUNG' },
  { von:2500, bis:2900, art:'haus',   label:'HAUSSCHATTEN' },
  { von:3400, bis:3800, art:'baum',   label:'BAEUME' },
  { von:4300, bis:4700, art:'haus',   label:'HAUSSCHATTEN' },
];
function schattenBei(x){
  for(const z of SCHATTEN) if(x>=z.von&&x<z.bis) return z;
  return null;
}
function lichtFaktorBei(x){
  const z=schattenBei(x);
  if(!z) return 1;
  return z.art==='tunnel'?TUNE.tunnelFaktor:TUNE.schattenFaktor;
}

/* Hindernisse - einmalig, statisch entlang der Strecke. Jogger wackeln etwas
   um ihre Position, damit der Sprung nicht immer exakt gleich getimt ist. */
const HINDERNISSE=[
  { x:550,  art:'tonne' },
  { x:1000, art:'jogger' },
  { x:1400, art:'tonne' },
  { x:1800, art:'jogger' },
  { x:2300, art:'tonne' },
  { x:2750, art:'jogger' },
  { x:3150, art:'tonne' },
  { x:3600, art:'laster' },
  { x:4050, art:'tonne' },
  { x:4500, art:'jogger' },
  { x:4900, art:'tonne' },
];
const HIND_BREITE={ tonne:5, jogger:7, laster:14 };

/* Laternen - rein optisch, gehen aus, wenn es hell genug ist */
const LATERNEN=[200,1150,2200,3250,4350,4950];

/* Wer abbiegt: nur Crew-Figuren, je ein Slot in der festen Reihenfolge. MAX FERDI
   und MORITZ biegen nie ab. Slots ohne Crew-Figur entfallen. */
const ABBIEGER=['DENNIS','SEMIH','JONAS','LEA','TOBI'];

/* Plauschzeilen (Untertitelleiste, nacht/erzaehl.js). Je Zeile wer + text
   hoechstens 44 Zeichen. Nie Pflichtinformation. */
const PLAUSCH_ZEILEN=[
  { id:'rocky',  wer:'ROCKY', text:'WUFF.', nach:30, prio:1 },
  { id:'kappe',  wer:'KAPPE', text:'DU SCHON WIEDER.', nach:16, wenn:{flag:'busGezahlt'} },
  { id:'maxbus', wer:'MAX FERDI', text:'DAS WAR EIN GUTER BUS.', nach:22, wenn:{crew:'MAX FERDI', flag:'busDurchDieCrew'} },
  { id:'tobi',   wer:'TOBI', text:'05:19. KORREKTUR: 05:17.', nach:38, wenn:{crew:'TOBI'} },
];

const INTRO=[
  { d:2.4, txt:'IRGENDWO ZWISCHEN CLUB UND ZUHAUSE.' },
  { d:2.4, txt:'DIE ANDEREN BIEGEN NACH UND NACH AB.' },
  { d:2.2, txt:'NUR DU BIST NOCH UNTERWEGS.' },
  { d:2.6, txt:'UND DER HIMMEL WIRD SCHON HELLER.' },
  { d:2.8, txt:'WENN DEINE ELTERN DICH SO SEHEN - AUS.' },
  { d:2.4, txt:'ALSO LOS. NACH HAUSE. VOR DER SONNE.' },
];

const FIN_ORT={
  heim:  { name:'DEINE STRASSE', uhr:'05:20' },
  weiter:{ name:'DIE BAECKEREI AN DER ECKE', uhr:'05:20' },
  sonne: { name:'DIE BRUECKE', uhr:'05:20' },
};

/* Farbverlauf des Himmels - von Nacht bis Blendend-Hell, ueber das Licht */
const SONNENFARBEN=[
  { t:0.00, oben:[11,15,42],  unten:[27,16,48]  },
  { t:0.30, oben:[26,20,58],  unten:[58,26,70]  },
  { t:0.55, oben:[58,34,86],  unten:[214,90,140]},
  { t:0.78, oben:[120,70,110],unten:[255,140,80]},
  { t:1.00, oben:[220,190,180],unten:[255,240,196]},
];

const ENDE_WEG={ heim:'HEIM', weiter:'WEITERZIEHEN', sonne:'SONNENAUFGANG' };
const ENDE_KAMPF={ gewonnen:'MIT SCHRAMMEN', verloren:'MIT BLAUEM AUGE', frieden:'OHNE EINEN SCHLAG' };

/* ==========================================================================
   WAS AUS DER NACHT NACHHALLT
   Entscheidungen, die bisher nur gespeichert wurden. Das Ende las eine
   Handvoll Flags, der Rest verpuffte - 17 von 59 waren tot.

   Alle auszuspielen waere ein Abspann von einer halben Minute. Also: ein
   Vorrat mit Gewicht, und baueEnde() nimmt die staerksten drei. Was oben
   steht, kostet am meisten oder tut am meisten weh.
   ========================================================================== */
const NACHHALL_ANZAHL=3;
const NACHHALL=[
  /* Level 1 - wie die Schule ausgegangen ist */
  { g:9, wenn:()=>flag('klassenfahrtGeld'),
    txt:'DIE ZWANZIG AUS DER KLASSENKASSE FEHLEN AM MONTAG. NICHT DIR.' },
  { g:8, wenn:()=>flag('direktorMontag'),
    txt:'ZEUGNISVERGABE: ER SIEHT DICH ZUERST AN.' },
  { g:7, wenn:()=>flag('direktorGeflohen'),
    txt:'DU BIST AN IHM VORBEIGERANNT. ER WEISS, WER DU BIST.' },
  { g:5, wenn:()=>flag('direktorVersehen'),
    txt:'(EIN VERSEHEN), HAT ER GESAGT. IHR WISST BEIDE, DASS ES KEINS WAR.' },
  /* Level 3 - der Bus */
  { g:6, wenn:()=>flag('busKloppeVerloren'),
    txt:'IM BUS HAST DU SCHON EINMAL VERLOREN HEUTE. DAS WAR DIE PROBE.' },
  { g:4, wenn:()=>flag('busKloppeGewonnen'),
    txt:'ZWEI SCHLAEGEREIEN IN EINER NACHT. DU ZAEHLST NICHT MEHR MIT.' },
  { g:3, wenn:()=>flag('spaetDran'),
    txt:'DIE NOTBREMSE KOSTET ANGEBLICH FUENFZIG EURO. MAL SEHEN.' },
  { g:2, wenn:()=>flag('busGezahlt'),
    txt:'DU WARST DER EINZIGE IM BUS MIT EINEM FAHRSCHEIN.' },
  { g:2, wenn:()=>flag('busAngeblafft'),
    txt:'DU HAST EINEN KONTROLLEUR ANGEBLAFFT. ER MACHT AUCH NUR SEINEN JOB.' },
  { g:1, wenn:()=>flag('automatKaputt'),
    txt:'DER AUTOMAT AN DER HALTESTELLE GEHT IMMER NOCH NICHT.' },
  /* Level 5 - der Club */
  { g:6, wenn:()=>flag('lenaVersorgt'),
    txt:'JULE HAT IHREN GEBURTSTAG UEBERLEBT.|AUCH WEGEN DIR.' },
  { g:5, wenn:()=>flag('clubKloppeVerloren'),
    txt:'IM CLUB HAST DU EINE KASSIERT, UND KEINER HAT GEHOLFEN.' },
  /* Level 6 - der Traum */
  { g:8, wenn:()=>flag('traumEinsicht'),
    txt:'DU WEISST JETZT, WARUM DU DIE GANZE NACHT GERANNT BIST.' },
  { g:7, wenn:()=>flag('traumMoritz'),
    txt:'IM TRAUM HAST DU MORITZ GESAGT, WAS DU SONST NIE SAGST.' },
  /* Die Karte dazwischen */
  { g:3, wenn:()=>flag('mitgesungen'),
    txt:'IRGENDWO IN DER STADT SINGT EINER WEITER.' },
  /* Der beste Freund - die Zuneigung lief seit Level 2 mit und wurde nie
     gelesen. Jetzt steht am Ende, wo ihr zwei gelandet seid. */
  { g:9, wenn:()=>beziehung('MORITZ')>=18,
    txt:'MORITZ SCHREIBT: WAR GUT MIT DIR HEUTE. SCHLAF GUT, ALTER.' },
  { g:8, wenn:()=>beziehung('MORITZ')<=-10,
    txt:'NOCH KEIN WORT VON MORITZ. ER MELDET SICH.' },
  /* Dennis: Schlange vor dem Club (Level 4) und sein Abschied, falls er
     mitgelaufen ist - auch das lief bisher nie wieder ein. */
  { g:4, wenn:()=>beziehung('DENNIS')>=8,
    txt:'DENNIS SCHREIBT: BIST DU GUT ANGEKOMMEN.' },
  /* Marvin: Nachrufen im Club, Wasser im Spaeti, die Frage am Ende - auch
     das lief bisher nie wieder ein. */
  { g:4, wenn:()=>beziehung('MARVIN')>=14,
    txt:'MARVIN SCHREIBT: DANKE FUERS WASSER UND FUERS RUFEN.' },
  /* Semih: am Ausgang im Club und im Spaeti - auch das lief bisher nie
     wieder ein. */
  { g:4, wenn:()=>beziehung('SEMIH')>=10,
    txt:'SEMIH SCHREIBT: WAR GUT, DASS DU GEFRAGT HAST.' },
  /* Lea: der Traum, der Spaeti, das Handy und der Abschied - auch das
     lief bisher nie wieder ein. */
  { g:4, wenn:()=>beziehung('LEA')>=14,
    txt:'LEA SCHREIBT: SEITE NEUN. ICH HAB GEWARTET.' },
  /* Jonas: die Angst im Bus und sein Abschied, falls er mitgelaufen ist -
     auch das lief bisher nie wieder ein. */
  { g:4, wenn:()=>beziehung('JONAS')>=10,
    txt:'JONAS SCHREIBT: WAR GUT, DASS ICH NICHT ALLEIN WAR.' },
  /* Tobi: die Bruecke im Spaeti, sein Beitritt und sein Abschied - auch
     das lief bisher nie wieder ein. */
  { g:4, wenn:()=>beziehung('TOBI')>=20,
    txt:'TOBI SCHREIBT: DANKE, DASS DU GEFRAGT HAST.' },
];


const ARENEN = [
  { name:'DIE STRASSE' },
  { name:'DER HINTERHOF' },
  { name:'DIE BAUSTELLE' },
];

/* ---- Zeichnen ---- */
/* ---- Kulisse des Endkampfs ----
   Jede Arena ist ein eigener Ort und wird EINMAL in eine Leinwand gemalt
   (verlauf()-Cache, Schluessel enthaelt die Bildbreite). Alles ist aus
   Zahlen berechnet, nie zufaellig - das Bild steht von Bild zu Bild gleich.
   Bewusst gedaempft: Kaempfer, Balken und Ansagen bleiben die hellsten Dinge.
   Die Daemmerung steigt mit der Runde: Nacht, Hof im Zwielicht, Sonnenaufgang. */
const KULISSE8 = {
  horizont: 118,                       // = KAMPF8.tiefeHinten, ab hier ist Boden
  fensterAlpha: 0.5,                   // Fenster-Gold der Haeuser (gedaempft)
  kegelAlpha: 0.2,                     // Laternen-/Lampenlicht
  dampfAlpha: 0.11, dampfSek: 5,       // Gullydampf: ein Puff, langsam, ohne Blinken
};
