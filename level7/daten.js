/* ============================================================================
   NACHTSCHICHT - LEVEL 7: SPAETI - level7/daten.js
   Daten: Farben P, Klang-Tabelle SFX.
   Teil von level7.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   ========================================================================== */

const P = {
  ink:'#08060f', weiss:'#f2f0ff', dim:'#8d86a8', dunkel:'#4a4363',
  neon:'#ff3d8b', neon2:'#42d9ff', gold:'#ffd447', rot:'#ff4d4d', gruen:'#48e08a',
  boden:'#20182a', bodenKante:'#4a3a58',
  /* Ort (Level 7) */
  himmel:['#05040d','#080a1c','#0c1230','#142040','#22305a','#3a3a62','#6a4660'],
  glut:'255,150,90', ferne:'#141a30', ferneFenster:'#2a3050',
  haus:['#1a1830','#1d1a2e','#221a2a'], hausKante:'#2a2646', fensterDunkel:'#0d0b18', fensterRahmen:'#241f3c',
  fensterWarm:'#9a6a30', fensterTV:'#3a6a8a', erdgeschoss:'#120f1e', tuerDunkel:'#0b0912',
  spWand:'#1c1628', spDach:'#2c2440', markiseA:'#6a2238', markiseB:'#2a1626',
  ladenOben:'#4f3822', ladenUnten:'#2e2012', deckenLicht:'#ffe6a8', brett:'#1a1008', sockel:'#16111f',
  waren:['#7a8a3a','#a8681f','#2e6a8a','#8a3a3a','#c8b070'],
  kuehlHg:'#24505e', kuehlLicht:'#9ae6f0', kuehlWaren:['#48a0c0','#c8d8e0','#a8e060'],
  tuerGlas:'#6a4a28', plakat:['#3a2a4a','#2a3a4a','#4a3a2a'],
  kiste:'#4a3418', kisteDunkel:'#2a1c0c', kappe:['#48c070','#d88a2a'],
  tonne:'#2c3a34', tonneHell:'#40524a', stahl:'#6a6488',
  laterne:'#ffd9a0', mast:'#2b2540',
  fuge:'#1f2640', fugeDrinnen:'#3a2e4c', bordstein:'#2e2640', strasse:'#0a0812',
};

/* ==========================================================================
   3x5 BITMAP-FONT
   ========================================================================== */


/* ==========================================================================
   BILD-CACHE
   ========================================================================== */


const KEY={ k:'#08060f', s:'#e8b088', h:'#2a1c14', t:'#3ad1a0', p:'#2b2b48', w:'#f2f0ff',
  g:'#ffd447', n:'#ff3d8b', c:'#42d9ff', r:'#ff4d4d', d:'#4a4363', b:'#6b4a2a',
  o:'#a8681f', e:'#20182e', l:'#ffe08a', v:'#c8324a', m:'#7a2d3d', a:'#1a1626',
  j:'#3d2f22', u:'#8c94ad', q:'#2e3350', z:'#5a4632',
  /* Moritz: dunkle Haare, weiss-blaues Trikot */
  H:'#1d150e', T:'#eef2ff', B:'#2f6fd0' };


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

  /* MORITZ - aus Level 2: dunkle Haare, weiss-blaues Trikot */
  moritz:['..HHH..','.HsssH.','.sssss.','..sss..','..sss..','..TBT..','.TTBTT.',
          'kTTBTTk','.TTBTT.','..TBT..','..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],
  /* MAX FERDI - aus Level 1, Sportler */
  max:['..hhh..','.hsssh.','.sssss.','..sss..','..ccc..','.ccccc.','k.ccc.k','..ccc..',
       '..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],
  /* Der Verkaeufer hinter der Kasse */
  verkaeufer:['..hhh..','.hsssh.','.sssss.','..sss..','..ooo..','.ooooo.','k.ooo.k','..ooo..',
              '..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],

  /* Einrichtung im Laden */
  kuehl: ['uuuuuuu','u.....u','u....gu','uuuuuuu','u.....u','u.....u','u....gu','u.....u','uuuuuuu','ddddddd'],
  regal: ['zzzzzzz','zbbbbbz','zzzzzzz','zbbbbbz','zzzzzzz','zbbbbbz','zzzzzzz','ddddddd'],
  tisch: ['zzzzzzzz','z......z','dd....dd','d......d','d......d','d......d'],

  /* Die Nachtmenschen */
  taxifahrer:['..hhh..','.hsssh.','.sssss.','..sss..','..yyy..','.yyyyy.','k.yyy.k','..yyy..',
              '..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],
  nele:['..hhh..','.hhhhh.','.hsssh.','.hsssh.','..sss..','..mmm..','.mmmmm.','s.mmm.s','..mmm..',
        '.mmmmm.','..s.s..','..s.s..','.kk.kk.'],
  tobi:['..hhh..','.hsssh.','.sssss.','..sss..','..ooo..','.ooooo.','k.ooo.k','..ooo..',
        '..ppp..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],
  heinz:['..www..','.wsssw.','.sssss.','..sss..','..ddd..','.ddddd.','k.ddd.k','..ddd..',
         '..ddd..','..p.p..','..p.p..','.pp.pp.','.kk..kk'],
  wagen:['u.....u','uuuuuuu','u.g.g.u','uuuuuuu','.k...k.'],
  bank: ['zzzzzzzzzzzzzz','dddddddddddddd','.d..........d.','.d..........d.'],
  taxi: ['....yyyyyy......','...y.u..u.y.....','yyyyyyyyyyyyyyyy','yykyyyyyyyyyykyy','..kk........kk..'],
  pfand:['.g.','.g.','ggg','ggg'],
  kiste:['dddddddddddddddddddd','dgggzgggzgggzgggzggd','dzzzzzzzzzzzzzzzzzzd',
         'dgggzgggzgggzgggzggd','dzzzzzzzzzzzzzzzzzzd','dddddddddddddddddddd'],

  /* Sachen zum Einpacken */
  flasche:['..gg..','..gg..','.gggg.','.gwgg.','.gggg.','.gggg.','..gg..'],
  snack:  ['.ggg.','g...g','g.r.g','g...g','.ggg.'],
};

/* ==========================================================================
   AUDIO
   ========================================================================== */


const SFX={
  schritt:()=>piep(90+Math.random()*16,.03,'triangle',.014),
  sprung: ()=>piep(400,.06,'square',.028),
  landen: ()=>piep(150,.05,'triangle',.024),
  reden:  ()=>piep(480+Math.random()*160,.04,'square',.022),
  fund:   ()=>{ piep(780,.08); setTimeout(()=>piep(1180,.1),80); },
  nichts: ()=>piep(220,.09,'sine',.03),
  erledigt:()=>{ piep(620,.08); setTimeout(()=>piep(920,.12),85); },
  sieg:   ()=>{ [560,700,880,1040].forEach((f,i)=>setTimeout(()=>piep(f,.14),i*120)); },
};

