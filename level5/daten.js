/* ============================================================================
   NACHTSCHICHT - LEVEL 5: CLUB - level5/daten.js
   Daten: 3x5-Bitmap-Font, Bild-Cache, Farbschluessel und Sprites, Klang-Tabelle (Audio), Club-Aufbau (Orte, Tiefenband) und die Gespraeche (Mia, Sophie, Kira, Marvin).
   Teil von level5.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Nur Tabellen, Konstanten und Hilfsfunktionen - beim Laden greifen nur TUNE (tune.js) und die Engine zu.
   ========================================================================== */

/* ==========================================================================
   3x5 BITMAP-FONT
   ========================================================================== */


/* ==========================================================================
   BILD-CACHE
   ========================================================================== */


const KEY={ k:'#08060f', s:'#e8b088', h:'#2a1c14', t:'#3ad1a0', p:'#2b2b48',
  n:'#ff3d8b', c:'#42d9ff', g:'#ffd447', w:'#f2f0ff', m:'#c8324a',
  b:'#8a6a3a', d:'#4a3a2a', j:'#3d2f22', u:'#8c94ad', q:'#2e3350', z:'#5a4632' };


/* ==========================================================================
   SPRITES
   ========================================================================== */
const KOPF=['..hhh..','.hsssh.','.sssss.','..sss..'];
const geh=b=>[...KOPF,'..ttt..',...b];
const SPR={
  /* Der Spieler - selbe Figur wie in den anderen Leveln */
  steh: geh(['.tttttt','k.ttt.k','..ttt..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk']),
  geh:[
    geh(['.tttttt','k.ttt.k','..ttt..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk']),
    geh(['tttttt.','k.ttt.k','..ttt..','..ppp..','..ppp..','..pp.p.','..pp..p','.kk..kk']),
    geh(['.tttttt','k.ttt.k','..ttt..','..ppp..','..p.p..','.p...p.','.p...p.','kk...kk']),
    geh(['tttttt.','k.ttt.k','..ttt..','..ppp..','..ppp..','.p.pp..','p..pp..','.kk.kk.']),
  ],

  /* Die drei Leute, die man ansprechen kann */
  /* Volle Groesse. Vorher waren sie acht Pixel hoch und standen wie
     Kinder neben Marvin und dem Spieler. Kleid, Beine, Schuhe. */
  girlA:['..hhh..','.hhhhh.','.hsssh.','.hsssh.','..sss..','..nnn..','.nnnnn.','s.nnn.s','..nnn..','.nnnnn.','..s.s..','..s.s..','.kk.kk.'],
  girlB:['..hhh..','.hsssh.','.sssss.','..sss..','..ccc..','.ccccc.','s.ccc.s','..ccc..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk.kk.'],
  girlC:['..hhh..','.hhhhh.','hhsssh.','hhsssh.','h.sss..','..mmm..','.mmmmm.','s.mmm.s','..mmm..','..mmm..','..s.s..','..s.s..','.kk.kk.'],

  lena:['..hhh..','.hsssh.','.sssss.','..sss..','..ggg..','.ggggg.','s.ggg.s','..ggg..','.ggggg.','..s.s..','..s.s..','.kk.kk.'],
  /* Marvin: dunkle Jacke, Goldkette. Am Ende der Nacht steht er wieder da. */
  marvin:[...KOPF,'..qgq..','.qqqqq.','k.qqq.k','..qqq..','..ppp..','..p.p..','.pp.pp.','.kk..kk'],
  handlanger:[...KOPF,'..qqq..','.qqqqq.','k.qqq.k','..ppp..','..p.p..','.pp.pp.','.kk..kk'],
  waschbecken:['uuuuuu','.uuuu.','..uu..','..uu..','..uu..'],

  /* Tanzende Menge - nur Deko, aber im Dunkeln ein Hindernis */
  /* Die Menge in voller Groesse, dunkel gefaerbt: sie ist Hintergrund,
     aber im Stroboskop steht sie einem im Weg. Vorher fuenf Pixel hoch. */
  tanzer:[...KOPF,'..qqq..','.qqqqq.','q.qqq.q','..qqq..','..q.q..','..q.q..','.qq.qq.'],

  /* Bar */
  theke:['bbbbbbbbbbbb','b..........b','b..........b','dddddddddddd'],

  /* DJ-Pult */
  dj:['jjjjjjjj','j.u..u.j','j.uuuu.j','j......j','jjjjjjjj','dddddddd'],

  /* Tuer zur Afterhour */
  tuer:['zzzzzzzz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjgjz','zjjjjjjz','zjjjjjjz',
        'zjjjjjjz','zjjjjjjz','zjjjjjjz','zzzzzzzz'],
  /* Discokugel - Schachbrettmuster, harte Kanten statt nur Verlauf */
  kugel:['.wcwcw.','wcwcwcw','cwcwcwc','wcwcwcw','cwcwcwc','.wcwcw.'],
};

/* ==========================================================================
   AUDIO
   ========================================================================== */


