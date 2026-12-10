/* ============================================================================
   NACHTSCHICHT - LEVEL 1: DIE SCHULE - level1/daten.js
   Daten: Palette P, Bild-Schluessel und Sprites, Klang-Tabelle SFX, Level-Aufbau (Etagen, Raeume, Nachrichten, Notizen, Spinde, Routinen, Lehrer-Start).
   Teil von index.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Nur Tabellen und Konstanten - beim Laden greift nur TUNE (tune.js) und die Engine zu.
   ========================================================================== */

/* ---- Palette ---- */
const P = {
  ink:'#07060d', wand:'#1d2033', wandHell:'#2a2e46', boden:'#141726', bodenKante:'#3a3f5c',
  weiss:'#f2f0ff', dim:'#8d86a8', dunkel:'#484263',
  neon:'#ff3d8b', neon2:'#42d9ff', gold:'#ffd447', rot:'#ff4d4d', gruen:'#48e08a',
  licht:'#cfe3ff', tuer:'#5a4632', tuerHell:'#7a6244',
  /* Nacht-Kulisse */
  himmelOben:'#06081a', himmelUnten:'#26387a', mond:'#e8ecff', stadt:'#0a0d1c', stadtNah:'#10142a',
  rahmen:'#3a3f5c', ziegel:'#1a141c', ziegelHell:'#251c28', rohr:'#2e3350', rohrHell:'#4a5278',
  kork:'#3d2f22', mondlicht:'#a8c4ff', notgruen:'#1f8a54',
  /* Raum-Kulisse (gedaempft, damit die durchsuchbaren Moebel davor leuchten) */
  kulHolz:'#2e2219', kulHolzHell:'#4a3826', kulMetall:'#343b58', kulMetallHell:'#59628a',
  tafelGruen:'#18281f', tafelGruen2:'#2e4a3a', kreide:'#b9c2b4', kulLinie:'#cfd8ff',
  buchFarben:['#7a3535','#34527a','#6a5c24','#3f6a3f','#5c3470','#7a5a30'],
};

/* ==========================================================================
   3x5 BITMAP-FONT
   ========================================================================== */


/* ==========================================================================
   BILD-CACHE  (einmal backen, danach nur noch kopieren)
   ========================================================================== */


let KEY={};


/* ==========================================================================
   SPRITES
   ========================================================================== */
KEY={ k:'#07060d', s:'#e8b088', h:'#2a1c14', t:'#3ad1a0', p:'#2b2b48', w:'#f2f0ff',
      g:'#ffd447', n:'#ff3d8b', c:'#42d9ff', r:'#ff4d4d', d:'#484263', b:'#6b4a2a',
      o:'#a8681f', e:'#20182e', l:'#ffe08a', v:'#c8324a', m:'#7a2d3d', a:'#1a1626',
      z:'#5a4632', u:'#8c94ad', q:'#2e3350', j:'#3d2f22' };

const KOPF=['..hhh..','.hsssh.','.sssss.','..sss..'];
const geh = beine => [...KOPF,'..ttt..',...beine];

