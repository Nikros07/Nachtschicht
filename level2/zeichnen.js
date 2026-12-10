/* ============================================================================
   NACHTSCHICHT - LEVEL 2: BEI MORITZ - level2/zeichnen.js
   Zeichnen: draw, die Wohnung als vorgezeichnetes Bild, Licht, HUD, Titel, Intro, Bildschirme - und am Ende starteSchleife().
   Teil von level2.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Muss als LETZTE Level-Datei geladen werden: starteSchleife() startet das Spiel, update/draw muessen dann alle da sein.
   ========================================================================== */

/* ==========================================================================
   ZEICHNEN
   ========================================================================== */
function draw(dt){
  ctx.fillStyle=P.ink; ctx.fillRect(0,0,W,H);
  if(S.modus==='titel'){ titelbild(); return; }
  if(S.modus==='intro'){ zeichneIntro(); return; }

  ctx.save();
  const p=S.pegel/100;
  const wack = S.pegel>TUNE.wackelnAb ? (S.pegel-TUNE.wackelnAb)/45*3 : 0;
  const wk=FX.wackel(1);   // 0 = Wackeln aus, sonst Faktor (Flackerschutz halbiert)
  /* Treffer-Wackeln kommt aus SAFT (trauma, kern.js); hier bleibt nur das Schwanken des Pegels. */
  const rx=(Math.sin(S.t*7)*wack)*wk;
  const ry=(Math.cos(S.t*5.2)*wack*.6)*wk;
  ctx.translate(Math.round(rx),Math.round(ry));
  zeichneWohnung();
  ctx.restore();

  hud();
  if(S.blitz>0){ ctx.fillStyle=`rgba(255,255,255,${FX.blitz(S.blitz*.5).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  zeichneGespraech();
  bildschirme();
  erzaehlZeichne();
}

/* ==========================================================================
   DIE WOHNUNG ALS BILD (vorgezeichnet)
   malWohnung() zeichnet EINMAL die ganze Wohnung (LEVEL_B x H) in einen Cache
   (verlauf('wohnung')). Alle Zahlen stehen in TUNE.ort und ORTE, alle Farben
   in P. Nichts davon ist zufaellig je Bild; woZufall(seed) ist nur der
   Zufall fuer die Nachtstadt, einmal beim Backen. Bewegt sich nur das
   Licht (Lichterkette, Fernseher, Partylicht) - langsam und ueber FX.
   ========================================================================== */
const woRect=(g,x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(x,y,w,h); };
function woZufall(seed){ let s=seed>>>0;
  return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296); }

/* Tapete bzw. Wandflaeche eines Raums */
function woWand(g,o){
  const O=TUNE.ort, b=o.bis-o.von, hoehe=BODEN-20;
  woRect(g,o.von,20,b,hoehe,o.wand);
  if(o.tapete==='streifen'){
    for(let x=o.von+3;x<o.bis-2;x+=O.streifenAbst) woRect(g,x,24,O.streifenB,hoehe-4,o.wand2);
  } else if(o.tapete==='punkte'){
    for(let r=0,y=28;y<BODEN-8;r++,y+=O.punktAbst)
      for(let x=o.von+4+(r%2)*(O.punktAbst>>1);x<o.bis-3;x+=O.punktAbst) woRect(g,x,y,1,1,o.wand2);
  } else if(o.tapete==='fliesen'){
    /* Fliesen: Raster in Fugenfarbe, helle Fliesen im Wechsel */
    for(let y=O.fliesenOben,r=0;y<BODEN;y+=O.fliesenH,r++){
      woRect(g,o.von,y,b,1,o.wand2);
      for(let x=o.von+(r%2)*(O.fliesenB>>1);x<o.bis;x+=O.fliesenB) woRect(g,x,y,1,O.fliesenH,o.wand2);
    }
  } else if(o.tapete==='holz'){
    for(let y=O.holzOben;y<BODEN;y+=O.holzH) woRect(g,o.von,y,b,1,o.wand2);
  }
  /* Stuckleiste oben, Sockelleiste unten */
  woRect(g,o.von,20,b,3,P.leiste); woRect(g,o.von,23,b,1,'#00000066');
  woRect(g,o.von,BODEN-O.sockelH,b,O.sockelH,P.sockel); woRect(g,o.von,BODEN-O.sockelH,b,1,P.leisteHell);
}
/* Boden: je Raum ein anderes Muster */
function woBoden(g,o){
  const O=TUNE.ort, b=o.bis-o.von;
  woRect(g,o.von,BODEN,b,H-BODEN,o.boden);
  if(o.belag==='parkett'){
    for(let y=BODEN+4,r=0;y<H;y+=6,r++){ woRect(g,o.von,y,b,1,o.boden2);
      for(let x=o.von+(r%2)*11;x<o.bis;x+=22) woRect(g,x,y-5,1,5,o.boden2); }
  } else if(o.belag==='schach'){
    for(let r=0,y=BODEN;y<H;r++,y+=O.schachH)
      for(let x=o.von+((r%2)*O.schachB);x<o.bis;x+=O.schachB*2) woRect(g,x,y,Math.min(O.schachB,o.bis-x),O.schachH,o.boden2);
  } else if(o.belag==='fliese'){
    for(let y=BODEN+5,r=0;y<H;y+=9,r++){ woRect(g,o.von,y,b,1,o.boden2);
      for(let x=o.von+(r%2)*8;x<o.bis;x+=16) woRect(g,x,y-8,1,8,o.boden2); }
  } else if(o.belag==='teppich'){
    for(let y=BODEN+3;y<H;y+=4) for(let x=o.von+((y>>2)%2)*2;x<o.bis;x+=4) woRect(g,x,y,1,1,o.boden2);
  } else if(o.belag==='deck'){
    for(let y=BODEN+6;y<H;y+=7) woRect(g,o.von,y,b,1,o.boden2);
  }
  woRect(g,o.von,BODEN,b,1,P.bodenKante);
  woRect(g,o.von,BODEN+1,b,2,'#00000044');   // Schatten unter der Sockelleiste
  /* Trennwand */
  woRect(g,o.bis-2,20,2,BODEN-20,P.trenn);
}
/* Fenster mit Nachtstadt: f = [x,y,b,h,seed,vorhang(0/1),mond(0/1)] */
function woFenster(g,f){
  const O=TUNE.ort, [x,y,b,h,seed,vorhang,mond]=f, rnd=woZufall(seed);
  woRect(g,x-2,y-2,b+4,h+4,P.fensterRahmen);
  woRect(g,x,y,b,h,P.nachtHimmel);
  woRect(g,x,y+(h>>1),b,h>>1,P.nachtHimmel2);
  woRect(g,x,y+h-(h>>2),b,h>>2,P.nachtDunst);
  for(let i=0;i<O.sterne;i++) woRect(g,x+1+Math.floor(rnd()*(b-2)),y+1+Math.floor(rnd()*(h*.4)),1,1,i%3?'#ffffff55':'#ffffffaa');
  if(mond){ woRect(g,x+b-9,y+4,4,4,P.mond); woRect(g,x+b-8,y+3,2,6,P.mond); woRect(g,x+b-10,y+5,6,2,P.mond); }
  /* Haeuser mit beleuchteten Fenstern */
  for(let bx=0;bx<b;){
    const bw=4+Math.floor(rnd()*5), bh=Math.floor(h*(.22+rnd()*.34)), w2=Math.min(bw,b-bx);
    woRect(g,x+bx,y+h-bh,w2,bh,P.nachtStadt);
    for(let wy=y+h-bh+2;wy<y+h-2;wy+=3) for(let wx=x+bx+1;wx<x+bx+w2-1;wx+=2)
      if(rnd()<O.stadtLicht) woRect(g,wx,wy,1,1,rnd()<.25?P.neon2:P.fensterGelb);
    bx+=bw+1;
  }
  /* Rahmenkreuz */
  woRect(g,x+(b>>1),y,1,h,P.fensterRahmen);
  woRect(g,x,y+(h>>1)-1,b,1,P.fensterRahmen);
  woRect(g,x-3,y+h+2,b+6,2,P.leisteHell); woRect(g,x-3,y+h+4,b+6,1,'#00000066');   // Fensterbank
  if(vorhang){
    woRect(g,x-4,y-3,b+8,2,P.stange);
    woRect(g,x-3,y-1,5,h+4,P.vorhang); woRect(g,x+b-2,y-1,5,h+4,P.vorhang);
    for(let i=0;i<h+4;i+=4){ woRect(g,x-1,y-1+i,1,3,P.vorhangDunkel); woRect(g,x+b,y-1+i,1,3,P.vorhangDunkel); }
  }
}
/* Poster: p = [x,y,b,h,wort,farbe,farbe2] */
function woPoster(g,p){
  const [x,y,b,h,wort,c1,c2]=p;
  woRect(g,x-1,y-1,b+2,h+2,P.posterRand);
  woRect(g,x,y,b,h,P[c1]);
  woRect(g,x,y+(h>>1),b,h-(h>>1),P[c2]);
  woRect(g,x+(b>>1)-2,y+3,5,5,P.weiss); woRect(g,x+(b>>1)-1,y+4,3,3,P[c1]);   // Sonne/Kreis als Motiv
  textTo(g,wort,x+((b-(wort.length*4-1))>>1),y+h-8,P.weiss,1);
  woRect(g,x+1,y+h-2,b-2,1,'#00000055');
}
/* Lichterkette: Punkte [x,y,farbe] entlang der Baenge. Wird zum Backen UND fuer den Schimmer gebraucht. */
function woKettePunkte(){
  const K=TUNE.ort.kette, pts=[], n=Math.round((K.x1-K.x0)/K.bogenB), bw=(K.x1-K.x0)/n;
  for(let x=K.x0;x<=K.x1;x+=K.abst){
    const u=((x-K.x0)%bw)/bw, y=K.y+Math.round(K.haenge*4*u*(1-u));
    pts.push([x,y,K.farben[pts.length%K.farben.length]]);
  }
  return pts;
}
function woKette(g){
  const K=TUNE.ort.kette;
  for(let x=K.x0;x<=K.x1;x++){ const n=Math.round((K.x1-K.x0)/K.bogenB), bw=(K.x1-K.x0)/n, u=((x-K.x0)%bw)/bw;
    woRect(g,x,K.y+Math.round(K.haenge*4*u*(1-u)),1,1,P.draht); }
  for(const [x,y,c] of woKettePunkte()){ woRect(g,x,y+1,1,1,P.draht); woRect(g,x-1,y+2,3,2,P[c]); woRect(g,x,y+2,1,1,P.weiss); }
}

/* ---- Flur ---- */
function woFlur(g){
  const F=TUNE.ort.flur;
  /* Garderobenleiste mit Haken und Jacken */
  woRect(g,F.leisteX,F.leisteY,F.leisteB,3,P.holzDunkel); woRect(g,F.leisteX,F.leisteY,F.leisteB,1,P.holz);
  woRect(g,F.leisteX,F.leisteY-4,F.leisteB,1,'#00000044');
  for(const [x,hh,c] of F.jacken){
    woRect(g,x+3,F.leisteY+3,1,2,P.chrom);
    woRect(g,x,F.leisteY+5,8,hh,P[c]); woRect(g,x,F.leisteY+5,8,1,'#ffffff33');
    woRect(g,x+3,F.leisteY+7,1,hh-3,'#00000055'); woRect(g,x+7,F.leisteY+5,1,hh,'#00000044');
  }
  woRect(g,F.muetzeX,F.leisteY+3,6,2,P.neon); woRect(g,F.muetzeX+1,F.leisteY+5,4,3,P.neon);   // Muetze am letzten Haken
  /* Spiegel (Flur) */
  const s=F.spiegel;
  woRect(g,s[0]-2,s[1]-2,s[2]+4,s[3]+4,P.rahmenGold); woRect(g,s[0],s[1],s[2],s[3],P.spiegelGlas);
  woRect(g,s[0]+2,s[1]+2,2,s[3]-6,P.spiegelBlitz); woRect(g,s[0]+5,s[1]+2,1,s[3]-10,P.spiegelBlitz);
  /* Tuerrahmen mit Lampe und Matte */
  const t=F.tuer;
  woRect(g,t[0]-4,t[1],t[2]+8,BODEN-t[1],P.holzDunkel); woRect(g,t[0]-3,t[1]+1,t[2]+6,BODEN-t[1]-1,P.tuerWand);
  woRect(g,t[0]+(t[2]>>1)-3,t[1]-7,6,3,P.gold); woRect(g,t[0]+(t[2]>>1)-1,t[1]-9,2,2,P.holz);   // Lampe ueber der Tuer
  woRect(g,t[0]-4,BODEN+1,t[2]+8,3,P.matte);
  /* Schuhberg */
  for(const [x,dy,c,f] of F.schuhe){
    const y=BODEN-3-dy; woRect(g,x,y,5,3,P[c]); woRect(g,f?x:x+3,y-1,2,2,P[c]); woRect(g,x,y+2,5,1,'#000000aa');
  }
  /* Schluesselbrett */
  woRect(g,F.brettX,F.brettY,10,6,P.holz); woRect(g,F.brettX+1,F.brettY+1,8,4,P.holzDunkel);
  woRect(g,F.brettX+2,F.brettY+4,1,2,P.gold); woRect(g,F.brettX+6,F.brettY+4,1,2,P.chrom);
}
/* ---- Wohnzimmer ---- */
function woWohnzimmer(g){
  const W2=TUNE.ort.wohn;
  W2.poster.forEach(p=>woPoster(g,p));
  woFenster(g,W2.fenster);
  /* Regal mit Buechern, Pflanze, Kerze */
  const r=W2.regal;
  woRect(g,r[0],r[1],r[2],r[3],P.holzDunkel);
  for(let i=0;i<4;i++){
    const y=r[1]+2+i*Math.floor((r[3]-2)/4);
    woRect(g,r[0]+1,y+Math.floor((r[3]-2)/4)-2,r[2]-2,2,P.holz);
    let x=r[0]+2;
    for(let k=0;x<r[0]+r[2]-4;k++){ const bw=2+((k*3+i)%3), bh=6+((k+i*2)%4);
      woRect(g,x,y+Math.floor((r[3]-2)/4)-2-bh,bw,bh,P[W2.buecher[(k+i)%W2.buecher.length]]); x+=bw+(k%4===3?2:0); }
  }
  woRect(g,r[0]+3,r[1]-5,4,5,P.gruenDunkel); woRect(g,r[0]+2,r[1]-8,6,4,P.gruenPflanze);   // Pflanze auf dem Regal
  /* Sofarueckenlehne, grosses Sofa hinter dem kleinen Sofa-Sprite */
  const s=W2.sofa;
  woRect(g,s[0],s[1],s[2],BODEN-s[1]-1,P.sofaRueck); woRect(g,s[0],s[1],s[2],2,P.sofaHell);
  woRect(g,s[0]-3,s[1]+6,4,BODEN-s[1]-6,P.sofaArm); woRect(g,s[0]+s[2]-1,s[1]+6,4,BODEN-s[1]-6,P.sofaArm);
  woRect(g,s[0]+(s[2]>>1),s[1]+3,1,BODEN-s[1]-5,'#00000055');
  woRect(g,s[0]+4,s[1]-2,8,5,P.neon2); woRect(g,s[0]+s[2]-12,s[1]-1,8,4,P.gold);   // Kissen
  /* Fernseher auf der Anrichte */
  const t=W2.tv;
  woRect(g,t[0]-4,W2.boardY,t[2]+8,BODEN-W2.boardY,P.holzDunkel); woRect(g,t[0]-4,W2.boardY,t[2]+8,2,P.holz);
  woRect(g,t[0]+4,W2.boardY+5,10,BODEN-W2.boardY-8,P.holz); woRect(g,t[0]+t[2]-14,W2.boardY+5,10,BODEN-W2.boardY-8,P.holz);
  woRect(g,t[0]+(t[2]>>1)-3,t[1]+t[3]+2,6,W2.boardY-t[1]-t[3]-2,P.tvRahmen);
  woRect(g,t[0]-2,t[1]-2,t[2]+4,t[3]+4,P.tvRahmen);
  woRect(g,t[0],t[1],t[2],t[3],P.tvRasen);          // Fussballbild
  for(let y=t[1];y<t[1]+t[3];y+=6) woRect(g,t[0],y,t[2],3,P.tvRasen2);
  woRect(g,t[0]+(t[2]>>1),t[1],1,t[3],P.tvLinie); woRect(g,t[0]+1,t[1]+4,t[2]-2,1,P.tvLinie); woRect(g,t[0]+1,t[1]+t[3]-5,t[2]-2,1,P.tvLinie);
  woRect(g,t[0]+8,t[1]+8,2,2,P.rot); woRect(g,t[0]+20,t[1]+11,2,2,P.neon2); woRect(g,t[0]+15,t[1]+9,1,1,P.weiss);
  woRect(g,t[0]+3,t[1]+t[3]-3,9,2,'#000000aa'); woRect(g,t[0]+t[2]-12,t[1]+1,10,3,'#000000aa');   // Spielstand
  woRect(g,t[0]+t[2]-2,t[1]+t[3]+3,1,1,P.gruen);   // Standby-LED
  /* Teppich unter dem Tisch (niedrig, leise) */
  const tp=W2.teppich;
  woRect(g,tp[0],tp[1],tp[2],tp[3],P.teppich); woRect(g,tp[0]+2,tp[1]+1,tp[2]-4,1,P.teppichRand); woRect(g,tp[0]+2,tp[1]+tp[3]-2,tp[2]-4,1,P.teppichRand);
  /* Flaschen und Glaeser auf dem Tisch (Tisch-Sprite sitzt bei y=BODEN-6) */
  for(const [x,h2,c] of W2.tischFlaschen){ woRect(g,x,BODEN-6-h2,2,h2,P[c]); woRect(g,x,BODEN-6-h2-2,2,2,P.chrom); woRect(g,x,BODEN-6-h2+1,2,1,'#ffffff55'); }
  woRect(g,W2.glasX,BODEN-9,3,3,P.glas); woRect(g,W2.glasX+1,BODEN-8,1,1,P.gold);
}
/* ---- Kueche ---- */
function woKueche(g){
  const K=TUNE.ort.kueche;
  /* Wandschraenke und Dunstabzug */
  woRect(g,K.schrankX,K.schrankY,K.schrankB,K.schrankH,P.kSchrank); woRect(g,K.schrankX,K.schrankY+K.schrankH,K.schrankB,1,'#00000088');
  for(let x=K.schrankX;x<K.schrankX+K.schrankB;x+=K.schrankT){ woRect(g,x,K.schrankY,1,K.schrankH,'#00000066'); woRect(g,x+K.schrankT-4,K.schrankY+K.schrankH-5,1,3,P.chrom); }
  woRect(g,K.schrankX,K.schrankY,K.schrankB,1,'#ffffff22');
  /* Fenster mit Nachtstadt */
  woFenster(g,K.fenster);
  /* Wanduhr */
  const u=K.uhr;
  woRect(g,u[0]-4,u[1]-4,9,9,P.rahmenGold); woRect(g,u[0]-3,u[1]-3,7,7,P.weiss); woRect(g,u[0],u[1]-2,1,3,P.ink); woRect(g,u[0],u[1],3,1,P.ink);
  /* Kuehlschrank gross (der kleine Kuehlschrank-Sprite steht davor) */
  const f=K.kuehl;
  woRect(g,f[0],f[1],f[2],BODEN-f[1]-1,P.kuehl); woRect(g,f[0],f[1],f[2],1,P.kuehlHell); woRect(g,f[0],f[1]+f[3],f[2],1,'#00000066');
  woRect(g,f[0]+f[2]-4,f[1]+3,1,10,P.chrom); woRect(g,f[0]+f[2]-4,f[1]+f[3]+4,1,10,P.chrom);
  woRect(g,f[0]+f[2],f[1]+2,1,BODEN-f[1]-3,'#00000055');
  /* Magnete und Zettel an der Tuer */
  woRect(g,f[0]+3,f[1]+5,6,7,P.weiss); woRect(g,f[0]+4,f[1]+7,4,1,P.dim); woRect(g,f[0]+4,f[1]+9,3,1,P.dim); woRect(g,f[0]+5,f[1]+4,2,2,P.rot);
  woRect(g,f[0]+4,f[1]+f[3]+4,3,3,P.neon); woRect(g,f[0]+9,f[1]+f[3]+8,3,3,P.gold);
  /* Arbeitsplatte mit Unterschraenken */
  const a=K.platte;
  woRect(g,a[0],a[1],a[2],BODEN-a[1]-1,P.kUnter);
  for(let x=a[0];x<a[0]+a[2];x+=K.unterT){ woRect(g,x,a[1]+4,1,BODEN-a[1]-5,'#00000066'); woRect(g,x+K.unterT-5,a[1]+7,3,1,P.chrom); }
  woRect(g,a[0],a[1],a[2],3,P.kPlatte); woRect(g,a[0],a[1],a[2],1,P.kPlatteHell);
  /* Spritzschutz-Fliesen zwischen Platte und Schrank */
  /* Pizzakarton (flach, liegt auf der Platte) */
  const p=K.pizza;
  woRect(g,p[0],a[1]-4,p[1],4,P.karton); woRect(g,p[0],a[1]-4,p[1],1,P.kartonHell); woRect(g,p[0],a[1]-1,p[1],1,'#00000055');
  textTo(g,'PIZZA',p[0]+((p[1]-19)>>1),a[1]-3,P.rot,1);
  woRect(g,p[0]+4,a[1]-7,p[1]-8,3,P.karton2); woRect(g,p[0]+4,a[1]-7,p[1]-8,1,P.kartonHell);   // zweiter Karton obendrauf, schief
  /* Flaschen und Dosen auf der Platte */
  for(const [x,h2,c] of K.flaschen){ woRect(g,x,a[1]-h2,3,h2,P[c]); woRect(g,x+1,a[1]-h2-2,1,2,P[c]); woRect(g,x,a[1]-h2+2,3,1,'#ffffff44'); }
  /* Pfandkiste mit leeren Flaschen am Boden */
  const k=K.kiste;
  woRect(g,k[0],BODEN-k[2],k[1],k[2]-1,P.kiste); woRect(g,k[0],BODEN-k[2],k[1],1,'#ffffff33');
  for(let x=k[0]+1;x<k[0]+k[1]-2;x+=3){ woRect(g,x,BODEN-k[2]-5,2,5,x%2?P.flGruen:P.flBraun); woRect(g,x,BODEN-k[2]-6,2,1,P.chrom); }
}
/* ---- Moritz' Zimmer ---- */
function woMoritz(g){
  const M=TUNE.ort.moritz;
  M.poster.forEach(p=>woPoster(g,p));
  /* Schal ueber der Tuer zum Flur-Ende: Vereinsfarben */
  for(let x=M.schalX;x<M.schalX+M.schalB;x++){ woRect(g,x,M.schalY+Math.round(2*Math.sin((x-M.schalX)/M.schalB*Math.PI)),1,3,(x>>2)%2?P.weiss:P.blauTrikot); }
  /* Bettkopfteil */
  const b=M.bett;
  woRect(g,b[0],b[1],b[2],BODEN-b[1]-1,P.holzDunkel); woRect(g,b[0]+1,b[1]+1,b[2]-2,3,P.holz);
  woRect(g,b[0]+3,b[1]+14,b[2]-6,BODEN-b[1]-15,P.kissenBlau); woRect(g,b[0]+3,b[1]+14,b[2]-6,1,'#ffffff44');
  /* Schreibtischlampe und Schrank */
  const s=M.schrank;
  woRect(g,s[0],s[1],s[2],BODEN-s[1]-1,P.holzDunkel); woRect(g,s[0]+1,s[1]+1,(s[2]>>1)-1,BODEN-s[1]-3,P.holz); woRect(g,s[0]+(s[2]>>1)+1,s[1]+1,(s[2]>>1)-2,BODEN-s[1]-3,P.holz);
  woRect(g,s[0]+(s[2]>>1)-3,s[1]+30,1,5,P.gold); woRect(g,s[0]+(s[2]>>1)+2,s[1]+30,1,5,P.gold);
  /* Regalwand hinter dem Regal-Sprite */
  const r=M.regal;
  woRect(g,r[0],r[1],r[2],BODEN-r[1]-1,P.holzDunkel);
  for(let i=0;i<5;i++){ const y=r[1]+4+i*14;
    woRect(g,r[0]+1,y+10,r[2]-2,2,P.holz);
    for(let k=0,x=r[0]+2;x<r[0]+r[2]-3;k++){ const bw=2+(k+i)%3; woRect(g,x,y+10-(5+(k*2+i)%4),bw,5+(k*2+i)%4,P[M.buecher[(k+i)%M.buecher.length]]); x+=bw; } }
  /* Fenster */
  woFenster(g,M.fenster);
  /* Teppich */
  woRect(g,M.teppich[0],M.teppich[1],M.teppich[2],M.teppich[3],P.teppichBlau); woRect(g,M.teppich[0]+2,M.teppich[1]+1,M.teppich[2]-4,1,P.kissenBlau);
}
/* ---- Bad ---- */
function woBad(g){
  const B=TUNE.ort.bad;
  /* Duschvorhang an der Stange */
  const d=B.dusche;
  woRect(g,d[0]-2,d[1]-2,d[2]+4,2,P.chrom);
  for(let x=d[0];x<d[0]+d[2];x+=4){ woRect(g,x,d[1],3,d[3],(x>>2)%2?P.duschA:P.duschB); woRect(g,x,d[1]+d[3]-1,3,1,'#00000055'); woRect(g,x+1,d[1]-3,1,3,P.chrom); }
  /* Spiegel, Waschbecken und Handtuch */
  const s=B.spiegel;
  woRect(g,s[0]-2,s[1]-2,s[2]+4,s[3]+4,P.chrom); woRect(g,s[0],s[1],s[2],s[3],P.spiegelGlas);
  woRect(g,s[0]+3,s[1]+2,2,s[3]-8,P.spiegelBlitz); woRect(g,s[0]+7,s[1]+2,1,s[3]-14,P.spiegelBlitz);
  woRect(g,s[0]+2,s[1]+s[3]+3,s[2]-4,2,P.chrom);
  const w=B.becken;
  woRect(g,w[0],w[1],w[2],10,P.weiss); woRect(g,w[0]+2,w[1]+10,w[2]-4,4,P.hellgrau); woRect(g,w[0],w[1],w[2],1,P.chrom);
  woRect(g,w[0]+(w[2]>>1)-1,w[1]-4,2,4,P.chrom);
  woRect(g,B.handtuchX,B.handtuchY,2,2,P.chrom); woRect(g,B.handtuchX-2,B.handtuchY+2,8,12,P.neon); woRect(g,B.handtuchX-2,B.handtuchY+2,8,2,'#ffffff44');
  /* Wc-Ecke: Toilettenpapier */
  woRect(g,B.papierX,B.papierY,4,4,P.weiss);
  /* Fussmatte */
  woRect(g,B.matteX,BODEN+2,B.matteB,3,P.matteBad);
}
/* ---- Balkon ---- */
function woBalkon(g,o){
  const B=TUNE.ort.balkon, b=o.bis-o.von;
  woRect(g,o.von,20,b,BODEN-20,P.nachtHimmel); woRect(g,o.von,70,b,BODEN-70,P.nachtHimmel2); woRect(g,o.von,100,b,BODEN-100,P.nachtDunst);
  const rnd=woZufall(B.seed);
  for(let i=0;i<B.sterne;i++){ woRect(g,o.von+2+Math.floor(rnd()*(b-4)),22+Math.floor(rnd()*60),1,1,i%4===0?'#ffffffaa':'#ffffff44'); }
  woRect(g,o.von+B.mondX,B.mondY,7,7,P.mond); woRect(g,o.von+B.mondX+1,B.mondY-1,5,9,P.mond); woRect(g,o.von+B.mondX-1,B.mondY+1,9,5,P.mond);
  woRect(g,o.von+B.mondX+4,B.mondY+1,3,5,P.nachtHimmel);   // Sichel
  /* Haeuser dahinter in zwei Reihen */
  for(const [reihe,hmax,col] of B.skyline){
    for(let x=0;x<b;){ const bw=7+Math.floor(rnd()*9), bh=10+Math.floor(rnd()*hmax), w2=Math.min(bw,b-x);
      woRect(g,o.von+x,BODEN-bh-reihe,w2,bh+reihe,P[col]);
      for(let wy=BODEN-bh-reihe+3;wy<BODEN-26;wy+=4) for(let wx=o.von+x+2;wx<o.von+x+w2-2;wx+=3)
        if(rnd()<B.licht) woRect(g,wx,wy,1,2,rnd()<.2?P.neon2:P.fensterGelb);
      x+=bw+1+Math.floor(rnd()*3); }
  }
  /* Gelaender und Pflanzkasten */
  woRect(g,o.von,BODEN-26,b,2,P.gelaender);
  for(let x=o.von;x<o.bis;x+=8) woRect(g,x,BODEN-24,2,24,P.gelaender);
  woRect(g,o.von,BODEN-14,b,1,P.gelaender);
  woRect(g,o.von+B.kastenX,BODEN-12,B.kastenB,6,P.holzDunkel); woRect(g,o.von+B.kastenX,BODEN-12,B.kastenB,1,P.holz);
  for(let x=o.von+B.kastenX;x<o.von+B.kastenX+B.kastenB-2;x+=3) woRect(g,x,BODEN-17-(x%5),2,5+(x%5),P.gruenPflanze);
  woRect(g,o.von,BODEN-27,b,1,'#ffffff18');
  /* Lichterkette am Gelaender, warm */
  for(let x=o.von+4;x<o.bis-3;x+=B.lichtAbst){ woRect(g,x,B.lichtY+((x>>3)%2),2,2,x%3?P.gold:P.neon); }
}

/* Alles in ein Bild */
function malWohnung(g){
  for(const o of ORTE){
    if(o.name==='BALKON'){ woBalkon(g,o); woBoden(g,o); continue; }
    woWand(g,o); woBoden(g,o);
  }
  woFlur(g); woWohnzimmer(g); woKueche(g); woMoritz(g); woBad(g);
  woKette(g);
}
/* Lichtschimmer: Lichterkette (Punkt fuer Punkt), Fernseher, Partylicht - gebacken, nur Alpha bewegt sich */
function malKetteGlow(g){
  for(const [x,y,c] of woKettePunkte()){
    const gr=g.createRadialGradient(x,y,1,x,y,TUNE.ort.kette.glowR), farbe=P[c];
    gr.addColorStop(0,farbe+'cc'); gr.addColorStop(1,farbe+'00');
    g.fillStyle=gr; g.fillRect(x-TUNE.ort.kette.glowR,y-TUNE.ort.kette.glowR,TUNE.ort.kette.glowR*2,TUNE.ort.kette.glowR*2);
  }
}
function zeichneLicht(){
  const O=TUNE.ort, ruhig=FX.ruhig();
  /* Lichterkette: sanftes Atmen, ueber FX.hz gedeckelt */
  const atem=ruhig?.5:Math.sin(S.t*FX.hz(O.kette.hz)*6.283)*.5+.5;
  ctx.globalAlpha=O.kette.glowA+atem*O.kette.glowAtem;
  ctx.drawImage(verlauf('kettenglow',LEVEL_B,60,malKetteGlow),0,0);
  /* Fernseher: kuehles Licht auf Wand und Sofa */
  const tv=O.wohn.tv, a=ruhig?.5:Math.sin(S.t*FX.hz(O.tvHz)*6.283)*.5+.5;
  ctx.globalAlpha=O.tvA+a*O.tvAtem;
  ctx.drawImage(verlauf('tvlicht',130,100,g=>{
    const gr=g.createRadialGradient(65,28,3,65,28,64);
    gr.addColorStop(0,'rgba(120,255,200,1)'); gr.addColorStop(1,'rgba(60,200,255,0)');
    g.fillStyle=gr; g.fillRect(0,0,130,100); }),tv[0]+(tv[2]>>1)-65,tv[1]+(tv[3]>>1)-28);
  /* Partylicht im Wohnzimmer (wie zuvor, aber leiser und gedeckelt) */
  const puls=ruhig?.5:(Math.sin(S.t*FX.hz(O.partyHz)*6.283)*.5+.5);
  ctx.globalAlpha=O.partyA+puls*O.partyAtem;
  ctx.drawImage(verlauf('partylicht',200,120,g=>{
    const gr=g.createRadialGradient(100,20,4,100,20,100);
    gr.addColorStop(0,'rgba(255,60,180,1)'); gr.addColorStop(1,'rgba(255,60,180,0)');
    g.fillStyle=gr; g.fillRect(0,0,200,120); }),160,26);
  ctx.globalAlpha=1;
}

function zeichneWohnung(){
  const kx=Math.round(S.kamX);
  ctx.save(); ctx.translate(-kx,0);

  /* Die ganze Wohnung ist ein vorgezeichnetes Bild (malWohnung); nur Namen, Tuer und Licht kommen je Bild. */
  ctx.drawImage(verlauf('wohnung',LEVEL_B,H,malWohnung),0,0);
  for(const o of ORTE) text(o.name,o.nameX||o.von+6,TUNE.raumNameY,'#ffffff22');
  /* Wohnungstuer im Flur */
  sprite(SPR.tuer,34,BODEN-12);
  text('RAUS',34+4-textW('RAUS')/2,BODEN-20,alleFertig()?P.gold:P.dim);
  zeichneLicht();

  /* Dinge */
  const taste=aktionsMarke();
  for(const d of DINGE){
    let y;
    if(d.eigen){ zeichneFund(d); y=d.markY+9; }
    else {
      const rows=SPR[d.moebel]; if(!rows) continue;
      y=d.hoch?BODEN-40:BODEN-rows.length;
      outline(rows,d.x,y,1,.5); sprite(rows,d.x,y);
    }
    const nah=Math.abs(d.x+6-S.x)<TUNE.reichweite&&S.modus==='spiel'&&!S.reden;
    if(nah&&Math.floor(S.t*4)%2===0){
      const fertig=d.art==='kartons'?S.kartons:d.art==='pinnwand'?MOMENT.hat(2)
                  :d.art==='anlage'?!!S.erledigt.musik:d.art==='kuehl'?(!!S.inventar.dose||!!S.erledigt.schlaefer):S.durchsucht[d.art];
      const t=fertig?'OK':taste;
      text(t,d.x+6-textW(t)/2,y-9,fertig?P.dunkel:P.gold);
    }
  }

  /* Leute und Spieler nach Tiefe sortiert - wer weiter hinten steht,
     wird zuerst gezeichnet und damit verdeckt. */
  const inTiefe=[];
  for(const l of LEUTE){
    inTiefe.push({t:l.t||0.5, mal:()=>{
      const rows=SPR[l.spr]||SPR.steh;
      const fuss=bodenY(l.t||0.5);
      const y=l.liegt?fuss-8:fuss-rows.length;
      ctx.globalAlpha=.24; ctx.fillStyle='#000';
      ctx.fillRect(Math.round(l.x-3),Math.round(fuss),7,1); ctx.globalAlpha=1;
      outline(rows,l.x-3,y,1,.55);
      sprite(rows,l.x-3,y);
      const erledigt = l.id==='max' || S.erledigt[l.id==='moritz'?'ausweis':l.id];
      text(l.name,l.x+3-textW(l.name)/2,y-16,erledigt?P.gruen:P.dim);
      if(erledigt) text('OK',l.x+3-textW('OK')/2,y-9,P.gruen);
      else {
        const nah=Math.abs(l.x-S.x)<TUNE.reichweite
                 &&tiefeNah(l.t||0.5,S.tiefe)
                 &&S.modus==='spiel'&&!S.reden;
        if(nah&&Math.floor(S.t*4)%2===0) text(taste,l.x+2,y-9,P.gold);
      }
    }});
  }

  /* Der Kracher */
  if(S.gegner){
    const g=S.gegner;
    const rows = g.zustand==='schlag'?SPR.kracherAus:SPR.kracher;
    const blinkt = g.zustand==='wind'&&Math.floor(S.t*FX.hz(8)*2)%2===0;
    outline(rows,g.x,BODEN-rows.length,1,.6);
    sprite(rows,g.x,BODEN-rows.length,1,blinkt?'#ffffff':null);
    if(g.zustand==='wind'){
      if(Math.floor(S.t*FX.hz(3)*2)%2===0) text('!',g.x+3,BODEN-rows.length-9,P.rot);
      const f=1-g.t/windupJetzt(), bw=18;
      ctx.fillStyle='#000a'; ctx.fillRect(g.x-3,BODEN-rows.length-6,bw+2,4);
      ctx.fillStyle=P.rot; ctx.fillRect(g.x-2,BODEN-rows.length-5,Math.round(bw*f),2);
    }
    /* Lebensbalken */
    const bw=40, bx=Math.round(S.kamX)+W/2-bw/2;
    ctx.fillStyle='#000a'; ctx.fillRect(bx-1,25,bw+2,6);
    ctx.fillStyle=P.rot; ctx.fillRect(bx,26,Math.round(bw*g.hp/TUNE.gegnerTreffer),4);
  }

  /* Spieler - kommt in dieselbe Liste, damit die Tiefe stimmt */
  inTiefe.push({t:S.tiefe, mal:()=>{
    let rows;
    if(S.suchT>0) rows=SPR.suchen;
    else if(S.modus==='kampf'&&S.gegner&&S.gegner.zustand==='getroffen') rows=SPR.konter;
    else if(!S.amBoden) rows=S.vy<0?SPR.sprung:SPR.fall;
    else if(tempo2D(S.vx,S.vt)>12) rows=SPR.geh[Math.floor(S.gehPhase)%4];
    else rows=SPR.steh;
    /* S.y traegt die Sprunghoehe, die Tiefe verschiebt zusaetzlich. */
    const versatz=BODEN-bodenY(S.tiefe);
    const y=S.y-versatz-rows.length;
    ctx.globalAlpha=.28; ctx.fillStyle='#000';
    ctx.fillRect(Math.round(S.x-3),Math.round(bodenY(S.tiefe)),7,1); ctx.globalAlpha=1;
    outline(rows,S.x-3,y,1,.6);
    if(S.blick<0) spriteFlip(rows,S.x-3,y); else sprite(rows,S.x-3,y);
  }});
  zeichneNachTiefe(inTiefe);

  ctx.restore();

  /* Vignette, staerker mit steigendem Pegel */
  const p=S.pegel/100;
  ctx.globalAlpha=Math.min(1,.5+p*.4);
  ctx.drawImage(verlauf('vig',W,H,g=>{
    const gr=g.createRadialGradient(W/2,H*.55,44,W/2,H*.55,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.globalAlpha=1;
}

/* Pinnwand (mit Polaroid) und die zwei Kartons in Moritz' Zimmer. */
function zeichneFund(d){
  if(d.art==='pinnwand'){
    const x=d.x-7, y=72;
    ctx.fillStyle='#0d0a14'; ctx.fillRect(x-1,y-1,28,18);
    ctx.fillStyle='#6b4a32'; ctx.fillRect(x,y,26,16);
    ctx.fillStyle='#f2f0ff'; ctx.fillRect(x+16,y+3,6,5);
    ctx.fillStyle='#ffd447'; ctx.fillRect(x+17,y+10,5,4);
    ctx.fillStyle=P.rot; ctx.fillRect(x+18,y+4,1,1);
    MOMENT.zeichneFund(x+4,y+4,2);
  } else {
    const x=d.x;
    ctx.fillStyle='#0d0a14'; ctx.fillRect(x-1,BODEN-10,12,10); ctx.fillRect(x+8,BODEN-7,11,7);
    ctx.fillStyle='#7a5a3a'; ctx.fillRect(x,BODEN-9,10,9);
    ctx.fillStyle='#8f6e48'; ctx.fillRect(x+9,BODEN-6,9,6);
    ctx.fillStyle='#a88660'; ctx.fillRect(x,BODEN-9,10,1); ctx.fillRect(x+9,BODEN-6,9,1);
    ctx.fillStyle='#c9b48c'; ctx.fillRect(x+4,BODEN-9,2,9);
  }
}

/* ---- HUD ---- */
function hud(){
  /* Der Ausholbalken aus nacht/hud.js. Der Gegner hier ist keine Figur aus
     nacht/kampf.js - sein Zustand heisst 'wind' - deshalb ein kleiner
     Uebersetzer auf die Felder, die der Balken liest. */
  if(S.modus==='kampf'&&S.gegner&&S.gegner.zustand==='wind'){
    zeichneAusholbalken({ zustand:'ausholen', zT:S.gegner.t,
      ausholenDauer:windupJetzt(), fensterAnteil:TUNE.konterFenster },
      S.gegner.verpasst?'ZU FRUEH':'ER HOLT AUS', 30);
  }
  /* Herzen */
  for(let i=0;i<lebenMax();i++){
    const x=6+i*7,y=6, voll=i<S.hp;
    if(!voll){ ctx.fillStyle='#2a2440'; ctx.fillRect(x,y,5,4); ctx.fillRect(x+1,y+4,3,1); continue; }
    ctx.fillStyle=(S.hp===1&&Math.floor(S.t*FX.hz(3)*2)%2===0)?P.weiss:P.rot;
    ctx.fillRect(x,y,2,3); ctx.fillRect(x+3,y,2,3); ctx.fillRect(x+1,y+2,3,2); ctx.fillRect(x+2,y+4,1,1);
  }
  /* Uhr */
  const std=Math.floor(S.minute/60)%24, min=Math.floor(S.minute%60);
  const uhr=std+':'+String(min).padStart(2,'0');
  const knapp=S.minute>=TUNE.endMinute-12;
  text(uhr,W-textW(uhr)-6,6,knapp&&Math.floor(S.t*4)%2===0?P.rot:(knapp?P.gold:P.dim));

  /* Pegel */
  const bw=64,bx=(W-bw)/2,by=6, p=S.pegel/100;
  ctx.fillStyle='#000a'; ctx.fillRect(bx-2,by-2,bw+4,8);
  ctx.fillStyle='#2a2440'; ctx.fillRect(bx,by,bw,4);
  ctx.fillStyle=p<.35?P.neon2:p<.7?P.gold:P.rot;
  ctx.fillRect(bx,by,Math.round(bw*p),4);
  /* Mut-Marke */
  ctx.fillStyle=P.gruen; ctx.fillRect(bx+Math.round(bw*TUNE.mutAb/100),by-1,1,6);
  /* PEGEL rechts neben dem Balken (Mitte der Balkenhoehe), MUT eigene Zeile darunter an der Marke: die
     beiden Woerter beruehren sich nicht mehr (vorher y=12 und y=18 direkt uebereinander, PEGEL in dunkelgrau). */
  text('PEGEL',bx+bw+5,by,P.dim);
  text('MUT',bx+Math.round(bw*TUNE.mutAb/100)-5,by+8,P.gruen);

  /* Aufgabenliste. Erledigte werden durchgestrichen: die Linie waechst in
     TUNE.durchstrichSek. Versteckte stehen als ??? bis man sie erledigt. */
  let y=22;
  /* Unterlage hinter der Liste: die Wand dahinter ist jetzt bunt, die Schrift muss lesbar bleiben. */
  { let bm=0; for(const a of alleAufgaben()){ const n=(VERSTECKT.includes(a)&&!S.erledigt[a.id])?3:a.text.length; bm=Math.max(bm,n*4-1); }
    ctx.fillStyle=P.listeGrund+'b0'; ctx.fillRect(2,y-3,bm+18,alleAufgaben().length*7+4); }
  for(const a of alleAufgaben()){
    const versteckt=VERSTECKT.includes(a);
    const ok=!!S.erledigt[a.id];
    const name=(versteckt&&!ok)?'???':a.text;
    text(ok?'X':(versteckt?'?':'-'),6,y,ok?P.gruen:P.dunkel);
    text(name,14,y,ok?P.dunkel:(versteckt?P.dim:P.weiss));
    if(S.striche[a.id]!==undefined){
      const f=Math.min(1,S.striche[a.id]/TUNE.durchstrichSek);
      ctx.fillStyle=P.dunkel; ctx.fillRect(14,y+2,Math.round(textW(name)*f),1);
    }
    y+=7;
  }
  if(alleFertig()&&Math.floor(S.t*2)%2===0) textC('ALLE BEREIT - RAUS AUS DER WOHNUNG',H-42,P.gold);

  /* Das Glas beim Einschenken: gruen die Zone, gold der Fuellstand, rot wenn es ueberlaeuft */
  if(S.schenk){
    const bw=60, bx=Math.round((W-bw)/2), by=H-62, f=S.schenk.f;
    const [lo,hi]=TUNE.schenkZone;
    ctx.fillStyle='#000a'; ctx.fillRect(bx-2,by-2,bw+4,7);
    ctx.fillStyle=P.dunkel; ctx.fillRect(bx,by,bw,3);
    ctx.fillStyle=P.gruen; ctx.fillRect(bx+Math.round(bw*lo),by,Math.round(bw*(hi-lo)),3);
    ctx.fillStyle=f>hi?P.rot:P.gold; ctx.fillRect(bx,by,Math.round(bw*f),3);
    text('GLAS',bx+(bw-textW('GLAS'))/2,by-7,P.dim);
  }

  /* Inventar */
  let ix=W-30;
  if(S.inventar.jacke){ sprite(SPR.jacke,ix,16); ix-=12; }
  if(S.inventar.ausweis){ sprite(SPR.ausweis,ix,16); ix-=12; }
  if(S.inventar.dose){ sprite(SPR.dose,ix,16); ix-=10; }

  if(S.meldungT>0){ ctx.globalAlpha=Math.min(1,S.meldungT*2);
    textGlowC(S.meldung,H-30,P.weiss,1); ctx.globalAlpha=1; }
  if(S.hinweisT>0){ ctx.globalAlpha=Math.min(1,S.hinweisT);
    textGlowC(S.hinweis,H-20,P.gold,1); ctx.globalAlpha=1; }

  /* Gespraech */
  if(S.reden){
    const p2=S.reden;
    ctx.fillStyle='#000000cc'; ctx.fillRect(0,H-44,W,44);
    ctx.fillStyle=P.neon; ctx.fillRect(0,H-44,W,1);
    text(p2.name,8,H-38,P.neon2);
    const zeile=p2._zeilen[S.redeZeile]||'';
    textC(zeile,H-24,P.weiss);
    if(Math.floor(S.t*2)%2===0){ const w=IS_TOUCH?'TIPPEN':'E'; text(w,W-textW(w)-6,H-12,P.dunkel); }
  }
}

/* ---- Bildschirme ---- */
function titelbild(){
  ctx.fillStyle='#08060f'; ctx.fillRect(0,0,W,H);
  for(let i=0;i<44;i++){ ctx.fillStyle=i%6===0?'#2a2440':'#151020';
    ctx.fillRect((i*83)%W,(i*47)%H,1,1); }
  textGlowC('BEI MORITZ',22,P.neon,3);
  textC('LEVEL 2 - VORGLUEHEN',44,P.dim);
  const zeilen=['DER BUS FAEHRT UM 22:00','VIER LEUTE. KEINER WILL LOS.','MACH SIE FERTIG.'];
  zeilen.forEach((z,i)=>textC(z,66+i*10,i===2?P.gold:P.weiss));
  /* Kein SPRUNG/LEER hier: Springen und Tiefe (W/S) haben in dieser flachen
     Wohnung keine Wirkung (TIEFE_PRO_SEITE['level2.html']=false, keine
     Hindernisse) - beigebracht wurde eine Taste, die nichts tut. */
  const st=IS_TOUCH?[['STICK','LAUFEN'],['KNOPF','REDEN, SUCHEN, SCHENKEN']]
                   :[['A D','LAUFEN'],['E','REDEN, SUCHEN, SCHENKEN']];
  st.forEach((z,i)=>{ text(z[0],70,108+i*9,P.gold); text(z[1],104,108+i*9,P.dim); });
  const crew=ladeCrew();
  if(crew.length) textC('DABEI: '+crew.join(', '),140,P.neon2);
  if(Math.floor(S.t*1.6)%2===0) textGlowC(IS_TOUCH?'TIPPEN ZUM START':'LEERTASTE ODER E',H-19,P.weiss,1);
  if(!IS_TOUCH){
    const a='TASTE 1    LEVEL 1 - DIE SCHULE';
    const b='LEERTASTE  LEVEL 2 - BEI MORITZ';
    text(a,(W-textW(a))/2,H-11,P.dunkel);
    text(b,(W-textW(b))/2,H-5,P.neon2);
  }
}
function zeichneIntro(){
  ctx.fillStyle='#0a0812'; ctx.fillRect(0,0,W,H);
  const m=Math.round(W/2);
  ctx.fillStyle='#241a2c'; ctx.fillRect(0,30,W,100);
  ctx.fillStyle='#1d1727'; ctx.fillRect(0,130,W,H-130);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,130,W,1);
  /* Partylicht */
  const puls=(Math.sin(S.t*5)*.5+.5);
  ctx.globalAlpha=.14+puls*.12;
  ctx.drawImage(verlauf('introlicht',220,110,g=>{
    const gr=g.createRadialGradient(110,14,4,110,14,96);
    gr.addColorStop(0,'rgba(255,60,180,1)'); gr.addColorStop(1,'rgba(255,60,180,0)');
    g.fillStyle=gr; g.fillRect(0,0,220,110); }),m-110,30);
  ctx.globalAlpha=1;
  sprite(SPR.sofa,m-60,124);
  sprite(SPR.schlaefer,m-52,122);
  sprite(SPR.steh,m+20,130-13);
  sprite(SPR.moritz,m+46,130-15);
  ctx.drawImage(verlauf('introvig',W,H,g=>{
    const gr=g.createRadialGradient(m,80,40,m,80,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.82)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.fillStyle='#000000cc'; ctx.fillRect(0,H-38,W,38);
  ctx.fillStyle=P.neon; ctx.fillRect(0,H-38,W,1);
  if(S.szene<INTRO.length) textC(INTRO[S.szene].txt,H-24,P.weiss);
  if(Math.floor(S.t*2)%2===0){ const w=IS_TOUCH?'TIPPEN  WEITER':'E  WEITER'; text(w,W-textW(w)-6,H-10,P.dunkel); }
  zeichneUeberspringen(S.skipT,INTRO_SKIP);
}
function bildschirme(){
  if(S.modus==='pause'){
    ctx.fillStyle='#000000bb'; ctx.fillRect(0,0,W,H);
    textGlowC('PAUSE',76,P.weiss,3); textC(IS_TOUCH?'TIPPEN ZUM WEITERSPIELEN':'P ZUM WEITERSPIELEN',100,P.dim);
  }
  if(S.modus==='cutscene'){
    ctx.fillStyle='#000000aa'; ctx.fillRect(0,H-40,W,40);
    ctx.fillStyle=P.neon; ctx.fillRect(0,H-40,W,1);
    const s=SZENEN[S.szene];
    if(s&&s.txt){ if(s.txt.includes('|')) zeichneKarte(s.txt,H-33,P.weiss,1); else textC(s.txt,H-26,P.weiss); }
    if(Math.floor(S.t*2)%2===0){ const h=IS_TOUCH?'HALTEN ZUM UEBERSPRINGEN':'E HALTEN ZUM UEBERSPRINGEN'; text(h,W-textW(h)-6,H-10,P.dunkel); }
  }
  if(S.modus==='ende'){
    ctx.fillStyle='#000000dd'; ctx.fillRect(0,0,W,H);
    if(S.gewonnen){
      textGlowC('LEVEL 2 GESCHAFFT',34,P.gold,2);
      textC('IHR SEID DRAUSSEN. GERADE NOCH.',56,P.weiss);
      const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
      textC('ZEIT  '+min+':'+String(sek).padStart(2,'0'),74,S.neueBestzeit?P.gold:P.dim);
      if(S.neueBestzeit) textC('NEUE BESTZEIT',84,P.gold);
      textC('PEGEL  '+Math.round(S.pegel)+'   MUT '+S.mut,96,P.dim);
      const crew=ladeCrew();
      if(crew.length) textC('DABEI: '+crew.join(', '),110,P.neon2);
      if(Math.floor(S.t*2)%2===0) textGlowC(IS_TOUCH?'TIPPEN  WEITER ZU LEVEL 3':'E  WEITER ZU LEVEL 3',134,P.gruen,1);
    } else {
      textGlowC('VERPASST',48,P.rot,3);
      textC(S.faenger||'',74,P.weiss);
      if(S.kampfVerloren) textC(tasteText('E: NOCHMAL AN DER TUER','TIPPEN: NOCHMAL AN DER TUER'),96,P.gold);
    }
    if(!S.gewonnen&&Math.floor(S.t*2)%2===0) textC(tasteText('LEERTASTE: GANZ VON VORN','ODER: VON VORN'),H-18,P.gold);
  }
}

/* ==========================================================================
   SCHLEIFE
   ========================================================================== */


starteSchleife();