const SFX={
  schritt: ()=>piep(90+Math.random()*20,.03,'triangle',.014),
  schluck: ()=>{ glissando(300,160,.22,'sine',.05); rauschen(.1,.03); },
  nichts:  ()=>piep(220,.09,'sine',.03),
  erledigt:()=>{ piep(660,.08); setTimeout(()=>piep(990,.12),85); },
  aua:     ()=>{ rauschen(.28,.09); glissando(300,90,.3,'sawtooth',.06); },
  sieg:    ()=>{ [660,880,1100,1320].forEach((f,i)=>setTimeout(()=>piep(f,.14),i*110)); },
  hit:     ()=>piep(760+Math.random()*120,.05,'square',.035),
  miss:    ()=>piep(150,.08,'sawtooth',.04),
  stolper: ()=>{ rauschen(.08,.09); glissando(220,80,.12,'square',.05); },
};
/* Musik: der Song "club" aus nacht/songs.js, gespielt von nacht/musik.js (MUSIK).
   Spannung = Pegel, Abschnitt "dj" beim DJ-Ereignis, "drop" solange man auf der
   Tanzflaeche steht. Gedaempft bei Pause, offenem Handy und Kapitelkarte. */
function musik(){
  if(typeof MUSIK==='undefined'||typeof S==='undefined') return;
  try{
    const an=S.modus==='pause'||!!(window.HANDY&&window.HANDY.offen)||!!(typeof kapitelAktiv==='function'&&kapitelAktiv());
    if(an!==musikMerk.an){ musikMerk.an=an; MUSIK.daempfen(an); }
    MUSIK.spiele('club');
    MUSIK.spannung(S.pegel/100);
    const ab=S.ef.dj.rest>0?'dj':(S.modus!=='titel'&&S.modus!=='intro'&&ortBei(S.x).strobe?'drop':null);
    if(ab!==musikMerk.abschnitt){ musikMerk.abschnitt=ab; MUSIK.abschnitt(ab); }
  }catch(e){}
}
const musikMerk={ an:null, abschnitt:'#' };
function musikDo(f){ if(typeof MUSIK!=='undefined'){ try{ f(MUSIK); }catch(e){} } }
function saftDo(f){ if(typeof SAFT!=='undefined'){ try{ f(SAFT); }catch(e){} } }
/* Wackeln laeuft jetzt ueber SAFT (Trauma), nicht mehr ueber S.ruettel. */
function wackel(n){ saftDo(s=>s.trauma(Math.min(1,n/12))); }
function bildPos(){ return { x:Math.round(S.x-S.kamX), y:Math.round(bodenY(S.tiefe)-SPR.steh.length) }; }

/* ==========================================================================
   AUFBAU
   ========================================================================== */


const BODEN=142;


/* ==========================================================================
   DER CLUB
   ========================================================================== */
const LEVEL_B=1400;
/* Fuenf Bereiche. Das Stroboskop laeuft nur auf der Tanzflaeche - wer reden
   will, geht an die Bar oder raus zu den Rauchern. */
const ORTE=[
  { von:0,    bis:170,  name:'EINGANG',       oben:'#07050c', wand:'#1c1026', boden:'#150e1c', kante:'#ff3d8b', strobe:false },
  { von:170,  bis:620,  name:'TANZFLAECHE',   oben:'#060410', wand:'#1c1034', boden:'#12091c', kante:'#42d9ff', strobe:true, fliesen:true },
  { von:620,  bis:860,  name:'BAR',           oben:'#060a10', wand:'#10202a', boden:'#0e1218', kante:'#ffd447', strobe:false },
  { von:860,  bis:1060, name:'RAUCHERECKE',   oben:'#060808', wand:'#16201e', boden:'#0e1210', kante:'#ffd447', strobe:false },
  { von:1060, bis:1200, name:'KLOS',          oben:'#080c10', wand:'#1a2a34', boden:'#10161a', kante:'#c8f0f0', strobe:false },
  { von:1200, bis:1400, name:'HINTERAUSGANG', oben:'#050810', wand:'#121a2c', boden:'#0c101c', kante:'#48e08a', strobe:false },
];
const ortBei=x=>ORTE.find(o=>x>=o.von&&x<o.bis)||ORTE[0];

/* Die drei Leute. Jede steht in einem anderen Bereich - man muss durch den
   ganzen Club. stand: offen | ja | nummer | nett | nein | weg (Marvin) */
const ZIELE=[
  { id:'mia',    x:330, t:0.42, name:'MIA',    spr:'girlA' },
  { id:'sophie', x:720, t:0.24, name:'SOPHIE', spr:'girlB' },
  { id:'kira',   x:960, t:0.58, name:'KIRA',   spr:'girlC' },
];
const JULE={ x:346, t:0.50 };
/* Das Tanzen ist kein Ding im Raum, sondern die Aktion "auf der Tanzflaeche" -
   naechstesZiel() gibt es zurueck, wenn sonst nichts in Reichweite ist. */
const TANZPUNKT={ x:0, t:0 };
/* Tanzende Menge - Deko, aber im Dunkeln ein Hindernis. Jetzt ueber die
   ganze Tiefe verteilt: man muss um sie herum. */