const SPR = {
  steh: geh(['.tttttt','k.ttt.k','..ttt..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk']),
  geh:[
    geh(['.tttttt','k.ttt.k','..ttt..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk']),
    geh(['tttttt.','k.ttt.k','..ttt..','..ppp..','..ppp..','..pp.p.','..pp..p','.kk..kk']),
    geh(['.tttttt','k.ttt.k','..ttt..','..ppp..','..p.p..','.p...p.','.p...p.','kk...kk']),
    geh(['tttttt.','k.ttt.k','..ttt..','..ppp..','..ppp..','.p.pp..','p..pp..','.kk.kk.']),
  ],
  sprung: [...KOPF,'k.ttt.k','.tttttt','..ttt..','..ttt..','..ppp..','.pp.pp.','.p...p.','kk...kk'],
  fall:   [...KOPF,'..ttt..','ktttttk','..ttt..','..ppp..','..p.p..','.pp.pp.','.p...p.','.k...k.'],
  ducken: ['.......','.......','.......','.......','.......','.......','.......','.hhh...',
           'hsssh..','.tttttt','ktttttk','.pppppp','.kk..kk'],
  suchen: [...KOPF,'..ttt..','.ttttts','k.ttt.s','..ttt..','..ppp..','..p.p..','.pp.pp.','.kk..kk'],
  packen: ['..hhh....','.hsssh...','.sssss...','..sss....','..ttt....','.ttttssss',
           'k.ttt.ss.','..ttt....','..ppp....','..p.p....','..p.p....','.pp.pp...','.kk..kk..'],

  /* Lehrer - Hemd, Krawatte, Brille */
  lehrer: ['..ddd..','.duuud.','.uwuwu.','..uuu..','..qqq..','.qqqqq.','k.qnq.k','..qqq..',
           '..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],
  lehrerGeh:['..ddd..','.duuud.','.uwuwu.','..uuu..','..qqq..','qqqqq..','k.qnq.k','..qqq..',
             '..ppp..','..ppp..','..pp.p.','..pp..p','.kk..kk'],
  /* Direktor - groesser, Anzug, Glatze */
  direktor:[
    '...uuuuu...','..uwwwwwu..','..uwqqqwu..','..wwwwwww..','...wwwww...','....qqq....',
    '..qqqqqqq..','.qqqqqqqqq.','qq.qqqqq.qq','qq.qqnqq.qq','qq.qqqqq.qq','...qqqqq...',
    '...qq.qq...','...qq.qq...','...pp.pp...','...pp.pp...','..kkk.kkk..',
  ],

  /* Einrichtung */
  spind:  ['uuuuuu','u....u','u..k.u','u....u','uuuuuu','u....u','u..k.u','u....u','uuuuuu','dddddd'],
  tisch:  ['zzzzzzzz','z......z','dd....dd','d......d','d......d','d......d'],
  regal:  ['zzzzzzz','zbbbbbz','zzzzzzz','zbbbbbz','zzzzzzz','zbbbbbz','zzzzzzz','ddddddd'],
  eimer:  ['.dddd.','.duud.','.duud.','.duud.','..dd..'],
  tafel:  ['dddddddddd','dqqqqqqqqd','dq.q..qq.d','dqqqqqqqqd','dq..qq..qd','dqqqqqqqqd','dddddddddd'],
  pflanze:['..ggg..','.ggggg.','g.ggg.g','..ggg..','...z...','..zzz..','.zzzzz.'],
  kiste:  ['oooooo','o....o','o.oo.o','o....o','oooooo'],
  /* Routine-Orte im Flur */
  kaffee:   ['qqqqqq','qllllq','qlkklq','qqqqqq','q.uu.q','q.uu.q','qqqqqq','qqqqqq','qqqqqq','dddddd'],
  kopierer: ['uuuuuuuu','uwwwwwwu','uuuuuuuu','u.cc...u','uuuuuuuu','u......u','u......u','dddddddd'],
  klotuer:  ['zzzzzzzz','zjjjjjjz','zjjccjjz','zjjccjjz','zjjjjjjz','zjjjjgjz','zjjjjjjz','zjjjjjjz',
             'zjjjjjjz','zjjjjjjz','zjjjjjjz','zzzzzzzz'],
  codespind:['rrrrrr','r....r','r.gg.r','r.gg.r','rrrrrr','r....r','r....r','r....r','rrrrrr','dddddd'],
  sicherung:['dddddd','duuuud','dugrud','duuuud','dugrud','duuuud','dddddd'],
  /* Tuerblatt muss gefuellt sein - sonst sieht man durch die Tuer die Wand */
  tuer:   ['zzzzzzzz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjjjz','zjjjjgjz','zjjjjjjz','zjjjjjjz',
           'zjjjjjjz','zjjjjjjz','zjjjjjjz','zzzzzzzz'],
  schluessel:['..gg.','.g..g','.g..g','..gg.','..g..','..gg.','..g..','..gg.'],
  treppe: ['.......u','......uu','.....uu.','....uu..','...uu...','..uu....','.uu.....','uu......'],
  lampe:  ['wwwwwwww','wllllllw','wwwwwwww'],
};

/* ==========================================================================
   AUDIO
   ========================================================================== */


const SFX={
  schritt:()=>piep(90+Math.random()*20,.03,'triangle',.018),
  sprung: ()=>piep(430,.06,'square',.035),
  landen: ()=>piep(160,.05,'triangle',.03),
  tuer:   ()=>{ glissando(300,140,.16,'sawtooth',.04); rauschen(.1,.04); },
  suchen: ()=>rauschen(.14,.03),
  fund:   ()=>{ piep(880,.08); setTimeout(()=>piep(1320,.1),80); setTimeout(()=>piep(1760,.16),170); },
  nichts: ()=>piep(220,.09,'sine',.03),
  gesehen:()=>{ piep(1200,.07); setTimeout(()=>piep(1200,.07),110); },
  alarm:  ()=>{ glissando(200,900,.3,'sawtooth',.06); },
  gefangt:()=>{ glissando(400,80,.4,'sawtooth',.07); rauschen(.3,.08); },
  packen: ()=>{ rauschen(.12,.14); glissando(240,70,.2,'square',.08); },
  gewonnen:()=>{ [660,880,1100,1320].forEach((f,i)=>setTimeout(()=>piep(f,.14),i*110)); },
};
