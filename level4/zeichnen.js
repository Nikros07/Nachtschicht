/* ============================================================================
   NACHTSCHICHT - LEVEL 4: DIE SCHLANGE - level4/zeichnen.js
   Zeichnen: Kulisse (Ort, Wartende), draw, Arena, HUD, Bildschirme - und am Ende starteSchleife().
   Teil von level4.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Muss als LETZTE Level-Datei geladen werden: starteSchleife() startet das Spiel, update/draw muessen dann alle da sein.
   ========================================================================== */

const _warteRows=new Map();
function warteRows(typ,jk,hr,handy){
  const k=typ+jk+hr+(handy?1:0); let r=_warteRows.get(k);
  if(!r){
    const ers=z=>z.replace(/J/g,jk);
    const kopf=['..HHH..','.HSSSH.','.SSSSS.','..SSS..'].map(z=>z.replace(/H/g,hr));
    const kb=WARTE_KOERPER[typ], mach=rows=>rows.map((z,i)=>{ z=ers(z);
      /* Handy: der Arm hebt sich vors Gesicht, ein helles Pixel darunter */
      return handy&&i===1?'.'+jk+jk+jk+'SL':z; });
    r={kopf, a:mach(kb.a), b:mach(kb.b)};
    _warteRows.set(k,r);
  }
  return r;
}
function ortLinie(g,x0,y0,x1,y1,col){
  g.fillStyle=col; const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;
  for(let i=0;i<=n;i++) g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1);
}
/* Statischer Hintergrund: Himmel, Skyline, Fassade, Tuer, Plakate, Laterne, Gehweg. Einmal gebacken. */
function malOrtHinten(g){
  const O=TUNE.ort, WF=WAND_FUSS;
  g.fillStyle=P.himmel; g.fillRect(0,0,W,O.himmelBis);
  for(let i=0;i<40;i++){ g.fillStyle=i%5===0?'#ffffff44':'#ffffff1c'; g.fillRect((i*57)%W,4+(i*31)%(O.himmelBis-8),1,1); }
  O.skyline.forEach(([x,w,h],i)=>{ g.fillStyle=P.skyline; g.fillRect(x,O.himmelBis-h,w,h);
    for(let fy=O.himmelBis-h+2;fy<O.himmelBis-2;fy+=4) for(let fx=x+1;fx<x+w-1;fx+=3)
      if((fx*7+fy*3+i)%5<2){ g.fillStyle=P.skylineFenster; g.fillRect(fx,fy,1,2); } });
  /* Wand mit versetzten Ziegeln */
  g.fillStyle=P.wand; g.fillRect(0,O.himmelBis,W,WF-O.himmelBis);
  for(let r=0,y=O.himmelBis+3;y<WF;r++,y+=O.ziegelH){
    g.fillStyle=P.fuge; g.fillRect(0,y,W,1);
    for(let c=0,x=(r%2)*(O.ziegelB>>1);x<W+O.ziegelB;c++,x+=O.ziegelB){
      g.fillStyle=P.fuge; g.fillRect(x,y+1,1,O.ziegelH-1);
      if((r*3+c*5)%4===0){ g.fillStyle=P.wandHell; g.fillRect(x+1,y+1,O.ziegelB-1,O.ziegelH-1); } }
  }
  g.fillStyle=P.gesims; g.fillRect(0,O.himmelBis,W,3);
  g.fillStyle=P.skyline; g.fillRect(0,O.himmelBis+3,W,1);
  /* Fenster */
  O.fenster.forEach(([x,y])=>{ g.fillStyle=P.tuerRahmen; g.fillRect(x-1,y-1,12,14);
    g.fillStyle=P.fensterLicht; g.fillRect(x,y,10,12);
    g.fillStyle=P.tuerRahmen; g.fillRect(x+4,y,1,12); g.fillRect(x,y+5,10,1); });
  /* Plakate und Graffiti */
  O.plakate.forEach(([x,y,wort,col])=>{ const w=wort.length*4+3;
    g.fillStyle='#e8e4f4'; g.fillRect(x,y,w,20); g.fillStyle='#0d0a18'; g.fillRect(x+1,y+1,w-2,18);
    g.fillStyle=col; g.fillRect(x+1,y+1,w-2,3); textTo(g,wort,x+2,y+8,col,1);
    g.fillStyle=P.dim; g.fillRect(x+2,y+15,w-4,1); g.fillRect(x+2,y+17,(w-4)>>1,1); });
  O.graffiti.forEach(([x,y,col])=>{ g.globalAlpha=.6;
    [[0,6,4,0],[4,0,8,8],[8,8,13,1],[13,1,17,9],[17,9,22,3]].forEach(l=>ortLinie(g,x+l[0],y+l[1],x+l[2],y+l[3],col));
    ortLinie(g,x,y+11,x+22,y+12,col); g.globalAlpha=1; });
  /* Tuer: Rahmen, Vordach, Innenlicht, Stufen */
  const tx=O.tuerX, ty=WF-O.tuerH;
  g.fillStyle=P.tuerRahmen; g.fillRect(tx-3,ty-5,O.tuerB+6,O.tuerH+5);
  g.fillStyle=P.gesims; g.fillRect(tx-6,ty-8,O.tuerB+12,4);
  g.fillStyle=P.laterne; g.fillRect(tx-4,ty-4,2,1); g.fillRect(tx+O.tuerB+2,ty-4,2,1);
  g.fillStyle=P.tuerInnen; g.fillRect(tx,ty,O.tuerB,O.tuerH);
  g.fillStyle=P.neon; g.globalAlpha=.35; g.fillRect(tx+2,ty+2,O.tuerB-4,O.tuerH-2); g.globalAlpha=1;
  g.fillStyle=P.tuerLicht; g.fillRect(tx+(O.tuerB>>1)-1,ty+2,2,O.tuerH-2);   // Spalt, durch den der Bass kommt
  g.fillStyle=P.tuerRahmen; g.fillRect(tx+(O.tuerB>>1)-3,ty+O.tuerH*.5,1,3); g.fillRect(tx+(O.tuerB>>1)+2,ty+O.tuerH*.5,1,3);
  textTo(g,'AB 18',tx+(O.tuerB>>1)-9,ty-6,P.dim,1);
  g.fillStyle=P.gesims; g.fillRect(tx-3,WF-1,O.tuerB+6,1);
  /* Schildplatte hinter CLUB */
  g.fillStyle=P.schildPlatte; g.fillRect(W/2-34,O.schildY,68,16);
  g.fillStyle=P.neon; g.globalAlpha=.4; g.fillRect(W/2-34,O.schildY,68,1); g.fillRect(W/2-34,O.schildY+15,68,1); g.globalAlpha=1;
  /* Strassenlaterne: Mast, Arm, Kopf, warmes Licht (statisch - kein Flackern) */
  const lx=O.laterneX, ly=O.laterneY;
  g.fillStyle=P.mast; g.fillRect(lx,ly,2,WF-ly); g.fillRect(lx-8,ly,10,2); g.fillRect(lx-3,WF-3,8,3);
  g.fillStyle=P.laterne; g.fillRect(lx-12,ly+1,6,2);
  const gl=verlauf('laterne',70,70,q=>{ const gr=q.createRadialGradient(35,35,2,35,35,35);
    gr.addColorStop(0,'rgba(255,217,160,.55)'); gr.addColorStop(1,'rgba(255,217,160,0)'); q.fillStyle=gr; q.fillRect(0,0,70,70); });
  g.drawImage(gl,lx-9-35,ly+2-35);
  /* Gehweg unter dem Laufband (y>=160 bleibt sichtbar): Platten mit Fugen */
  g.fillStyle=P.platte; g.fillRect(0,WF,W,H-WF);
  for(let r=0,y=WF+2;y<H;r++,y+=8){ g.fillStyle=P.plattenFuge; g.fillRect(0,y,W,1);
    for(let x=(r%2)*14;x<W;x+=28) g.fillRect(x,y+1,1,7); }
}
/* Statisch VOR dem Laufband-Untergrund: Pflaster im Laufband, Lichtpfuetze vor der Tuer, Pfosten mit Kordel. */
function malOrtVorn(g){
  const O=TUNE.ort, WF=WAND_FUSS, y1=bodenY(1)+4;
  /* Pflaster im Laufband - sehr leise, damit Figuren klar bleiben */
  for(let r=0,y=WF+6;y<y1;r++,y+=10){ g.fillStyle=P.laneFuge; for(let x=(r%2)*16;x<W;x+=32) g.fillRect(x,y,1,9); }
  /* Lichtpfuetze der Tuer */
  const pf=verlauf('tuerpfuetze',120,50,q=>{ const gr=q.createRadialGradient(60,0,2,60,0,60);
    gr.addColorStop(0,'rgba(255,100,180,.22)'); gr.addColorStop(1,'rgba(255,100,180,0)');
    q.fillStyle=gr; q.fillRect(0,0,120,50); });
  g.drawImage(pf,O.tuerX+(O.tuerB>>1)-60,WF);
  /* Pfosten und Kordel vor der Schlange */
  const xs=[]; for(let x=O.pfostenAb;x<W;x+=O.pfostenAbst) xs.push(x);
  xs.forEach((x,i)=>{
    g.fillStyle=P.chrom; g.fillRect(x,WF-12,2,12);
    g.fillStyle=P.gold; g.fillRect(x-1,WF-14,4,2);
    g.fillStyle=P.dunkel; g.fillRect(x-1,WF-1,4,1);
    if(i<xs.length-1){ const x2=xs[i+1]; g.fillStyle=P.kordel;
      for(let xx=x+3;xx<x2;xx++){ const u=(xx-x)/(x2-x);
        g.fillRect(xx,WF-11+Math.round(O.kordelHang*4*u*(1-u)),1,1); } }
  });
}
function zeichneWartende(ruhig){
  const O=TUNE.ort, t=S.t;
  for(const p of WARTENDE){
    const r=warteRows(p.typ,p.jk,p.hr,p.handy);
    const f=ruhig?0:(Math.floor(t/p.per+p.ph)%2+2)%2;
    const rows=f?r.b:r.a, hoch=r.kopf.length+rows.length;
    const y=p.fuss-hoch, dx=f?1:0;
    const flip=p.spiegel?spriteFlip:sprite;
    flip(r.kopf,p.x,y); flip(rows,p.x+(p.spiegel?-dx:dx),y+r.kopf.length);
    if(p.handy){
      const a=ruhig?O.handyBasis:O.handyBasis+Math.sin(t*1.3+p.ph)*O.handyPuls;
      ctx.fillStyle=`rgba(120,225,255,${a.toFixed(3)})`; ctx.fillRect(p.x+(p.spiegel?1:1),y+1,5,3);
    }
  }
}
/* Hintergrund pro Bild: gebackene Ebene + Schild + Tuerschimmer + Schlange. */
function zeichneOrt(){
  const O=TUNE.ort, ruhig=S.modus==='kampf'||FX.ruhig();
  ctx.drawImage(verlauf('orthinten',W,H,malOrtHinten),0,0);
  /* Neonschild */
  const puls=ruhig?.5:(Math.sin(S.t*FX.hz(.8)*6.283)*.5+.5);
  ctx.globalAlpha=.16+puls*.14;
  ctx.drawImage(verlauf('clublicht',220,90,g=>{
    const gr=g.createRadialGradient(110,10,4,110,10,90);
    gr.addColorStop(0,'rgba(255,60,180,1)'); gr.addColorStop(1,'rgba(255,60,180,0)');
    g.fillStyle=gr; g.fillRect(0,0,220,90); }),W/2-110,34);
  ctx.globalAlpha=1;
  textGlowC('CLUB',O.schildY+5,P.neon,2);
  /* Bass-Schimmer aus der Tuer: Beat ueber FX.hz (Flackerschutz: gedeckelt), unter FX.ruhig() gleichmaessig */
  const bass=FX.ruhig()?.5:Math.pow(Math.max(0,Math.sin(S.t*FX.hz(O.bassHz)*6.283)),2);
  ctx.fillStyle=`rgba(255,120,190,${(.10+bass*O.bassStaerke).toFixed(3)})`;
  ctx.fillRect(O.tuerX,WAND_FUSS-O.tuerH,O.tuerB,O.tuerH);
  zeichneWartende(ruhig);
  if(S.modus==='kampf'){ ctx.fillStyle=`rgba(8,6,15,${O.kampfDimm})`; ctx.fillRect(0,WAND_FUSS-30,W,30); }
}