const TANZER=[190,215,250,280,300,370,395,420,455,490,520,560,590]
  .map((x,i)=>({x, t:[0.3,0.7,0.5,0.85,0.2,0.6,0.35,0.8,0.5,0.25,0.65,0.45,0.75][i], seed:i*1.37}));
const BARTHEKE={ x:690, t:0.06 };
const WASCHBECKEN={ x:1120, t:0.10 };
const AUSGANG={ x:1350, t:0.30 };
const GARDEROBE={ x:70, t:0.5 };
/* Raucherecke (x 860-1060) - zwei Stehende, kein Baum, nur ein Satz per E. */
const RAUCHER1={ x:900, t:0.5, satz:'HAST DU AUCH NUR EINE SEKUNDE RUHE HIER' };
const RAUCHER2={ x:1010, t:0.5, satz:'DRINNEN IST ES HEUTE VOLLER ALS SONST' };
/* Hinterausgang (x 1200-1400) - Kisten als Deko, ein Lieferant erklaert ihn. */
const KISTEN=[{x:1215,t:0.08},{x:1245,t:0.08},{x:1290,t:0.1},{x:1325,t:0.08},{x:1360,t:0.08}];
const LIEFERANT={ x:1250, t:0.5,
  satz:'HINTERAUSGANG. HIER KOMMT NUR AN, WER LIEFERT ODER RAUCHEN GEHT.' };

/* ==========================================================================
   DIE GESPRAECHE IM CLUB
   Drei Leute, drei Persoenlichkeiten - und jede reagiert anders darauf, WIE
   man auftritt. Es gibt keine Antwort, die bei allen funktioniert:

     MIA     direkt, testet dich. Mag Ehrlichkeit, hasst Sprueche. Ist wegen
             Jules Geburtstag hier - wer Jule ignoriert, hat schon verloren.
     SOPHIE  laut, lustig, will feiern. Mag Humor und Mut. Kennt man ein
             gutes Erlebnis von heute Nacht, ist das Gold wert.
     KIRA    ruhig, beobachtet, wartet auf ihr Taxi. Mag Zuhoeren. Wer
             betrunken und laut ankommt, ist sofort raus.

   Was freischaltet: Mut, Ruf, Geld, Pegel, wer in der Crew ist, und was
   in den Leveln davor passiert ist. Die Zuneigung laeuft ueber
   beziehung('MIA') usw. - das "mag" in den Bedingungen.

   Knoten, die mit @ anfangen, gibt es nicht - dort endet das Gespraech,
   und gespraechEnde() entscheidet, was passiert:
     @ja      ihr geht zusammen raus (die Ecke)
     @nummer  sie gibt dir ihre Nummer
     @nett    freundlich auseinander, Ruf steigt
     @nein    Abfuhr - spricht sich im Club rum
     @tanz    Tanz-Minispiel, danach geht es bei tanzGut / tanzSchlecht weiter

   Schrift: nur A-Z 0-9 . : - ! ? / + , < > * %  - keine Umlaute.
   (Am Handy steht der Text im Bedienfeld, dort gingen Umlaute - am Rechner
   laeuft er durch den Pixel-Font.)
   ========================================================================== */