/* ==========================================================================
   ZEICHNEN
   ========================================================================== */
function draw(dt){
  ctx.fillStyle=P.ink; ctx.fillRect(0,0,W,H);
  if(S.modus==='titel'){ titelbild(); return; }
  if(S.modus==='intro'){ zeichneIntro(); return; }

  ctx.save();
  const wack = S.pegelStart>TUNE.pegelWackelAb
    ? (S.pegelStart-TUNE.pegelWackelAb)/(100-TUNE.pegelWackelAb)*TUNE.pegelWackelMax : 0;
  const wk=FX.wackel(1);
  /* Das Stoss-Wackeln kommt jetzt von SAFT (kern.js verschiebt das Bild um SAFT.versatz());
     hier bleibt nur das Pegel-Schwanken. */
  const rx=Math.sin(S.t*7)*wack*wk;
  const ry=Math.cos(S.t*5.2)*wack*.6*wk;
  ctx.translate(Math.round(rx),Math.round(ry));
  zeichneArena();
  ctx.restore();

  hud();
  zeichneAnsage();
  if(S.blitz>0){ ctx.fillStyle=`rgba(255,255,255,${FX.blitz(S.blitz*.5).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  zeichneSchlange();
  zeichneGespraech();
  bildschirme();
  erzaehlZeichne();
}

function zeichneKulisse(){ zeichneOrt(); }

function zeichneArena(){
  zeichneKulisse();
  const b=S.boss, s=S.spieler;

  /* Das Laufband sichtbar machen - ohne das schwebt bei Tiefe alles. */
  ctx.fillStyle='#1a1526';
  ctx.fillRect(0,bodenY(0)-2,W,bodenY(1)-bodenY(0)+6);
  ctx.fillStyle='#2b2340'; ctx.fillRect(0,bodenY(0)-2,W,1);
  ctx.fillStyle='#0d0a16'; ctx.fillRect(0,bodenY(1)+3,W,1);
  /* Pflaster, Lichtpfuetze, Pfosten mit Kordel: machen die hintere Grenze lesbar */
  ctx.drawImage(verlauf('ortvorn',W,H,malOrtVorn),0,0);

  /* Erst NACH dem Boden: die Spuren und die Marke unter dem Gegner wurden
     sonst vom Laufband wieder uebermalt. */
  zeichneTiefenlinien(0,W);
  zeichneTiefenMarke(b,s);

  const zeichnungen=[];

  /* ---- Tuersteher ---- */
  if(b){
    zeichnungen.push({t:b.t, mal:()=>{
      let rows=SPR.bossSteh, kopf=SPR.bossKopf;
      /* Gehzyklus aus der echten Bewegung - vorher glitt er mit festen
         Beinen auf dich zu. */
      const lauf=laufBild(b);
      if(lauf>=0&&(b.zustand==='frei'||b.zustand==='block')) rows=gehBeine(rows,lauf);
      if(b.zustand==='ausholen') rows=(b.art==='jab')?SPR.bossWindJab:SPR.bossWind;
      else if(b.zustand==='schlag') rows=SPR.bossSchlag;
      const blinkt=b.zustand==='getroffen'&&Math.floor(S.t*20)%2===0;
      const fuss=bodenY(b.t);
      const y=fuss-rows.length-kopf.length;
      bodenSchatten(b,9,.3);
      outline(kopf,b.x,y,1,.6); outline(rows,b.x,y+kopf.length,1,.6);
      const tint=blinkt?'#ffffff':(b.zustand==='block'?'#42d9ff':null);
      spriteFlip(kopf,b.x,y,1,tint); spriteFlip(rows,b.x,y+kopf.length,1,tint);
      if(b.zustand==='ausholen'&&Math.floor(S.t*10)%2===0)
        text('!',b.x+2,y-9,b.unblockbarJetzt?P.gold:P.rot);
    }});
  }

  /* ---- Spieler ---- */
  zeichnungen.push({t:s.t, mal:()=>{
    let rows=SPR.steh;
    const lauf=laufBild(s);
    if(lauf>=0&&(s.zustand==='frei'||s.zustand==='block')) rows=gehBeine(rows,lauf);
    if(s.zustand==='getroffen') rows=SPR.treffer;
    else if(s.zustand==='schlag'||s.zustand==='ausholen') rows=SPR.konter;
    const fuss=bodenY(s.t);
    const rollt=s.zustand==='rolle';
    const y=fuss-rows.length+(rollt?3:0);
    bodenSchatten(s,7,.28);
    const blinkt=s.unverwundbar>0&&Math.floor(S.t*18)%2===0;
    const tint=rollt?'#8d86a8':(s.zustand==='block'?'#42d9ff':(blinkt?'#ffffff':null));
    outline(rows,s.x,y,1,.6);
    if(s.blick<0) spriteFlip(rows,s.x,y,1,tint); else sprite(rows,s.x,y,1,tint);
    /* Deckung sichtbar machen */
    if(s.zustand==='block'){
      ctx.fillStyle='#42d9ff';
      const bx=s.x+(s.blick>0?8:-2);
      ctx.fillRect(bx,y+3,1,7);
    }
  }});

  zeichneNachTiefe(zeichnungen);

  /* Ausholbalken - steht seit nacht/hud.js an einer Stelle fuer alle
     vier Kaempfe im Spiel. */
  if(b) zeichneAusholbalken(b, b.art==='schwung'?'SCHWUNG'
                             :b.art==='jab'?'JAB':'RAMME - AUSWEICHEN');

  /* ---- Lebensbalken des Tuerstehers ---- */
  if(b){
    const bw=40, bx=Math.round(W/2-bw/2);
    ctx.fillStyle='#000a'; ctx.fillRect(bx-1,13,bw+2,6);
    ctx.fillStyle=P.rot;
    ctx.fillRect(bx,14,Math.round(bw*Math.max(0,b.hp)/b.maxHp),4);
    /* Phasenstriche, damit man sieht wann es haerter wird */
    ctx.fillStyle='#0008';
    ctx.fillRect(bx+Math.round(bw*TUNE.phase2Ab),13,1,6);
    ctx.fillRect(bx+Math.round(bw*TUNE.phase3Ab),13,1,6);
  }
}

/* ---- HUD ---- */
function hud(){
  const s=S.spieler;
  for(let i=0;i<S.maxHp;i++){
    const x=6+i*7,y=6, voll=i<S.hp;
    if(!voll){ ctx.fillStyle='#2a2440'; ctx.fillRect(x,y,5,4); ctx.fillRect(x+1,y+4,3,1); continue; }
    ctx.fillStyle=(S.hp===1&&Math.floor(S.t*6)%2===0)?P.weiss:P.rot;
    ctx.fillRect(x,y,2,3); ctx.fillRect(x+3,y,2,3); ctx.fillRect(x+1,y+2,3,2); ctx.fillRect(x+2,y+4,1,1);
  }

  /* Ausdauer - der Balken, der das Knopf-Haemmern beendet. Rot, sobald
     kein Schlag mehr drin ist. */
  if(s){
    const bw=46, bx=6, by=14, f=s.ausdauer/KAMPF.ausdauerMax;
    ctx.fillStyle='#000a'; ctx.fillRect(bx-1,by-1,bw+2,5);
    ctx.fillStyle='#2a2440'; ctx.fillRect(bx,by,bw,3);
    ctx.fillStyle=s.ausdauer<KAMPF.ausdauerSchlag?P.rot:P.gruen;
    ctx.fillRect(bx,by,Math.round(bw*f),3);
    ctx.fillStyle='#0008';
    ctx.fillRect(bx+Math.round(bw*KAMPF.ausdauerSchlag/KAMPF.ausdauerMax),by,1,3);
    text('PUSTE',bx+bw+4,by-1,P.dunkel);
  }

  const tr='TREFFER '+S.treffer+'/'+(S.boss?S.boss.maxHp:TUNE.bossTreffer);
  text(tr,W-textW(tr)-6,6,P.dim);
  if(S.boss&&!S.boss.anlauf){
    const ph='PHASE '+bossPhase(S.boss);
    text(ph,W-textW(ph)-6,14,bossPhase(S.boss)>1?P.gold:P.dunkel);
  }
  if(S.erholungT>0) textC('DANEBEN - WARTEN',H-52,P.rot);

  if(S.meldungT>0){ ctx.globalAlpha=Math.min(1,S.meldungT*2);
    textGlowC(S.meldung,H-30,P.weiss,1); ctx.globalAlpha=1; }
  if(S.hinweisT>0){ ctx.globalAlpha=Math.min(1,S.hinweisT);
    textGlowC(S.hinweis,H-20,P.gold,1); ctx.globalAlpha=1; }
}

/* Phasen-Ansage: grosse Schrift mittig, mit dem Satz des Tuerstehers darunter. */
function zeichneAnsage(){
  if(!(S.ansageT>0)) return;
  ctx.globalAlpha=Math.min(1,S.ansageT/0.3);
  /* Dunkles Band dahinter: sonst laufen die Leuchtschilder der Fassade durch die Schrift. */
  ctx.fillStyle='#08060ff0'; ctx.fillRect(0,H/2-32,W,52);
  textGlowC(S.ansage,H/2-26,P.gold,3);
  textC(S.ansageSatz,H/2+6,P.weiss);
  ctx.globalAlpha=1;
}

/* ---- Bildschirme ---- */
function titelbild(){
  ctx.fillStyle='#08060f'; ctx.fillRect(0,0,W,H);
  for(let i=0;i<44;i++){ ctx.fillStyle=i%6===0?'#2a2440':'#151020';
    ctx.fillRect((i*83)%W,(i*47)%H,1,1); }
  textGlowC('DIE SCHLANGE',22,P.neon,3);
  textC('LEVEL 4 - VOR DEM CLUB',44,P.dim);
  const zeilen=['ER LAESST EUCH NICHT REIN','EIN GEGNER. EINE ARENA.','IM AUSHOLEN KONTERN.'];
  zeilen.forEach((z,i)=>textC(z,66+i*10,i===2?P.gold:P.weiss));
  const st=IS_TOUCH?[['TIPPEN','KONTERN IM RICHTIGEN MOMENT']]
                   :[['E','KONTERN IM RICHTIGEN MOMENT']];
  st.forEach((z,i)=>{ text(z[0],92,110+i*9,P.gold); text(z[1],118,110+i*9,P.dim); });
  const crew=ladeCrew();
  if(crew.length) textC('DABEI: '+crew.join(', '),140,P.neon2);
  const best=ladeBest();
  if(best!==null) textC('BESTZEIT '+Math.floor(best/60)+':'+String(Math.floor(best%60)).padStart(2,'0'),150,P.dim);
  if(Math.floor(S.t*1.6)%2===0) textGlowC(IS_TOUCH?'TIPPEN ZUM START':'E ODER LEERTASTE',H-13,P.weiss,1);
}
function zeichneIntro(){
  ctx.fillStyle='#0a0812'; ctx.fillRect(0,0,W,H);
  const m=Math.round(W/2);
  ctx.fillStyle='#171224'; ctx.fillRect(0,30,W,100);
  ctx.fillStyle='#1d1727'; ctx.fillRect(0,130,W,H-130);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,130,W,1);
  const puls=(Math.sin(S.t*5)*.5+.5);
  ctx.globalAlpha=.14+puls*.12;
  ctx.drawImage(verlauf('introlicht',220,110,g=>{
    const gr=g.createRadialGradient(110,14,4,110,14,96);
    gr.addColorStop(0,'rgba(255,60,180,1)'); gr.addColorStop(1,'rgba(255,60,180,0)');
    g.fillStyle=gr; g.fillRect(0,0,220,110); }),m-110,30);
  ctx.globalAlpha=1;
  sprite(SPR.bossKopf,m+10,124); sprite(SPR.bossSteh,m+10,124+SPR.bossKopf.length);
  spriteFlip(SPR.steh,m-30,131-SPR.steh.length);
  ctx.drawImage(verlauf('introvig',W,H,g=>{
    const gr=g.createRadialGradient(m,80,40,m,80,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.82)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.fillStyle='#000000cc'; ctx.fillRect(0,H-38,W,38);
  ctx.fillStyle=P.neon; ctx.fillRect(0,H-38,W,1);
  if(S.szene<INTRO.length) textC(INTRO[S.szene].txt,H-24,P.weiss);
  if(!IS_TOUCH&&Math.floor(S.t*2)%2===0) text('E  WEITER',W-textW('E  WEITER')-6,H-10,P.dunkel);
  if(IS_TOUCH&&Math.floor(S.t*2)%2===0) text('TIPPEN  WEITER',W-textW('TIPPEN  WEITER')-6,H-10,P.dunkel);
  zeichneUeberspringen(S.skipT,INTRO_SKIP);
}
function zeichneSchlange(){
  if((S.modus==='schlange'||(S.modus==='pause'&&S.vorPause==='schlange'))&&S.kappeT>0&&!gespraechAktiv()){
    const zl=S.kappeText.split('|').length;
    const h=zl*8+10, y=Math.round(H/2-h/2);
    ctx.fillStyle='#08060fe6'; ctx.fillRect(0,y,W,h);
    ctx.fillStyle=P.neon; ctx.fillRect(0,y,W,1); ctx.fillRect(0,y+h-1,W,1);
    zeichneKarte(S.kappeText,y+6,P.weiss);
  }
  if(S.modus==='kampf'&&S.onkelT>0){
    const y=H-18, t='JONAS: ONKEL?!', x=Math.round((W-textW(t))/2);
    ctx.fillStyle='#0000008c'; ctx.fillRect(0,y,W,11);
    text('JONAS:',x,y+3,stimmeFarbe('JONAS'));
    text('ONKEL?!',x+28,y+3,'#f2f0ff');
  }
}
function bildschirme(){
  if(S.modus==='pause'){
    ctx.fillStyle='#000000bb'; ctx.fillRect(0,0,W,H);
    textGlowC('PAUSE',76,P.weiss,3); textC(tasteText('P ZUM WEITERSPIELEN','MENUE ZU: WEITER'),100,P.dim);
  }
  if(S.modus==='cutscene'){
    const s=SZENEN[S.szene], zl=s&&s.txt?s.txt.split('|').length:1, bh=zl>1?50:40;
    ctx.fillStyle='#000000aa'; ctx.fillRect(0,H-bh,W,bh);
    ctx.fillStyle=P.neon; ctx.fillRect(0,H-bh,W,1);
    if(s&&s.txt) zeichneKarte(s.txt,H-bh+(zl>1?8:14),P.weiss);
    const uk=IS_TOUCH?'HALTEN ZUM UEBERSPRINGEN':'E HALTEN ZUM UEBERSPRINGEN';
    if(Math.floor(S.t*FX.hz(1)*2)%2===0) text(uk,W-textW(uk)-6,H-10,P.dunkel);
  }
  if(S.modus==='ende'){
    ctx.fillStyle='#000000dd'; ctx.fillRect(0,0,W,H);
    if(S.gewonnen){
      textGlowC('LEVEL 4 GESCHAFFT',34,P.gold,2);
      textC('ER GEHT ZUR SEITE. IHR SEID DRIN.',56,P.weiss);
      const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
      textC('ZEIT  '+min+':'+String(sek).padStart(2,'0'),74,S.neueBestzeit?P.gold:P.dim);
      if(S.neueBestzeit) textC('NEUE BESTZEIT',84,P.gold);
      textC('PEGEL  '+Math.round(S.pegelStart),96,P.dim);
      const crew=ladeCrew();
      if(crew.length) textC('DABEI: '+crew.join(', '),110,P.neon2);
      if(Math.floor(S.t*2)%2===0) textGlowC(IS_TOUCH?'TIPPEN  WEITER ZU LEVEL 5':'E  WEITER ZU LEVEL 5',134,P.gruen,1);
    } else {
      textGlowC('VERPASST',48,P.rot,3);
      textC(S.faenger||'',74,P.weiss);
      textC('TREFFER GESCHAFFT: '+S.treffer+'/'+(S.boss?S.boss.maxHp:TUNE.bossTreffer),90,P.dim);
    }
    if(!S.gewonnen&&Math.floor(S.t*2)%2===0) textC(tasteText('E: NOCHMAL KAEMPFEN','TIPPEN: NOCHMAL KAEMPFEN'),H-18,P.gold);
  }
}

/* ==========================================================================
   SCHLEIFE
   ========================================================================== */


starteSchleife();