const MIA_BAUM = {
  /* Wird nur angesprungen, wenn vorher schon jemand anders im Club einen
     Korb gegeben hat - siehe redeMit(). Eine Zeile, dann normal weiter. */
  startAbfuhr:{ wer:'MIA', text:'Ich hab gehoert, du bist heute schon abgeblitzt.', geh:'start' },
  start:{ wer:'MIA', text:'Ja? Kann ich dir helfen?',
    wahl:[
      { txt:'Hi. Ich wollte einfach hallo sagen.',          geh:'ehrlich',  tu:{mag:['MIA',8]} },
      { txt:'Kommst du oefter hierher?',                    geh:'spruch',   tu:{mag:['MIA',-8]} },
      { txt:'Deine Freundin schaut, als waer ihr langweilig.', wenn:{mut:45}, geh:'lena', tu:{mag:['MIA',4]} },
      { txt:'Du bist echt die schoenste hier.',              wenn:{pegel:55}, geh:'besoffen' },
      { txt:'Kennst du mich nicht?', probe:{ruf:65}, tu:{ruf:4, mag:['MIA',6]}, geh:'ehrlich' },
    ], zeit:9, standard:0 },

  spruch:{ wer:'MIA', text:'Ernsthaft? Das ist dein erster Satz?',
    wahl:[
      { txt:'Ja. War schlecht. Neuer Versuch?',  wenn:{mut:30}, geh:'ehrlich', tu:{mag:['MIA',10]} },
      { txt:'Ich hab noch bessere.',             geh:'@nein', tu:{ruf:-4} },
    ], zeit:7, standard:0 },

  besoffen:{ wer:'MIA', text:'Und du riechst nach Wodka. Jule, komm.', geh:'@nein' },

  lena:{ wer:'JULE', text:'Hey! Ich hab Geburtstag und keiner tanzt mit mir.',
    wahl:[
      { txt:'Alles Gute! Dann tanzen wir doch alle.', geh:'lenaGut', tu:{mag:['MIA',6]} },
      /* Stand zweimal wortgleich untereinander, einmal fuer JONAS und
         einmal fuer MAX FERDI. MAX FERDI ist seit Level 1 immer dabei, die
         Zeile also immer sichtbar - wer Jonas dabeihatte, las denselben
         Satz doppelt. Einer reicht. */
      { txt:'Einer von uns tanzt mit dir.', geh:'kumpel' },
    ], zeit:8, standard:0 },

  kumpel:{ wer:'MIA', text:'Okay, das war gut. Jetzt hab ich Zeit.',
    tu:{mag:['MIA',12], flag:'lenaVersorgt'}, geh:'mitte' },

  lenaGut:{ wer:'MIA', text:'Du hast Jule gratuliert. Das hat heute noch keiner gemacht.', geh:'mitte' },

  ehrlich:{ wer:'MIA', text:'Hallo. Wir feiern Jules Geburtstag. Das da ist Jule.',
    wahl:[
      { txt:'Alles Gute, Jule!',                    geh:'lenaGut', tu:{mag:['MIA',8]} },
      { txt:'Und warum stehst du dann hier rum?',   wenn:{mut:35}, geh:'dj', tu:{mag:['MIA',3]} },
      { txt:'Ich hol euch zwei was zu trinken.',    wenn:{geld:8}, geh:'drink', tu:{geld:-8, mag:['MIA',6]} },
      { txt:'Cool. Und du?',                        geh:'mitte', tu:{mag:['MIA',-3]} },
    ], zeit:9, standard:3 },

  dj:{ wer:'MIA', text:'Weil der DJ schlecht ist. Kannst du das besser?',
    wahl:[
      { txt:'Nein. Aber ich tanz trotzdem.',  geh:'@tanz' },
      { txt:'Ich kann besser reden als er.',  geh:'mitte', tu:{mag:['MIA',4]} },
    ], zeit:7, standard:1 },

  drink:{ wer:'MIA', text:'Aufmerksam. Jule, halt mal kurz.', geh:'mitte' },

  mitte:{ wer:'MIA', text:'Und was machst du hier, so ganz allein?',
    wahl:[
      { txt:'Mit meinen Jungs unterwegs. Lange Nacht.',  geh:'ende', tu:{mag:['MIA',4]} },
      { txt:'Ehrlich? Ich wollte dich ansprechen.',      wenn:{mut:40}, geh:'ende', tu:{mag:['MIA',8]} },
      { txt:'Weiss ich selbst nicht so genau.',          geh:'ende', tu:{mag:['MIA',-2]} },
    ], zeit:8, standard:2 },

  ende:{ wer:'MIA', text:'Und jetzt?',
    wahl:[
      /* 20 statt 24: 24 war exakt das Maximum des Baums - nur 3 von 169
         Pfaden erreichten es, zwei davon ueber dieselbe doppelte Zeile.
         20 laesst vier Punkte Luft wie bei Kira, und die schwache
         Eroeffnung (Maximum 18) bleibt trotzdem aussen vor. */
      { txt:'Komm kurz raus. Frische Luft.',  wenn:{mag:['MIA',20], ruf:40}, geh:'ja' },
      { txt:'Tanzen?',                        geh:'@tanz' },
      { txt:'Gibst du mir deine Nummer?',     geh:'nummer' },
      { txt:'Ich lass euch mal feiern.',      geh:'@nett' },
    ], zeit:9, standard:3 },

  /* Die Nummer gibt es nicht umsonst: wer ihr egal ist, bekommt nur die
     zweite Antwort zu sehen. */
  nummer:{ wer:'MIA', text:'Hm. Warum sollte ich?',
    wahl:[
      { txt:'Weil ich dir mehr als hey schreiben will.', wenn:{mag:['MIA',10]}, geh:'nummerJa' },
      { txt:'War nur eine Frage.',                        geh:'@nett' },
    ], zeit:7, standard:1 },
  nummerJa:{ wer:'MIA', text:'Gib her. Aber wenn du nur hey schreibst, antworte ich nicht.',
    geh:'@nummer' },

  ja:{ wer:'MIA', text:'Okay. Aber nur kurz - Jule bringt mich sonst um.', geh:'@ja' },

  tanzGut:{ wer:'MIA', text:'Okay. Du kannst das ja wirklich.', tu:{mag:['MIA',10]},
    wahl:[
      { txt:'Komm kurz raus?',               wenn:{mag:['MIA',16]}, geh:'ja' },
      { txt:'Gibst du mir deine Nummer?',    geh:'nummerJa' },
    ], zeit:8, standard:1 },

  tanzSchlecht:{ wer:'MIA', text:'Das war... mutig. Jule lacht immer noch.', tu:{mag:['MIA',-4]},
    wahl:[
      { txt:'Mit Absicht. Fuer Jule.',       wenn:{mut:35}, geh:'ende', tu:{mag:['MIA',6]} },
      { txt:'Ich geh dann mal.',             geh:'@nett' },
    ], zeit:7, standard:1 },
};

const SOPHIE_BAUM = {
  /* Wird nur angesprungen, wenn vorher schon jemand anders im Club einen
     Korb gegeben hat - siehe redeMit(). Eine Zeile, dann normal weiter. */
  startAbfuhr:{ wer:'SOPHIE', text:'Ich hab gehoert, du bist heute schon abgeblitzt.', geh:'start' },
  start:{ wer:'SOPHIE', text:'Du stehst zwischen mir und der Bar. Das kostet dich einen Shot.',
    wahl:[
      { txt:'Deal. Aber du trinkst mit.',       wenn:{geld:6}, geh:'shot', tu:{geld:-6, pegel:12, mag:['SOPHIE',8]} },
      { txt:'Ich stand hier zuerst.',           geh:'konter', tu:{mag:['SOPHIE',6]} },
      { txt:'Oh. Sorry.',                       geh:'langweilig', tu:{mag:['SOPHIE',-6]} },
      { txt:'Shot? Gib mir gleich drei.',       wenn:{pegel:55}, geh:'besoffen' },
      { txt:'Du bist die Chefin hier, oder?',   probe:{ruf:45}, tu:{ruf:4, mag:['SOPHIE',6]}, geh:'konter' },
    ], zeit:8, standard:1 },

  /* Wie bei Mia (wenn:{pegel:55}): zu betrunken wirkt hier nicht mutig,
     sondern abschreckend - dieselbe Schwelle, dasselbe Ergebnis. */
  besoffen:{ wer:'SOPHIE', text:'Okay, du hast schon genug. Trink lieber Wasser.', geh:'@nein' },

  langweilig:{ wer:'SOPHIE', text:'Sorry? Gott. Na gut, du darfst nochmal.',
    wahl:[
      { txt:'Dann trink ich halt zwei.', wenn:{geld:6}, geh:'shot', tu:{geld:-6, pegel:14, mag:['SOPHIE',10]} },
      { txt:'Lass mal.',                 geh:'@nein' },
    ], zeit:7, standard:0 },

  konter:{ wer:'SOPHIE', text:'Frech. Mag ich. Was trinkst du?',
    wahl:[
      { txt:'Was du trinkst.',   geh:'witz', tu:{mag:['SOPHIE',4]} },
      { txt:'Wasser.',           geh:'witz', tu:{mag:['SOPHIE',-4]} },
    ], zeit:6, standard:0 },

  shot:{ wer:'SOPHIE', text:'Auf ex! ...Okay, du bist in Ordnung.', geh:'schule' },

  /* Nur Erzaehlung: keine Flags, keine Beziehung. */
  schule:{ wer:'SOPHIE', text:'Schule aus? Hab ich letztes Jahr gehabt.', geh:'schule2' },
  schule2:{ wer:'SOPHIE', text:'Man vermisst nicht die Schule.', geh:'schule3' },
  schule3:{ wer:'SOPHIE', text:'Man vermisst, dass alle im selben Raum sind.',
    wahl:[ { txt:'Und danach?', geh:'schule4' } ], zeit:12, standard:0 },
  schule4:{ wer:'SOPHIE', text:'Es wird nicht weniger. Es wird anders.', geh:'witz' },

  witz:{ wer:'SOPHIE', text:'Erzaehl mir was Lustiges. Du hast zehn Sekunden.',
    wahl:[
      { txt:'Ich hab heute im Bus die Notbremse gezogen.', wenn:{flag:'notbremse'},        geh:'lacht', tu:{mag:['SOPHIE',14]} },
      { txt:'Ich hab mit dem Tuersteher geboxt. Und gewonnen.', wenn:{flag:'tuersteherBesiegt'}, geh:'lacht', tu:{mag:['SOPHIE',12], ruf:3} },
      { txt:'Ich wurde heute in der Schule eingesperrt.',  geh:'lacht', tu:{mag:['SOPHIE',8]} },
      { txt:'Mir faellt nichts ein.',                       geh:'frage', tu:{mag:['SOPHIE',-5], ruf:-3} },
    ], zeit:10, standard:3 },

  lacht:{ wer:'SOPHIE', text:'NEIN! Ernsthaft? Du bist ja komplett irre.', geh:'frage' },

  frage:{ wer:'SOPHIE', text:'Okay. Tanzen oder noch einen?',
    wahl:[
      { txt:'Tanzen.',                          geh:'@tanz' },
      { txt:'Noch einen.',                      wenn:{geld:6}, geh:'nochEiner', tu:{geld:-6, pegel:14} },
      { txt:'Weder noch. Lass raus, reden.',    wenn:{mag:['SOPHIE',18], ruf:40}, geh:'ja' },
      { txt:'Gib mir deine Nummer.',            geh:'nummer' },
      { txt:'Ich hab noch nie so gelacht wie hier.', probe:{ruf:65}, tu:{ruf:5, mag:['SOPHIE',6]}, geh:'ja' },
    ], zeit:8, standard:0 },

  nochEiner:{ wer:'SOPHIE', text:'Na also! Aber jetzt wird getanzt.', geh:'@tanz' },

  nummer:{ wer:'SOPHIE', text:'Nummer? Wie alt bist du, vierzig?',
    wahl:[
      { txt:'Einundvierzig. Also?',  wenn:{mag:['SOPHIE',8]}, geh:'nummerJa' },
      { txt:'Vergiss es.',           geh:'@nett' },
    ], zeit:7, standard:1 },
  nummerJa:{ wer:'SOPHIE', text:'Haha. Na gut, gib her.', geh:'@nummer' },

  ja:{ wer:'SOPHIE', text:'Endlich sagt mal einer was Vernuenftiges. Komm.', geh:'@ja' },

  tanzGut:{ wer:'SOPHIE', text:'JA! So muss das! Du bist mein neuer Lieblingsmensch.', tu:{mag:['SOPHIE',10]},
    wahl:[
      { txt:'Dann komm mit raus.',  wenn:{mag:['SOPHIE',16]}, geh:'ja' },
      { txt:'Nummer?',              geh:'nummer' },
    ], zeit:8, standard:1 },

  tanzSchlecht:{ wer:'SOPHIE', text:'Okay, tanzen ist nicht deins. Macht nix. Ist lustig.',
    wahl:[
      { txt:'Dann reden wir halt draussen.', wenn:{mag:['SOPHIE',20]}, geh:'ja' },
      { txt:'Nummer als Trostpreis?',        geh:'nummer' },
      { txt:'Ich geh mich schaemen.',        geh:'@nett' },
    ], zeit:8, standard:1 },
};

const KIRA_BAUM = {
  /* Wird nur angesprungen, wenn vorher schon jemand anders im Club einen
     Korb gegeben hat - siehe redeMit(). Eine Zeile, dann normal weiter. */
  startAbfuhr:{ wer:'KIRA', text:'Ich hab gehoert, du bist heute schon abgeblitzt.', geh:'start' },
  /* Wer betrunken ankommt, sieht die ruhigen Antworten gar nicht erst -
     {pegel:-54} heisst "hoechstens 54". Kira ist die eine, bei der Pegel
     nichts oeffnet, sondern alles schliesst. */
  start:{ wer:'KIRA', text:'...',
    wahl:[
      { txt:'Alles okay bei dir?',               wenn:{pegel:-54}, geh:'okay',   tu:{mag:['KIRA',8]} },
      { txt:'Hast du Feuer?',                    wenn:{pegel:-54}, geh:'feuer',  tu:{mag:['KIRA',2]} },
      { txt:'Warum stehst du so allein hier?',   wenn:{mut:40, pegel:-54}, geh:'allein' },
      { txt:'Heyyy! Laechel doch mal!',          wenn:{pegel:50}, geh:'laut' },
      { txt:'Du siehst traurig aus. Brauchst du wen?', wenn:{pegel:55}, geh:'laut' },
      /* Ab Pegel 55 waren nur noch die zwei lauten Antworten sichtbar, und
         beide endeten in der Abfuhr - ohne Ausweg. Jetzt kann man gehen,
         sich am Waschbecken nuechtern machen und wiederkommen. */
      { txt:'(Lieber nicht. So nicht.)',         wenn:{pegel:50}, geh:'@ende' },
      { txt:'Du musst nicht allein stehen. Komm.',  probe:{mut:45}, tu:{mag:['KIRA',6]}, geh:'allein' },
    ], zeit:9, standard:1 },

  laut:{ wer:'KIRA', text:'Nein.', geh:'@nein' },

  feuer:{ wer:'KIRA', text:'Ich rauch nicht. Ich steh hier nur, weil es leiser ist.',
    wahl:[
      { txt:'Verstehe ich. Drinnen ist es krass.', geh:'okay', tu:{mag:['KIRA',6]} },
      { txt:'Dann lass ich dich mal.',             geh:'@nett' },
    ], zeit:8, standard:0 },

  /* +8 wie bei den sanften Eroeffnungen. Vorher +3 - und weil das die
     Antwort hinter wenn:{mut:40} ist, war ausgerechnet die mutige die
     einzige, mit der das beste Ende rechnerisch unerreichbar blieb
     (hoechstens 31 gegen eine Schwelle von 32). Eine direkte Frage ist ein
     Risiko; sie darf sich lohnen, wenn sie ankommt. */
  allein:{ wer:'KIRA', text:'Weil meine Leute weg sind. Und ich warte auf ein Taxi.', tu:{mag:['KIRA',8]}, geh:'taxi' },

  okay:{ wer:'KIRA', text:'Geht so. Meine Leute sind weg. Ich warte auf ein Taxi.', geh:'taxi' },

  taxi:{ wer:'KIRA', text:'Dauert noch.',
    wahl:[
      { txt:'Ich warte mit dir.',                  geh:'warten', tu:{mag:['KIRA',10]} },
      { txt:'Komm doch mit uns, wir ziehen weiter.', geh:'mitkommen', tu:{mag:['KIRA',-4], ruf:-3} },
      { txt:'Schade. Komm gut heim.',              geh:'@nett' },
    ], zeit:9, standard:2 },

  mitkommen:{ wer:'KIRA', text:'Mit fuenf fremden Jungs? Nein danke.',
    wahl:[
      { txt:'Fair. Dann warte ich mit dir.', geh:'warten', tu:{mag:['KIRA',8]} },
      { txt:'Sei doch nicht so.',            geh:'@nein' },
    ], zeit:7, standard:1 },

  warten:{ wer:'KIRA', text:'Du musst nicht. ...Aber danke.',
    wahl:[
      { txt:'Was machst du eigentlich so?',          geh:'erzaehlt', tu:{mag:['KIRA',6]} },
      { txt:'Ich wurde heute in der Schule eingesperrt.', geh:'lacht', tu:{mag:['KIRA',5]} },
    ], zeit:9, standard:0 },

  lacht:{ wer:'KIRA', text:'Wie bitte? Erzaehl.', tu:{mag:['KIRA',3]}, geh:'erzaehlt' },

  erzaehlt:{ wer:'KIRA', text:'Ich zieh naechsten Monat weg. Andere Stadt. Keiner weiss es.',
    wahl:[
      { txt:'Das klingt mutig.',                    geh:'schluss', tu:{mag:['KIRA',10]} },
      { txt:'Und warum erzaehlst du es mir?',       geh:'schluss', tu:{mag:['KIRA',6]} },
      { txt:'Krass. Egal, willst du was trinken?',  geh:'schluss', tu:{mag:['KIRA',-10]} },
    ], zeit:10, standard:1 },

  schluss:{ wer:'KIRA', text:'Mein Taxi kommt in zehn Minuten.',
    wahl:[
      { txt:'Dann haben wir zehn Minuten.',       wenn:{mag:['KIRA',32], ruf:40}, geh:'ja' },
      { txt:'Gibst du mir deine Nummer?',         wenn:{mag:['KIRA',20]}, geh:'nummer' },
      { txt:'Ich bring dich zum Taxi.',           geh:'@nett', tu:{ruf:3} },
    ], zeit:10, standard:2 },

  nummer:{ wer:'KIRA', text:'Okay. Aber nur, weil du zugehoert hast.', geh:'@nummer' },
  ja:{ wer:'KIRA', text:'...Okay. Komm mit raus.', geh:'@ja' },

  /* Tanzen gibt es bei Kira nicht - sie steht draussen. Die Knoten muessen
     trotzdem existieren, falls gespraechEnde je danach fragt. */
  tanzGut:{ wer:'KIRA', text:'Du tanzt hier draussen? Okay.', geh:'schluss' },
  tanzSchlecht:{ wer:'KIRA', text:'...', geh:'schluss' },
};

const BAUM_FUER={ mia:MIA_BAUM, sophie:SOPHIE_BAUM, kira:KIRA_BAUM };

/* Garderobe am Eingang - einmal nutzbar, zwei Saetze, kleine Wirkung. */
const GARDEROBE_BAUM={
  start:{ wer:'GARDEROBE', text:'JACKE ABGEBEN? ICH PASS AUF.', geh:'dank' },
  dank:{ wer:'GARDEROBE', text:'GEH SCHON MAL REIN, HAB SIE SCHON.',
    tu:{ruf:1}, geh:'ende' },
  ende:null,
};

/* Kiras erstes Tschuess (Level 5 setzt den Anfang des Abschieds-Motivs). Nur
   nach positivem Ausgang (Nummer oder Ecke), am Taxi. */
const KIRA_TSCHUESS={
  start:{ wer:'KIRA', text:'Tschuess.',
    wahl:[ { txt:'Tschuess.',   tu:{flag:'kiraTschuess', mag:['KIRA',8]}, geh:'danke' },
           { txt:'Bis gleich.', geh:'nee' } ], zeit:8, standard:1 },
  danke:{ wer:'KIRA', text:'Danke fuers Zuhoeren.', geh:'@ende' },
  nee:{ wer:'KIRA', text:'Nee. Tschuess.', geh:'@ende' },
};

/* Marvin sieht Moritz im alten Trikot. Immer, ob marvinKennt oder nicht. */
const TRIKOT={
  start:{ wer:'MARVIN', text:'Das Trikot. Ihr habt es noch.', geh:'moritz', tu:{flag:'marvinKennt'} },
  moritz:{ wer:'MORITZ', text:'Marvin...?', geh:'leise0' },
  leise0:{ wer:'MORITZ', text:'Er war bis zur sechsten in der Mannschaft.', geh:'leise' },
  leise:{ wer:'MORITZ', text:'Dann hat sich alles verlaufen. Keiner hat Tschuess gesagt.',
    wahl:[ { txt:'Marvin!',   tu:{flag:'marvinNachgerufen', mag:['MARVIN',6]}, geh:'ruf' },
           { txt:'Lass ihn.', tu:{mag:['MARVIN',-2]}, geh:'@ende' } ], zeit:8, standard:1 },
  ruf:{ wer:'MARVIN', text:'...Kein Stress.', geh:'@ende' },
};

/* Semih am Ausgang - nur, wenn er mitkommt. */
const SEMIH_BAUM={
  start:{ wer:'SEMIH', text:'Heut hat mich keiner gefragt, wen ich kenne. War gut.',
    wahl:[ { txt:'Dann frag ich nicht.',  tu:{mag:['SEMIH',6]}, geh:'@ende' },
           { txt:'Wen kennst du denn?',   tu:{mag:['SEMIH',2]}, geh:'alle' } ], zeit:8, standard:0 },
  alle:{ wer:'SEMIH', text:'Alle. Aber dich jetzt richtig.', geh:'@ende' },
};

/* Das Polaroid an der Garderobe (Moment 5). */
const FOTO5={ x:112, t:0.62 };

/* Plauschzeilen (Untertitelleiste, nacht/erzaehl.js). Je Zeile hoechstens
   44 Zeichen inkl. 'WER: '. Pflichtinfo steht nie hier. */
const PLAUSCH_ZEILEN=[
  {id:'l5a', wer:'MAX FERDI', text:'ICH BEWACHE DIE JACKEN. JOB.', nach:4},
  {id:'l5b', wer:'KAPPE',     text:'MEIN MANTEL.', nach:9},
  {id:'l5c', wer:'DJ',        text:'WONDERWALL. WER WILL?', nach:50, wenn:{flag:'mitgesungen'}},
  {id:'l5d', wer:'MORITZ',    text:'DAS WARST DU. AN DER STRASSE.', nach:56, wenn:{flag:'mitgesungen'}},
  {id:'l5e', wer:'DENNIS',    text:'TANZEN IST ANDERS. FUEHLEN.', nach:70},
  {id:'l5f', wer:'ROCKY',     text:'WUFF. (HINTERAUSGANG)', nach:100},
];

/* Die Ecke. Erzaehlt, nicht gezeigt: das Bild wird dunkel, die Zeilen
   kommen einzeln. Jede endet anders, weil jede eine andere Person ist. */
const ECKE={
  mia:[
    'IHR GEHT RAUS AUF DEN HOF.',
    'ES IST KALT. SIE STEHT TROTZDEM NAH.',
    'SIE KUESST DICH ZUERST.',
    '...',
    'IRGENDWANN RUFT JULE NACH IHR.',
    'SIE SCHREIBT DIR IHRE NUMMER AUF DIE HAND.',
  ],
  sophie:[
    'SIE ZIEHT DICH AN DER HAND DURCH DIE MENGE.',
    'HINTER DER GARDEROBE WIRD ES LEISER.',
    'SIE LACHT. DANN NICHT MEHR.',
    '...',
    'ALS IHR ZURUECKKOMMT, GRINST DER BARKEEPER.',
    'SIE HAT SICH IN DEIN HANDY GESPEICHERT. MIT HERZ.',
  ],
  kira:[
    'IHR WARTET DRAUSSEN AUF IHR TAXI.',
    'SIE REDET. DU HOERST ZU. LANGE.',
    'ALS DAS TAXI KOMMT, BLEIBT SIE NOCH KURZ STEHEN.',
    '...',
    'DANN STEIGT SIE EIN. AM FENSTER HEBT SIE DIE HAND.',
    'EINE MINUTE SPAETER VIBRIERT DEIN HANDY.',
  ],
};

/* Marvin stellt sich. Das ist der Moment, in dem man sein Gesicht zum
   ersten Mal sieht - am Ende der Nacht steht er wieder da. */
const MARVIN_BAUM = {
  /* Loest den Unbekannten aus Level 2 auf. */
  start:{ wer:'MARVIN', text:'Mein Cousin sagt, du hast ihn heute umgehauen. Falsche Klingel.', geh:'frage' },
  frage:{ wer:'MARVIN', text:'Du. Die war mit mir hier. Hast du ein Problem?',
    wahl:[
      { txt:'Sie hat sich entschieden. Nicht mein Problem.', wenn:{mut:40}, geh:'kampf' },
      { txt:'Such dir eine eigene.',                          geh:'kampf', tu:{mut:3} },
      { txt:'Ist ja gut. Kein Stress.',                       geh:'kneifen' },
      /* Hing an crew:'DENNIS' - und DENNIS kommt in Level 4 bedingungslos
         dazu. Die Zeile war also immer sichtbar: den Kampf per Knopfdruck
         umgehen und dafuer +6 Ruf. Jetzt haengt sie an der Entscheidung
         aus Level 2, alle mitzunehmen. Wer allein losgezogen ist, muss
         sich selbst kuemmern. */
      { txt:'Die Jungs sind hinter mir. Denk nochmal nach.', wenn:{flag:'gruppeGross'}, geh:'rueckzug' },
      { txt:'Respekt. Dein Cousin hat es verdient.',  probe:{ruf:45}, tu:{ruf:4}, geh:'kampf' },
    ], zeit:8, standard:1 },

  kneifen:{ wer:'MARVIN', text:'Kein Stress. Genau. Lauf.', tu:{ruf:-8, mut:-5, flag:'clubGekniffen'}, geh:'@ende' },
  rueckzug:{ wer:'MARVIN', text:'...Wir sehen uns noch. Heute Nacht.', tu:{ruf:6, flag:'marvinRueckzug'}, geh:'@ende' },
  kampf:{ wer:'MARVIN', text:'Dann komm.', geh:'@kampf' },
};
