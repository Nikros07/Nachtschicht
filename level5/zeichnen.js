/* ============================================================================
   NACHTSCHICHT - LEVEL 5: CLUB - level5/zeichnen.js
   Zeichnen: Kulisse (Club, Klos, Hinterausgang), draw, HUD, Bildschirme - und am Ende starteSchleife().
   Teil von level5.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Muss als LETZTE Level-Datei geladen werden: starteSchleife() startet das Spiel, update/draw muessen dann alle da sein.
   ========================================================================== */

/* ==========================================================================
   ZEICHNEN
   ========================================================================== */
function draw(dt){
  /* Musik wird auch hier gefuehrt: sie muss bei offenem Handy und Kapitelkarte
     gedaempft werden, und dort laeuft update() nicht. Mehrfach rufen ist sicher. */
  musik();
  ctx.fillStyle=P.ink; ctx.fillRect(0,0,W,H);
  if(S.modus==='titel'){ titelbild(); return; }
  if(S.modus==='intro'){ zeichneIntro(); return; }

  ctx.save();
  /* Das Pegel-Schwanken bleibt hier. Treffer-Wackeln kommt jetzt aus SAFT (kern.js). */
  const wack=S.pegel>TUNE.wackelnAb?(S.pegel-TUNE.wackelnAb)/45*3:0;
  const rx=Math.sin(S.t*7)*wack;
  const ry=Math.cos(S.t*5.2)*wack*.6;
  ctx.translate(Math.round(rx),Math.round(ry));
  zeichneClub();
  ctx.restore();

  /* Stroboskop - deckt die Spielwelt ab, nicht das HUD darunter, damit
     Pegel und Uhr immer lesbar bleiben. */
  if(S.dunkel>0){ ctx.fillStyle=`rgba(4,2,10,${(FX.ruhig()?S.dunkel*.6:S.dunkel).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  if(S.flacker>0){ ctx.fillStyle=`rgba(255,255,255,${FX.blitz(S.flacker).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  zeichneNebel();

  hud();
  hudEreignisse();
  zeichneTaktpunkt();
  zeichneGespraech();
  if(S.modus==='ecke') zeichneEcke();
  if(S.blitz>0){ ctx.fillStyle=`rgba(255,255,255,${FX.blitz(S.blitz*.4).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  bildschirme();
  erzaehlZeichne();
}

/* Die Ecke: das Bild wird schwarz, die Zeilen kommen einzeln. */
function zeichneEcke(){
  const e=S.ecke; if(!e) return;
  ctx.fillStyle='#030208'; ctx.fillRect(0,0,W,H);
  const zeilen=ECKE[e.z.id];
  const y0=Math.round(H/2-zeilen.length*6);
  for(let i=0;i<=e.i&&i<zeilen.length;i++){
    const alpha=i<e.i?0.45:Math.min(1,e.t*2);
    ctx.globalAlpha=alpha;
    textC(zeilen[i],y0+i*12,i===e.i?P.weiss:P.dim);
  }
  ctx.globalAlpha=1;
  textC(e.z.name,y0-18,P.neon);
  if(Math.floor(S.t*2)%2===0) textC(IS_TOUCH?'TIPPEN':'E',H-14,P.dunkel);
}

/* ==========================================================================
   DER ORT: Club-Kulisse. Statisches (Waende, Boden, Regale, Tuerme) wird einmal
   in eine Ebene gebacken; pro Bild kommen nur Menge, DJ, Strahlen, Equalizer und
   Dunst dazu. Alles Bewegte im Takt oder mit Helligkeit laeuft ueber FX
   (FX.hz klemmt auf hoechstens 3 Hz, FX.ruhig() = Standbild). Keine Zufallszahlen
   je Bild: Streuung kommt aus einem Hash des Index.
   ========================================================================== */
/* Tanzende Silhouetten, 9 breit, 11 hoch: unten Boden, 'q' wird eingefaerbt. */
const SIL5=[
  /* 0 Arme unten */ ['...qqq...','...qqq...','....q....','..qqqqq..','.qqqqqqq.','.q.qqq.q.','.q.qqq.q.','...q.q...','...q.q...','...q.q...','..qq.qq..'],
  /* 1 beide Arme hoch */ ['q..qqq..q','q..qqq..q','qq..q..qq','.qqqqqqq.','..qqqqq..','..qqqqq..','...qqq...','...q.q...','...q.q...','...q.q...','..qq.qq..'],
  /* 2 ein Arm hoch */ ['.......q.','...qqq.q.','...qqq.q.','....qqq..','..qqqqq..','.qqqqqq..','.q.qqq...','...q.q...','...q.q...','...q.q...','..qq.qq..'],
];
const POSEN5=[0,1,0,2];   // Reihenfolge ueber vier Schlaege
const _beat5={idx:0,ph:0};
function beat5(){
  const s=tanzSchlag(), per=Math.max(.05,s.seit+s.bis);
  _beat5.idx=s.idx; _beat5.ph=Math.min(1,s.seit/per); return _beat5;
}
/* Eine Silhouette im Takt. h = Hash des Tanzenden (Versatz, Spiegelung); ruhig: Standbild. */
function silhouette5(x,fuss,h,farbe,bt,ruhig){
  const pose=ruhig?0:POSEN5[(bt.idx+(h%4))&3], rows=SIL5[pose], y=Math.round(fuss)-rows.length;
  if(!ruhig&&(h&1)&&pose===2) spriteFlip(rows,x-4,y,1,farbe); else sprite(rows,x-4,y,1,farbe);
}
const hash5=(i,m=97)=>((i*37+11)*(i*7+3)+i*13)%m;

/* Baut Waende, Boden und festes Inventar - einmal, ueber die ganze Levelbreite. */
function ortEbene5(){
  const O=TUNE.ort, hi=TIEFE.hinten;
  return verlauf('club5|'+H,LEVEL_B,H,g=>{
    const r=(x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(x,y,w,h); };
    const strahl=(x,y,w,h,rgb,a)=>{ const gr=g.createLinearGradient(0,y,0,y+h);
      gr.addColorStop(0,`rgba(${rgb},${a})`); gr.addColorStop(1,`rgba(${rgb},0)`); g.fillStyle=gr; g.fillRect(x,y,w,h); };
    const kegel=(cx,y,w0,w1,h,rgb,a)=>{ const gr=g.createLinearGradient(0,y,0,y+h);
      gr.addColorStop(0,`rgba(${rgb},${a})`); gr.addColorStop(1,`rgba(${rgb},0)`); g.fillStyle=gr;
      g.beginPath(); g.moveTo(cx-w0/2,y); g.lineTo(cx+w0/2,y); g.lineTo(cx+w1/2,y+h); g.lineTo(cx-w1/2,y+h); g.closePath(); g.fill(); };
    const glanz=(x,y,w,h,rgb,a)=>{ const gr=g.createRadialGradient(x+w/2,y+h/2,1,x+w/2,y+h/2,Math.max(w,h)/2);
      gr.addColorStop(0,`rgba(${rgb},${a})`); gr.addColorStop(1,`rgba(${rgb},0)`); g.fillStyle=gr; g.fillRect(x,y,w,h); };

    /* Waende und Boeden je Bereich */
    for(const o of ORTE){
      const w=o.bis-o.von;
      const gr=g.createLinearGradient(0,20,0,hi); gr.addColorStop(0,o.oben); gr.addColorStop(1,o.wand);
      g.fillStyle=gr; g.fillRect(o.von,20,w,hi-20);
      /* Paneele: senkrechte Fugen, dezent */
      for(let x=o.von+O.paneelB;x<o.bis;x+=O.paneelB) r(x,22,1,hi-22,P.fuge+'66');
      r(o.von,20,w,2,P.fuge);                 // Deckenkante
      r(o.von,hi-3,w,3,P.fuge+'aa');          // Sockelleiste
      r(o.von,hi-4,w,1,o.kante+'55');
      r(o.von,hi,w,H-hi,o.boden); r(o.von,hi,w,1,P.bodenKante);
      r(o.bis-2,20,2,hi-20,P.fuge);
    }
    /* Boden: Dielen mit Fugen ueberall, auf der Tanzflaeche Kacheln (unten) */
    for(const o of ORTE){ if(o.fliesen) continue;
      for(let y=hi+9;y<H;y+=9) for(let x=o.von+((y>>1)%14);x<o.bis;x+=14) r(x,y,7,1,'#00000033'); }

    /* Boden der drei hinteren Bereiche: Pflaster, Schachbrett, Betonplatten (Kanten tragen die Bildzeilen) */
    { const hs=hi+1;
      const [pw,ph,pc]=O.pflaster, c3=ORTE[3];
      for(let y=hs,z=0;y<H;y+=ph,z++) for(let x=c3.von-((z&1)?pw>>1:0),i=0;x<c3.bis;x+=pw,i++){
        if((i+z)%2) r(Math.max(x,c3.von),y,Math.min(pw,c3.bis-Math.max(x,c3.von)),Math.min(ph,H-y),pc); }
      const [kf,kc]=O.kloFliese, c4=ORTE[4];
      for(let y=hs,z=0;y<H;y+=kf,z++) for(let x=c4.von,i=0;x<c4.bis;x+=kf,i++)
        if((i+z)%2) r(x,y,Math.min(kf,c4.bis-x),Math.min(kf,H-y),kc);
      const [bb,bc]=O.beton, c5=ORTE[5];
      for(let y=hs,z=0;y<H;y+=bb+4,z++) for(let x=c5.von-((z&1)?bb>>1:0),i=0;x<c5.bis;x+=bb,i++){
        if(i%2) r(Math.max(x,c5.von),y,Math.min(bb,c5.bis-Math.max(x,c5.von)),Math.min(bb+4,H-y),bc);
        r(Math.max(x,c5.von),y,1,Math.min(bb+4,H-y),'#00000044'); }
      /* Deckenband */
      for(const k in O.decke){ const o=ORTE[k], [sb,sc]=O.decke[k];
        for(let x=o.von+3;x<o.bis-3;x+=sb) r(x,19,sb>>1,6,sc); }
    }

    /* ---- EINGANG (0-170): Portal mit Strassenlicht, Garderobe, Seil, Polaroids */
    { const e=ORTE[0], tx=O.tuer;
      r(tx[0]-2,tx[1]-2,tx[2]+4,hi-tx[1]+2,P.fuge);
      const gt=g.createLinearGradient(0,tx[1],0,hi); gt.addColorStop(0,'#2a3a5a'); gt.addColorStop(1,'#5a6a8a');
      g.fillStyle=gt; g.fillRect(tx[0],tx[1],tx[2],hi-tx[1]);
      r(tx[0]+tx[2]/2,tx[1],1,hi-tx[1],P.fuge+'aa');                // Tuerspalt
      strahl(tx[0]-4,tx[1],tx[2]+8,60,'150,170,210',.18);
      kegel(tx[0]+tx[2]/2,hi,tx[2],tx[2]+26,26,'150,170,210',.12);   // Lichtspill auf den Boden
      r(tx[0]-3,tx[1]-4,tx[2]+6,2,P.neon);                            // Leuchtkante oben
      /* Garderobe: Garderobenstange mit Jacken ueber dem Tresen */
      const gx=O.garderobe[0];
      r(gx,64,O.garderobe[1],1,P.stahlLicht);
      for(let i=0;i<O.garderobe[2];i++){ const jx=gx+3+i*5, c=O.jacken[(i*3+1)%O.jacken.length];
        r(jx,64,1,2,P.stahlLicht); r(jx-1,66,4,14,c); r(jx-1,66,4,1,'#ffffff22'); }
      /* Polaroid-Wand */
      O.polaroids.forEach((p,i)=>{ r(p[0],p[1],8,9,'#d8d0c0'); r(p[0]+1,p[1]+1,6,6,p[2]); r(p[0]+1,p[1]+1,6,1,'#ffffff33'); });
      /* Absperrpfosten mit Samtseil */
      for(const px of O.seilPfosten){ r(px,hi-14,2,14,P.messing); r(px-1,hi-16,4,2,P.messing); }
      for(let i=0;i<=8;i++){ const ph=O.seilPfosten, d=i/8; r(Math.round(ph[0]+1+d*(ph[1]-ph[0])),hi-14+Math.round(Math.sin(d*Math.PI)*3),2,1,P.samt); }
      r(e.von+O.neonEingang[0],O.neonEingang[1],O.neonEingang[2],1,P.neon);
      r(e.von+O.neonEingang[0],O.neonEingang[1]+1,O.neonEingang[2],3,P.neon+'22');
    }

    /* ---- TANZFLAECHE (170-620): Kacheln, Traverse, Boxentuerme, LED-Wand, DJ-Podest */
    { const t=ORTE[1], k=O.kachel, y0=hi+1;
      for(let cy=0,y=y0;y<H;cy++,y+=k[1]) for(let cx=0,x=t.von;x<t.bis;cx++,x+=k[0]){
        const c=O.fliesen[hash5(cx*5+cy*3)%O.fliesen.length];
        r(x,y,k[0],k[1],c); r(x,y,k[0],1,'#ffffff0c'); r(x,y,1,k[1],'#ffffff06');
        r(x+k[0]-1,y,1,k[1],P.fuge+'88'); r(x,y+k[1]-1,k[0],1,P.fuge+'88'); }
      /* Wand-Waschlicht: farbiges Aufleuchten unten, damit Silhouetten davor lesbar bleiben */
      O.waschlicht.forEach(([x,w,rgb])=>{ const gr=g.createLinearGradient(0,hi-O.waschH,0,hi);
        gr.addColorStop(0,`rgba(${rgb},0)`); gr.addColorStop(1,`rgba(${rgb},${O.waschA})`);
        g.fillStyle=gr; g.fillRect(x,hi-O.waschH,w,O.waschH); });
      /* Traverse */
      r(t.von+2,O.traverse[0],t.bis-t.von-4,O.traverse[1],P.stahl);
      r(t.von+2,O.traverse[0],t.bis-t.von-4,1,P.stahlLicht);
      for(let x=t.von+6;x<t.bis-4;x+=8) r(x,O.traverse[0]+1,1,O.traverse[1]-1,'#000000aa');
      for(const lp of O.lampen){ r(lp.x-2,O.traverse[0]+O.traverse[1],5,3,P.stahl); r(lp.x-1,O.traverse[0]+O.traverse[1]+3,3,2,lp.farbe); }
      /* Boxentuerme */
      for(const bx of O.tuerme){
        for(let c=0;c<3;c++){ const cy=hi-O.turmH+c*(O.turmH/3|0), ch=(O.turmH/3|0)-1;
          r(bx,cy,O.turmB,ch,P.box); r(bx,cy,O.turmB,1,P.stahlLicht); r(bx,cy,1,ch,P.stahlLicht+'88');
          r(bx+O.turmB-1,cy,1,ch,'#00000088');
          const mx=bx+(O.turmB>>1), my=cy+(ch>>1);
          g.fillStyle='#050308'; g.beginPath(); g.arc(mx+.5,my+.5,ch*.38,0,6.283); g.fill();
          g.strokeStyle=P.stahl; g.lineWidth=1; g.beginPath(); g.arc(mx+.5,my+.5,ch*.38,0,6.283); g.stroke();
          r(mx-1,my-1,3,3,P.stahlLicht); }
        r(bx-1,hi-1,O.turmB+2,1,P.fuge); }
      /* LED-Wand hinter dem DJ */
      const L=O.ledWand; r(L[0]-2,L[1]-2,L[2]+4,L[3]+4,P.fuge); r(L[0],L[1],L[2],L[3],'#0a0c1c');
      for(let x=L[0];x<L[0]+L[2];x+=2) r(x,L[1],1,L[3],'#ffffff08');
      for(let y=L[1];y<L[1]+L[3];y+=2) r(L[0],y,L[2],1,'#ffffff08');
      /* DJ-Podest */
      const D=O.dj; r(D.x-D.b/2-2,hi-D.podest,D.b+4,D.podest,'#14101e'); r(D.x-D.b/2-2,hi-D.podest,D.b+4,1,P.stahlLicht);
      r(D.x-D.b/2-2,hi-2,D.b+4,1,P.neon2+'cc');
      strahl(D.x-D.b/2-10,hi-D.podest-4,D.b+20,26,'66,217,255',.07);
      kegel(D.x,O.traverse[0]+O.traverse[1]+2,10,D.b+10,hi-O.traverse[0]-O.traverse[1]-6,'200,215,255',.13);   // Spot aufs Pult
      /* Kugeln haengen an einer Kette */
      for(const kx of O.kugeln){ r(kx,O.traverse[0]+O.traverse[1],1,O.kugelKette,P.stahlLicht); }
    }

    /* ---- BAR (620-860): Flaschenregal mit Hinterleuchtung, Theke, Hocker, Haengelampen */
    { const b=ORTE[2], R=O.regal;
      glanz(R.x-10,R.y-8,R.b+20,R.h+18,'255,160,60',.28);          // warmer Schein ums Regal
      r(R.x-2,R.y-2,R.b+4,R.h+4,P.fuge); r(R.x,R.y,R.b,R.h,'#1a0f0a');
      const gr=g.createLinearGradient(0,R.y,0,R.y+R.h); gr.addColorStop(0,'rgba(255,150,50,.34)'); gr.addColorStop(1,'rgba(60,200,220,.30)');
      g.fillStyle=gr; g.fillRect(R.x,R.y,R.b,R.h);
      for(let s=0;s<R.regale;s++){
        const sy=R.y+(R.h/R.regale|0)*(s+1)-2;
        for(let x=R.x+3,i=s*7;x<R.x+R.b-5;x+=O.flaschenAbst,i++){
          const h=hash5(i), bh=6+h%4, c=O.flaschen[h%O.flaschen.length];
          r(x,sy-bh,3,bh,c); r(x+1,sy-bh-2,1,2,c); r(x,sy-bh,1,bh,'#ffffff33'); r(x+1,sy-bh-3,1,1,'#00000066'); }
        r(R.x,sy,R.b,1,P.glas); r(R.x,sy+1,R.b,1,P.fuge); }
      /* Haengelampen */
      for(const lx of O.baerLampen){ r(lx,20,1,O.lampH,P.stahlLicht); r(lx-3,20+O.lampH,7,3,'#2a1c10'); r(lx-2,23+O.lampH,5,1,P.gold);
        kegel(lx,24+O.lampH,6,26,50,'255,190,90',.20); }
      /* Theke: Holz, Messingkante, Leuchtband unten, Hocker */
      const T=O.theke; r(T[0],hi-T[2],T[1],T[2],P.holz); r(T[0],hi-T[2],T[1],1,P.messing); r(T[0],hi-T[2]+1,T[1],1,P.holzLicht);
      for(let x=T[0]+6;x<T[0]+T[1];x+=12) r(x,hi-T[2]+3,1,T[2]-4,'#00000055');
      r(T[0],hi-2,T[1],1,P.neon2+'dd');
      for(const hx of O.hocker){ r(hx-3,hi-8,7,2,P.neon+'cc'); r(hx,hi-6,1,6,P.stahl); r(hx-2,hi-1,5,1,P.stahl); }
    }

    /* ---- RAUCHERECKE (860-1060): Backstein, Fenster, Laterne, Aschenbecher */
    { const c=ORTE[3], w=O.rauchFenster;
      for(let y=24,z=0;y<hi-4;y+=5,z++) for(let x=c.von+((z&1)?4:0);x<c.bis;x+=9)
        r(x,y,8,4,((x*3+y)%7===0)?'#ffffff08':'#00000033');
      r(w[0]-2,w[1]-2,w[2]+4,w[3]+4,P.fuge); r(w[0],w[1],w[2],w[3],'#0c1428');
      for(let i=0;i<6;i++) r(w[0]+3+((i*13)%(w[2]-6)),w[1]+3+((i*7)%(w[3]-8)),1,1,'#c8d4ff88');
      r(w[0]+w[2]/2,w[1],1,w[3],P.fuge); r(w[0],w[1]+w[3]/2,w[2],1,P.fuge);
      const L=O.laterne; r(L[0],L[1],1,6,P.stahlLicht); r(L[0]-2,L[1]+6,5,3,'#ffcf6a');
      glanz(L[0]-34,L[1]-8,69,62,'255,190,80',.34); kegel(L[0],L[1]+9,5,40,hi-L[1]-14,'255,190,80',.16);
      /* Plakate, Stehtische */
      O.plakate.forEach(([px,py,pc],i)=>{ r(px,py,14,20,'#d8d0c0'); r(px+1,py+1,12,18,pc); r(px+3,py+4,8,1,'#ffffff55'); r(px+3,py+8,6,1,'#ffffff33');
        r(px+3,py+12,7,3,'#00000055'); r(px,py,14,1,'#ffffff44'); });
      for(const tx of O.stehtische){ r(tx-8,hi-14,16,2,P.stahlLicht); r(tx-8,hi-12,16,1,'#00000088'); r(tx,hi-11,2,11,P.stahl); r(tx-4,hi-1,10,1,P.stahl);
        r(tx-5,hi-16,2,2,'#e8e0d0'); r(tx+3,hi-16,2,2,'#c8501e'); }
      for(let i=0;i<14;i++){ const sx=c.von+6+i*14+(hash5(i)%5); r(sx,hi+10+(hash5(i+3)%36),2,1,'#d8d0c0'); }
      for(const ax of O.aschen){ r(ax,hi-12,1,12,P.stahl); r(ax-2,hi-13,5,2,P.stahlLicht); r(ax-1,hi-12,3,1,'#c8501e'); }
    }

    /* ---- KLOS (1060-1200): Kacheln, Spiegel, Leuchtstoffroehre */
    { const k=ORTE[4], S2=O.kloKachel;
      for(let y=24;y<hi-4;y+=S2) r(k.von,y,k.bis-k.von,1,'#ffffff0e');
      for(let x=k.von+S2;x<k.bis;x+=S2) r(x,24,1,hi-28,'#ffffff0e');
      const m=O.spiegel; r(m[0]-2,m[1]-2,m[2]+4,m[3]+4,P.stahlLicht); r(m[0],m[1],m[2],m[3],'#3a5060');
      r(m[0]+2,m[1]+2,2,m[3]-4,'#ffffff22'); r(m[0]+6,m[1]+2,1,m[3]-4,'#ffffff12');
      const l=O.roehre; r(l[0],l[1],l[2],2,'#d8f0f0'); strahl(l[0]-6,l[1]+2,l[2]+12,60,'200,235,235',.16);
      for(const dx of O.kloTueren){ r(dx,64,16,hi-64,'#10161c'); r(dx,64,16,1,P.stahlLicht); r(dx+3,hi-30,10,1,'#ffffff18'); r(dx+12,92,2,2,P.messing); }
      /* Waschbeckenreihe unter dem Spiegel */
      for(const bx of O.becken){ r(bx-1,hi-24,12,2,P.stahlLicht); r(bx,hi-22,10,5,'#c8d8dc'); r(bx+1,hi-21,8,3,'#5a7880'); r(bx+4,hi-17,2,12,'#8a9aa0'); r(bx+4,hi-26,2,3,P.stahlLicht); r(bx+3,hi-27,5,1,P.stahlLicht); }
      /* Graffiti auf den Kabinentueren */
      for(const [gx,gy,gc] of O.graffiti){ for(let i=0;i<9;i++) r(gx+2+i,gy+((i%3===1)?-2:(i%3===2)?2:0),1,2,gc); r(gx+3,gy+6,7,1,gc+'aa'); r(gx+6,gy+9,1,4,gc+'88'); }
      r(O.waschPfeife[0],O.waschPfeife[1],2,hi-O.waschPfeife[1]-3,P.stahlLicht);
    }

    /* ---- HINTERAUSGANG (1200-1400): Beton, Rohre, Kaefiglampe, Notausgang-Schild */
    { const h=ORTE[5];
      for(let y=24;y<hi-4;y+=12) r(h.von,y,h.bis-h.von,1,'#ffffff0c');
      for(const py of O.rohre){ r(h.von,py,h.bis-h.von,3,P.stahl); r(h.von,py,h.bis-h.von,1,P.stahlLicht); r(h.von,py+2,h.bis-h.von,1,'#00000066');
        for(let x=h.von+16;x<h.bis;x+=40) r(x,py-1,3,5,P.stahlLicht); }
      for(const lx of O.kaefig){ r(lx-3,38,7,6,'#0a0c14'); r(lx-2,39,5,4,'#c8e4ff');
        glanz(lx-30,30,61,70,'150,190,255',.26); kegel(lx,44,6,44,hi-48,'150,190,255',.12); }
      /* Muellcontainer */
      { const [cx,cb,ch]=O.container; r(cx,hi-ch,cb,ch,'#1d4a35'); r(cx-1,hi-ch-3,cb+2,3,'#2d7a52'); r(cx-1,hi-ch-3,cb+2,1,'#ffffff44');
        for(let x=cx+4;x<cx+cb-2;x+=5) r(x,hi-ch+3,1,ch-5,'#00000066');
        r(cx+2,hi-2,4,2,'#05080a'); r(cx+cb-6,hi-2,4,2,'#05080a'); r(cx,hi-ch+2,cb,1,'#ffffff22'); }
      /* Getraenkekisten: gestapelt */
      for(const [kx,lage] of O.kisten){ const ky=hi-10-lage*10;
        r(kx,ky,13,10,'#7a5530'); r(kx,ky,13,1,'#a8803e'); r(kx,ky+9,13,1,'#00000066');
        for(let x=kx+2;x<kx+13;x+=3) r(x,ky+2,1,6,'#00000055');
        for(let x=kx+1;x<kx+12;x+=3) r(x,ky+2,2,3,O.flaschen[(x+lage)%O.flaschen.length]); }
      /* Angelehnte Hintertuer: Spalt mit Strassenlicht */
      { const [dx,dw,dh]=O.hintertuer, dy=hi-dh;
        r(dx-2,dy-2,dw+4,dh+2,P.fuge); r(dx,dy,dw,dh,'#0a0e18');
        r(dx,dy,3,dh,'#c8dcff'); r(dx+3,dy,1,dh,'#8aa6d8'); r(dx+dw-4,dy+4,2,2,P.messing);
        strahl(dx-6,dy,14,dh,'170,200,255',.28);
        kegel(dx+6,hi,8,40,30,'170,200,255',.20); }
      const n=O.notausgang; r(n[0]-1,n[1]-1,n[2]+2,n[3]+2,P.fuge); r(n[0],n[1],n[2],n[3],'#12683a');
      r(n[0]+2,n[1]+2,n[2]-4,1,P.gruen); r(n[0]+2,n[1]+n[3]-3,n[2]-4,1,P.gruen); r(n[0]+n[2]/2,n[1]+2,1,n[3]-4,P.gruen);
      glanz(n[0]-14,n[1]-8,n[2]+28,n[3]+16,'72,224,138',.22);
    }
    /* Raumbluenden: dunkle Kante zu den Nachbarn */
    for(const o of ORTE){ strahl(o.von,20,3,hi-20,'0,0,0',.35); }
  });
}

function dunstBild5(key,w,h,rgb,a){
  return verlauf(key,w,h,g=>{ const gr=g.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);
    gr.addColorStop(0,`rgba(${rgb},${a})`); gr.addColorStop(1,`rgba(${rgb},0)`);
    g.save(); g.translate(0,h/2); g.scale(1,h/w); g.translate(0,-w/2); g.fillStyle=gr; g.fillRect(0,0,w,w); g.restore(); });
}

/* Bewegtes: Strahlen, Kugeln, LED-Wand, Boxen, DJ, Menge, Kachelglimmen, Dunst. */
function zeichneOrt5(kx){
  const O=TUNE.ort, hi=TIEFE.hinten, ruhig=FX.ruhig(), bt=beat5();
  ctx.drawImage(ortEbene5(),kx,0,W,H,kx,0,W,H);
  const sicht=(x,b=0)=>x>kx-b-4&&x<kx+W+b+4;

  /* Kachelglimmen: wenige Kacheln heller, langsam (FX.hz), unter ruhig gleichmaessig */
  const t=ORTE[1], k=O.kachel;
  const ph=ruhig?.5:Math.sin(S.t*FX.hz(O.glimmHz)*6.283)*.5+.5;
  for(let cy=0;cy*k[1]+hi+1<H;cy++) for(let cx=0;t.von+cx*k[0]<t.bis;cx++){
    const x=t.von+cx*k[0]; if(x<kx-k[0]||x>kx+W) continue;
    const h=hash5(cx*5+cy*3); if(h%O.glimmJeN!==0) continue;
    ctx.globalAlpha=O.glimmMin+(ruhig?0:(O.glimmMax-O.glimmMin)*Math.sin(S.t*FX.hz(O.glimmHz)*6.283+h)*.5+(O.glimmMax-O.glimmMin)*.5);
    ctx.fillStyle=O.glimmFarben[h%O.glimmFarben.length]; ctx.fillRect(x+1,hi+1+cy*k[1]+1,k[0]-2,k[1]-2);
  }
  ctx.globalAlpha=1;

  /* LED-Wand: Equalizer. Hoehe folgt langsamen Sinuswellen (je Balken eigene Frequenz, alle <= FX.hz). */
  { const L=O.ledWand, n=O.eqN, bw=Math.floor((L[2]-2)/n);
    for(let i=0;i<n;i++){
      const w=ruhig?.55:Math.sin(S.t*FX.hz(O.eqHz*(0.5+(i%3)*.25))*6.283+i*1.9)*.5+.5;
      const seg=Math.max(1,Math.round((L[3]-4)/3*(.18+.82*w)));
      for(let j=0;j<seg;j++){
        ctx.fillStyle=j>=O.eqSegmente-2?P.neon:(j>=O.eqSegmente-5?P.gold:P.gruen);
        ctx.globalAlpha=.85; ctx.fillRect(L[0]+2+i*bw,L[1]+L[3]-3-j*3,bw-1,2);
      }
    }
    ctx.globalAlpha=1; }

  /* Boxen: Basskegel schlaegt im Takt aus (nur Ringhelligkeit, klein) */
  for(const bx of O.tuerme){ if(!sicht(bx,O.turmB)) continue;
    const puls=ruhig?0:Math.max(0,1-bt.ph*3);
    ctx.globalAlpha=.10+.22*puls; ctx.fillStyle='#8a7aa8';
    for(let c=0;c<3;c++){ const ch=(O.turmH/3|0)-1, cy=hi-O.turmH+c*(O.turmH/3|0), mx=bx+(O.turmB>>1), my=cy+(ch>>1);
      ctx.fillRect(mx-2,my-2,5,5); }
    ctx.globalAlpha=1; }

  /* Strahlen von der Traverse: langsames Schwenken, additiv; unter ruhig feststehend */
  ctx.globalCompositeOperation='lighter';
  for(const lp of O.lampen){ if(!sicht(lp.x,O.strahlB)) continue;
    const sk=(ruhig?Math.sin(lp.ph):Math.sin(S.t*FX.hz(O.schwenkHz)*6.283+lp.ph))*O.schwenk;
    const y0=O.traverse[0]+O.traverse[1]+3, y1=y0+O.strahlH, x1=lp.x+sk*O.strahlH, hb=O.strahlB/2;
    const gr=ctx.createLinearGradient(0,y0,0,y1);
    gr.addColorStop(0,`rgba(${lp.rgb},${O.strahlA*5})`); gr.addColorStop(.7,`rgba(${lp.rgb},${O.strahlA*2})`); gr.addColorStop(1,`rgba(${lp.rgb},0)`);
    ctx.fillStyle=gr; ctx.beginPath(); ctx.moveTo(lp.x-1,y0); ctx.lineTo(lp.x+1,y0); ctx.lineTo(x1+hb,y1); ctx.lineTo(x1-hb,y1); ctx.closePath(); ctx.fill(); }
  ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;

  /* Discokugeln */
  for(const kxx of O.kugeln){ if(!sicht(kxx,8)) continue;
    const ky=O.traverse[0]+O.traverse[1]+O.kugelKette;
    sprite(SPR.kugel,kxx-3,ky);
    ctx.globalAlpha=.5; ctx.fillStyle='#fff'; ctx.fillRect(kxx-1+(ruhig?0:Math.round(Math.sin(S.t*FX.hz(1)*6.283)*1)),ky+1,1,1); ctx.globalAlpha=1; }

  /* DJ-Pult: DJ dahinter, Pult davor */
  { const D=O.dj, py=hi-D.podest;
    if(sicht(D.x,D.b)){
      const pose=ruhig?0:POSEN5[(bt.idx)&3];
      const rows=SIL5[pose===2?1:pose], y=py-D.tisch+3-rows.length+D.dju;
      sprite(rows,D.x-4,y,1,'#08060f');
      ctx.fillStyle=P.neon2; ctx.fillRect(D.x-3,y+1,1,2); ctx.fillRect(D.x+3,y+1,1,2);    // Kopfhoerer
      const tx=D.x-D.b/2+4, tw=D.b-8, ty=py-D.tisch;
      ctx.fillStyle='#1c1628'; ctx.fillRect(tx,ty,tw,D.tisch); ctx.fillStyle=P.stahlLicht; ctx.fillRect(tx,ty,tw,1);
      for(const dx of [tx+5,tx+tw-13]){ ctx.fillStyle='#0a0810'; ctx.fillRect(dx,ty-2,9,3); ctx.fillStyle='#4a4660'; ctx.fillRect(dx+2,ty-2,5,1); }
      ctx.fillStyle='#2a2a38'; ctx.fillRect(D.x-5,ty-4,10,3); ctx.fillStyle=P.neon2; ctx.globalAlpha=.55; ctx.fillRect(D.x-4,ty-4,8,2); ctx.globalAlpha=1;
      for(let i=0;i<D.leds;i++){
        const an=ruhig?.75:(Math.floor(S.t*FX.hz(O.ledHz)+i*.37)%2?.95:.45);
        ctx.globalAlpha=an; ctx.fillStyle=O.glimmFarben[i%O.glimmFarben.length];
        ctx.fillRect(tx+3+i*Math.floor((tw-6)/D.leds),ty+3,3,2); ctx.fillRect(tx+3+i*Math.floor((tw-6)/D.leds),ty+6,3,1); }
      ctx.globalAlpha=1;
    } }

  /* Menge: zwei Reihen am Wandfuss, tanzend im Takt (ausserhalb des DJ-Podests) */
  { const M=O.menge, t0=ORTE[1];
    for(const reihe of M.reihen){
      for(let i=0;;i++){
        const x=t0.von+reihe.x0+i*reihe.abst; if(x>t0.bis-6) break;
        if(x<kx-8||x>kx+W+8) continue;
        if(x>O.dj.x-O.dj.b/2-4&&x<O.dj.x+O.dj.b/2+4) continue;
        const h=hash5(i*3+reihe.fuss);
        silhouette5(x+(h%5)-2,hi+reihe.fuss,h,M.farben[h%M.farben.length],bt,ruhig);
      } } }

  /* Dunst ueber der Tanzflaeche und in der Raucherecke - treibt langsam, unter ruhig still */
  ctx.globalCompositeOperation='source-over';
  for(const d of O.dunst){
    if(!sicht(d.x,d.b)) continue;
    const dr=ruhig?0:Math.sin(S.t*O.dunstTempo+d.ph)*d.drift;
    ctx.globalAlpha=d.a; ctx.drawImage(dunstBild5('dunst5'+d.rgb+d.b,d.b,d.h,d.rgb,1),Math.round(d.x-d.b/2+dr),d.y);
  }
  ctx.globalAlpha=1;
  /* Raucherecke: Raucher am Stehtisch mit Glut (Glut atmet langsam), Neonschrift */
  for(const [rx,rc] of O.raucher){ if(!sicht(rx,10)) continue; sprite(SIL5[0],rx-4,hi-2-SIL5[0].length,1,rc); }
  { const gl=ruhig?.8:.7+Math.sin(S.t*FX.hz(O.glutHz)*6.283)*.3;
    for(const [gx,gy] of O.glut){ if(!sicht(gx,4)) continue;
      ctx.globalAlpha=gl*.35; ctx.fillStyle='#ff7a2a'; ctx.fillRect(gx-1,gy-1,4,3);
      ctx.globalAlpha=gl; ctx.fillRect(gx,gy,2,1); ctx.fillStyle='#ffd070'; ctx.fillRect(gx,gy,1,1); }
    ctx.globalAlpha=1; }
  { const [nx,ny,nt,nc]=O.rauchNeon, a=ruhig?O.rauchNeonA[1]:O.rauchNeonA[0]+(O.rauchNeonA[1]-O.rauchNeonA[0])*(Math.sin(S.t*FX.hz(O.rauchNeonHz)*6.283)*.5+.5);
    if(sicht(nx,50)){ ctx.globalAlpha=.18; ctx.fillStyle=nc; ctx.fillRect(nx-3,ny-3,nt.length*5+5,13); ctx.globalAlpha=a; text(nt,nx,ny,nc); ctx.globalAlpha=1; } }
  /* Klos: Schilder, Schlange vor der Damentoilette */
  for(const [sx,st] of O.kloSchilder){ if(sicht(sx,40)) text(st,sx,TUNE.ort.kloSchildY,'#c8f0f0'); }
  for(const qx of O.schlange){ if(sicht(qx,10)) sprite(SIL5[0],qx-4,hi-2-SIL5[0].length,1,'#080c10'); }
  /* Rauch steigt in der Raucherecke auf (Schleife aus Zeit und Index, still unter ruhig) */
  for(let i=0;i<O.rauch.n;i++){
    const R=O.rauch, x=R.x0+i*R.abst+(hash5(i)%7), z=ruhig?(i*.37)%1:((S.t*R.tempo/R.h+i*.29)%1);
    ctx.globalAlpha=R.a*Math.sin(z*Math.PI);
    ctx.drawImage(dunstBild5('rauch5',R.b,R.bh,'200,200,210',1),Math.round(x-R.b/2),Math.round(R.y0-z*R.h));
  }
  ctx.globalAlpha=1;
}

function zeichneClub(){
  const kx=Math.round(S.kamX);
  ctx.save(); ctx.translate(-kx,0);

  zeichneOrt5(kx);
  /* Raumnamen zuletzt: Strahlen, Tuerme und Dunst decken sie sonst zu. */
  for(const o of ORTE) text(o.name,o.von+6,TUNE.raumNameY,TUNE.raumNameFarbe);

  const naechst=S.modus==='spiel'?naechstesZiel():null;
  const blink=Math.floor(S.t*4)%2===0;
  const liste=[];
  const schatten=(x,t)=>{ ctx.globalAlpha=.24; ctx.fillStyle='#000';
    ctx.fillRect(Math.round(x-3),Math.round(bodenY(t)),7,1); ctx.globalAlpha=1; };

  const bt5=beat5(), ruhig5=FX.ruhig(), OM=TUNE.ort.menge;
  for(const tz of TANZER){
    liste.push({t:tz.t, mal:()=>{
      const h=Math.round(tz.seed*10), rows=ruhig5?SIL5[0]:SIL5[POSEN5[(bt5.idx+(h%4))&3]];
      const y=Math.round(bodenY(tz.t))-rows.length;
      outline(rows,tz.x-4,y,1,.5); silhouette5(tz.x,bodenY(tz.t),h,OM.vorn[h%OM.vorn.length],bt5,ruhig5);
    }});
  }

  /* Bar und Waschbecken stehen an der Rueckwand */
  liste.push({t:BARTHEKE.t, mal:()=>{
    /* Der Schankplatz: Glaeser auf der Theke im Warmlicht. Der Name BAR steht schon als Raumname an der Wand. */
    const y=Math.round(bodenY(BARTHEKE.t))-TUNE.ort.theke[2]-3;
    ctx.globalAlpha=.22; ctx.fillStyle='#ffb85a'; ctx.fillRect(BARTHEKE.x-10,y-1,22,5); ctx.globalAlpha=1;
    for(let i=0;i<3;i++){ ctx.fillStyle=P.glas; ctx.fillRect(BARTHEKE.x-6+i*5,y,3,4); ctx.fillStyle='#ffffff44'; ctx.fillRect(BARTHEKE.x-6+i*5,y,1,4); }
    if(naechst&&naechst.obj===BARTHEKE&&blink) text(aktionsMarke(),BARTHEKE.x-2,y-10,P.gold);
  }});
  liste.push({t:WASCHBECKEN.t, mal:()=>{
    const y=bodenY(WASCHBECKEN.t)-SPR.waschbecken.length;
    sprite(SPR.waschbecken,WASCHBECKEN.x-3,y);
    if(naechst&&naechst.obj===WASCHBECKEN&&blink) text(aktionsMarke(),WASCHBECKEN.x-1,y-8,P.gold);
  }});
  liste.push({t:AUSGANG.t, mal:()=>{
    const y=bodenY(AUSGANG.t)-SPR.tuer.length;
    sprite(SPR.tuer,AUSGANG.x-4,y);
    text('AFTERHOUR',AUSGANG.x-textW('AFTERHOUR')/2,y-8,P.gold);
    if(naechst&&naechst.obj===AUSGANG&&blink) text(aktionsMarke(),AUSGANG.x-1,y-16,P.gold);
  }});
  /* Garderobe am Eingang - gleicher Tresen wie die Bar, wiederverwendet. */
  liste.push({t:GARDEROBE.t, mal:()=>{
    const y=bodenY(GARDEROBE.t)-4;
    outline(SPR.theke,GARDEROBE.x-6,y,1,.5); sprite(SPR.theke,GARDEROBE.x-6,y);
    text('GARDEROBE',GARDEROBE.x-textW('GARDEROBE')/2,y-10,P.dim);
    if(naechst&&naechst.obj===GARDEROBE&&blink) text(aktionsMarke(),GARDEROBE.x-2,y-18,P.gold);
  }});
  MOMENT.zeichneFund && liste.push({t:FOTO5.t, mal:()=>{
    MOMENT.zeichneFund(FOTO5.x-4,bodenY(FOTO5.t)-9,5);
    if(!MOMENT.hat(5)&&naechst&&naechst.obj===FOTO5&&blink) text(aktionsMarke(),FOTO5.x-2,bodenY(FOTO5.t)-17,P.gold);
  }});
  /* Raucherecke - vorhandener Tanzer-Umriss, nur eingefaerbt. */
  for(const r of [RAUCHER1,RAUCHER2]){
    liste.push({t:r.t, mal:()=>{
      const y=bodenY(r.t)-SPR.tanzer.length;
      schatten(r.x,r.t);
      sprite(SPR.tanzer,r.x-3,y,1,r===RAUCHER1?'#8a6a3a':'#5a4632');
      if(naechst&&naechst.obj===r&&blink) text(aktionsMarke(),r.x-2,y-9,P.gold);
    }});
  }
  /* Hinterausgang: Kisten als reine Deko, der Lieferant nutzt den
     vorhandenen Handlanger-Umriss. */
  for(const k of KISTEN){
    liste.push({t:k.t, mal:()=>{
      /* Gestapelt bis in die sonst leere Wand hinein - eine einzelne
         Kiste am Boden geht im Gewusel der Tuer unter (siehe Messung
         in NACHT-TODO.md). */
      const boden=bodenY(k.t);
      for(let i=0;i<4;i++){
        const y=boden-6-i*7;
        ctx.fillStyle='#8a6a3a'; ctx.fillRect(k.x-4,y-5,9,5);
        ctx.fillStyle='#c8a868'; ctx.fillRect(k.x-4,y-5,9,1);
        ctx.fillStyle='#4a3a2a'; ctx.fillRect(k.x-4,y,9,1);
      }
    }});
  }
  liste.push({t:LIEFERANT.t, mal:()=>{
    const y=bodenY(LIEFERANT.t)-SPR.handlanger.length;
    schatten(LIEFERANT.x,LIEFERANT.t);
    sprite(SPR.handlanger,LIEFERANT.x-3,y);
    if(naechst&&naechst.obj===LIEFERANT&&blink) text(aktionsMarke(),LIEFERANT.x-2,y-9,P.gold);
  }});

  for(const z of ZIELE){
    if(z.weg) continue;
    liste.push({t:z.t, mal:()=>{
      const rows=SPR[z.spr], y=bodenY(z.t)-rows.length;
      schatten(z.x,z.t);
      outline(rows,z.x-3,y,1,.55); sprite(rows,z.x-3,y);
      /* Name nur in der Naehe - sonst ist das Bild voller Beschriftung */
      if(Math.abs(z.x-S.x)<60){
        const farbe={offen:P.weiss,ja:P.gold,nummer:P.gruen,nett:P.dim,nein:P.rot,weg:P.dunkel}[z.stand];
        text(z.name,z.x+3-textW(z.name)/2,y-9,farbe);
        if(z.stand==='weg') text('MIT MARVIN',z.x+3-textW('MIT MARVIN')/2,y-16,P.dunkel);
      }
      if(naechst&&naechst.obj===z&&blink) text(aktionsMarke(),z.x+2,y-16,P.gold);
    }});
  }
  liste.push({t:JULE.t, mal:()=>{
    const rows=SPR.lena, y=bodenY(JULE.t)-rows.length;
    schatten(JULE.x,JULE.t); sprite(rows,JULE.x-3,y);
    if(Math.abs(JULE.x-S.x)<40) text('JULE',JULE.x+3-textW('JULE')/2,y-9,P.dunkel);
  }});

  const m=S.marvin;
  if(m.da&&!m.fertig&&S.modus!=='kloppe'){
    liste.push({t:m.t, mal:()=>{
      const lauf=laufBild(m);
      const rows=lauf>=0?gehBeine(SPR.marvin,lauf):SPR.marvin, y=bodenY(m.t)-rows.length;
      schatten(m.x,m.t);
      outline(rows,m.x-3,y,1,.6);
      if(m.blick<0) spriteFlip(rows,m.x-3,y,1,m.wut?'#ff8080':null);
      else sprite(rows,m.x-3,y,1,m.wut?'#ff8080':null);
      /* Eine Zeile hoeher als die Namen der anderen - er steht meistens
         direkt neben jemandem, und dann lagen beide Namen uebereinander. */
      if(Math.abs(m.x-S.x)<80) text('MARVIN',m.x+3-textW('MARVIN')/2,y-17,m.wut?P.rot:P.dim);
      /* Wie lange er schon bei ihr steht - man soll sehen, dass es eng wird */
      if(m.beiT>0&&m.ziel){
        const f=Math.min(1,m.beiT/(TUNE.marvinNimmt*schwer().frist));
        ctx.fillStyle='#2a2440'; ctx.fillRect(Math.round(m.x-5),y-8,11,2);
        ctx.fillStyle=P.rot; ctx.fillRect(Math.round(m.x-5),y-8,Math.round(11*f),2);
      }
    }});
  }

  if(S.modus==='kloppe') zeichneKloppe(liste);
  else liste.push({t:S.tiefe, mal:()=>{
    let rows;
    /* Tanzpose: kurz hoch und zur Seite versetzt (Treffer im Takt) */
    const tanzt=S.tanzPoseT>0;
    if(S.stolpernT>0||tanzt) rows=SPR.steh;
    else if(tempo2D(S.vx,S.vt)>12) rows=SPR.geh[Math.floor(S.gehPhase)%4];
    else rows=SPR.steh;
    const tint=S.stolpernT>0?'#ff4d4d':(S.confidenceT>0?'#ffd447':null);
    const hub=tanzt?3:0, seite=tanzt?S.tanzSeite:0;
    const y=bodenY(S.tiefe)-rows.length-hub;
    schatten(S.x,S.tiefe);
    outline(rows,S.x-3+seite,y,1,.6);
    if(S.blick<0) spriteFlip(rows,S.x-3+seite,y,1,tint); else sprite(rows,S.x-3+seite,y,1,tint);
    if(naechst&&naechst.art==='tanzen'&&blink) text(aktionsMarke(),Math.round(S.x)-1,y-8,P.gold);
  }});

  zeichneNachTiefe(liste);
  ctx.restore();

  const p=S.pegel/100;
  ctx.globalAlpha=Math.min(1,.5+p*.4);
  ctx.drawImage(verlauf('vig',W,H,g=>{
    const gr=g.createRadialGradient(W/2,H*.55,44,W/2,H*.55,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.globalAlpha=1;
}

/* Die Schlaegerei. Im Stroboskop ist das Ausholen oft nicht zu sehen -
   das ist Absicht und steht so im Plan: schlechte Sicht, Leute im Weg. */
function zeichneKloppe(liste){
  zeichneTiefenlinien(Math.round(S.kamX)-4,Math.round(S.kamX)+W+4);
  for(const g of S.gegner) zeichneTiefenMarke(g,S.ich);
  const malK=(k,steh,grund)=>liste.push({t:k.t, mal:()=>{
    const lauf=laufBild(k);
    let rows=steh;
    if(lauf>=0&&(k.zustand==='frei'||k.zustand==='block')) rows=steh===SPR.steh?SPR.geh[lauf]:gehBeine(steh,lauf);
    const y=bodenY(k.t)-rows.length+(k.zustand==='rolle'?3:0);
    const blinkt=k.unverwundbar>0&&Math.floor(S.t*2*FX.hz(3))%2===0;
    const tint=k.zustand==='block'?'#42d9ff':k.zustand==='ausholen'?P.gold:
               k.zustand==='getroffen'?'#ff8080':blinkt?'#ffffff':grund;
    ctx.globalAlpha=.24; ctx.fillStyle='#000';
    ctx.fillRect(Math.round(k.x-3),Math.round(bodenY(k.t)),7,1); ctx.globalAlpha=1;
    outline(rows,k.x-3,y,1,.6);
    if(k.blick<0) spriteFlip(rows,k.x-3,y,1,tint); else sprite(rows,k.x-3,y,1,tint);
    if(k!==S.ich) for(let i=0;i<k.maxHp;i++){
      ctx.fillStyle=i<k.hp?P.rot:'#2a2440'; ctx.fillRect(Math.round(k.x-4+i*3),y-6,2,2); }
  }});
  for(const g of S.gegner) if(g.hp>0) malK(g, g.marvin?SPR.marvin:SPR.handlanger, null);
  if(S.ich) malK(S.ich, SPR.steh, null);
}

/* ---- HUD ---- */
function hud(){
  /* Uhr */
  const std=Math.floor(S.minute/60)%24, min=Math.floor(S.minute%60);
  const uhr=std+':'+String(min).padStart(2,'0');
  const knapp=S.minute>=TUNE.endMinute-10;
  text(uhr,W-textW(uhr)-6,6,knapp&&Math.floor(S.t*4)%2===0?P.rot:(knapp?P.gold:P.dim));

  /* Pegel */
  const bw=64,bx=(W-bw)/2,by=6, p=S.pegel/100;
  ctx.fillStyle='#000a'; ctx.fillRect(bx-2,by-2,bw+4,8);
  ctx.fillStyle='#2a2440'; ctx.fillRect(bx,by,bw,4);
  ctx.fillStyle=p<.35?P.neon2:p<.7?P.gold:P.rot;
  ctx.fillRect(bx,by,Math.round(bw*p),4);
  ctx.fillStyle=P.gruen; ctx.fillRect(bx+Math.round(bw*TUNE.mutAb/100),by-1,1,6);
  text('PEGEL',bx+(bw-textW('PEGEL'))/2,by+6,P.dunkel);

  /* Erfolge und Ruf - der Ruf entscheidet, welche Antworten noch gehen */
  text('ERFOLGE '+S.erfolge,6,6,P.weiss);
  text('RUF '+Math.round(wert('ruf')),6,14,wert('ruf')<40?P.rot:P.dim);
  if(S.modus==='kloppe'&&S.ich){
    for(let i=0;i<S.ich.maxHp;i++){ ctx.fillStyle=i<S.ich.hp?P.rot:'#2a2440'; ctx.fillRect(6+i*7,24,5,4); }
    ctx.fillStyle='#2a2440'; ctx.fillRect(6,31,54,3);
    ctx.fillStyle=S.ich.ausdauer<KAMPF.ausdauerSchlag?P.rot:P.neon2;
    ctx.fillRect(6,31,Math.round(54*S.ich.ausdauer/KAMPF.ausdauerMax),3);
    zeichneAusholbalken(naechsterAngreifer(S.gegner,S.ich),null,40);
  }

  /* Status */
  if(S.modus!=='kloppe'){
    if(S.confidenceT>0&&Math.floor(S.t*3)%2===0) text('CONFIDENCE',6,24,P.gold);
    if(S.geknicktT>0&&Math.floor(S.t*3)%2===0) text('GEKNICKT',6,24,P.rot);
  }

  if(S.meldungT>0){ ctx.globalAlpha=Math.min(1,S.meldungT*2);
    textGlowC(S.meldung,H-30,P.weiss,1); ctx.globalAlpha=1; }
  if(S.hinweisT>0){ ctx.globalAlpha=Math.min(1,S.hinweisT);
    const hy=S.modus==='mini'?40:H-20;
    textGlowC(S.hinweis,hy,P.gold,1); ctx.globalAlpha=1; }

  /* Minispiel-Leiste */
  if(S.modus==='mini'){
    const m=S.mini, breite=TUNE.minigameBreite, fenster=aktuellesFenster(), tempo=aktuellesTempo();
    const pos=markerPos(S.t-m.t0,tempo,breite);
    const bx2=Math.round((W-breite)/2), by2=H-24;
    ctx.fillStyle='#000000cc'; ctx.fillRect(0,H-44,W,44);
    ctx.fillStyle=P.neon; ctx.fillRect(0,H-44,W,1);
    text(m.art==='ex'?'AUF EX':'TANZEN MIT '+m.ziel.name,8,H-38,P.neon2);
    const rundenZiel=m.art==='ex'?1:TUNE.ansprechRunden;
    text('RUNDE '+(m.runden+1)+'/'+rundenZiel,W-textW('RUNDE '+(m.runden+1)+'/'+rundenZiel)-6,H-38,P.dim);
    ctx.fillStyle='#2a2440'; ctx.fillRect(bx2,by2,breite,6);
    ctx.fillStyle=P.gruen; ctx.fillRect(Math.round(bx2+m.mitte-fenster/2),by2,Math.round(fenster),6);
    ctx.fillStyle=P.weiss; ctx.fillRect(Math.round(bx2+pos)-1,by2-2,2,10);
    if(Math.floor(S.t*2)%2===0){ const et=tasteText('E TREFFEN','JETZT TREFFEN'); text(et,W-textW(et)-6,H-12,P.gold); }
  }
}

/* ---- Bildschirme ---- */
function titelbild(){
  ctx.fillStyle='#08060f'; ctx.fillRect(0,0,W,H);
  for(let i=0;i<44;i++){ ctx.fillStyle=i%6===0?'#2a2440':'#151020';
    ctx.fillRect((i*83)%W,(i*47)%H,1,1); }
  textGlowC('CLUB',22,P.neon,3);
  textC('LEVEL 5 - STROBOSKOP',44,P.dim);
  const zeilen=['AUF DER TANZFLAECHE SIEHT MAN NICHTS','WAS DU SAGST, ENTSCHEIDET','UND MARVIN IST AUCH HIER'];
  zeilen.forEach((z,i)=>textC(z,66+i*10,i===2?P.gold:P.weiss));
  const st=IS_TOUCH?[['STICK','LAUFEN'],['KNOPF','REDEN, TRINKEN, TUER']]
                   :[['WASD','LAUFEN'],['E','REDEN, TRINKEN, TUER']];
  st.forEach((z,i)=>{ text(z[0],70,112+i*9,P.gold); text(z[1],104,112+i*9,P.dim); });
  const crew=ladeCrew();
  if(crew.length) textC('DABEI: '+crew.join(', '),140,P.neon2);
  if(Math.floor(S.t*1.6)%2===0) textGlowC(IS_TOUCH?'TIPPEN ZUM START':'E ODER LEERTASTE',H-19,P.weiss,1);
  if(!IS_TOUCH){
    const a='TASTE 1    LEVEL 1 - DIE SCHULE';
    text(a,(W-textW(a))/2,H-8,P.dunkel);
  }
}
function zeichneIntro(){
  ctx.fillStyle='#0a0812'; ctx.fillRect(0,0,W,H);
  const m=Math.round(W/2);
  ctx.fillStyle='#241a30'; ctx.fillRect(0,30,W,100);
  ctx.fillStyle='#1d1727'; ctx.fillRect(0,130,W,H-130);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,130,W,1);
  const puls=(Math.sin(S.t*5)*.5+.5);
  ctx.globalAlpha=.14+puls*.12;
  ctx.drawImage(verlauf('introlicht5',220,110,g=>{
    const gr=g.createRadialGradient(110,14,4,110,14,96);
    gr.addColorStop(0,'rgba(255,60,180,1)'); gr.addColorStop(1,'rgba(255,60,180,0)');
    g.fillStyle=gr; g.fillRect(0,0,220,110); }),m-110,30);
  ctx.globalAlpha=1;
  sprite(SPR.dj,m-70,130-14);
  sprite(SPR.tanzer,m-6,130-5);
  sprite(SPR.tanzer,m+16,130-5);
  sprite(SPR.steh,m+40,130-13);
  ctx.drawImage(verlauf('introvig5',W,H,g=>{
    const gr=g.createRadialGradient(m,80,40,m,80,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.82)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.fillStyle='#000000cc'; ctx.fillRect(0,H-38,W,38);
  ctx.fillStyle=P.neon; ctx.fillRect(0,H-38,W,1);
  if(S.szene<INTRO.length) textC(INTRO[S.szene].txt,H-24,P.weiss);
  if(!IS_TOUCH&&Math.floor(S.t*2)%2===0) text('E WEITER',W-textW('E WEITER')-6,H-10,P.dunkel);
  zeichneUeberspringen(S.skipT,INTRO_SKIP);
}
function bildschirme(){
  if(S.modus==='pause'){
    ctx.fillStyle='#000000bb'; ctx.fillRect(0,0,W,H);
    textGlowC('PAUSE',76,P.weiss,3); textC(tasteText('P ZUM WEITERSPIELEN','MENUE ZU: WEITER'),100,P.dim);
  }
  if(S.modus==='cutscene'){
    ctx.fillStyle='#000000aa'; ctx.fillRect(0,H-40,W,40);
    ctx.fillStyle=P.neon; ctx.fillRect(0,H-40,W,1);
    const s=S.szenen[S.szene];
    if(s&&s.txt) textC(s.txt,H-26,P.weiss);
    if(Math.floor(S.t*2)%2===0){ const ut=tasteText('E HALTEN ZUM UEBERSPRINGEN','HALTEN ZUM UEBERSPRINGEN'); text(ut,W-textW(ut)-6,H-10,P.dunkel); }
  }
  if(S.modus==='ende'){
    ctx.fillStyle='#000000dd'; ctx.fillRect(0,0,W,H);
    if(S.gewonnen){
      textGlowC('LEVEL 5 GESCHAFFT',34,P.gold,2);
      textC('DU BIST DRAUSSEN RICHTUNG AFTERHOUR.',56,P.weiss);
      const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
      textC('ZEIT  '+min+':'+String(sek).padStart(2,'0'),74,S.neueBestzeit?P.gold:P.dim);
      if(S.neueBestzeit) textC('NEUE BESTZEIT',84,P.gold);
      textC('ERFOLGE  '+S.erfolge+'   RUF  '+Math.round(wert('ruf')),96,P.dim);
      textC('PEGEL  '+Math.round(S.pegel),106,P.dim);
      const crew=ladeCrew();
      if(crew.length) textC('DABEI: '+crew.join(', '),120,P.neon2);
      if(Math.floor(S.t*2)%2===0) textGlowC(IS_TOUCH?'TIPPEN  WEITER ZU LEVEL 6':'E  WEITER ZU LEVEL 6',134,P.gruen,1);
    } else {
      textGlowC('VERPASST',48,P.rot,3);
      textC(S.faenger||'',74,P.weiss);
    }
    if(!S.gewonnen&&Math.floor(S.t*2)%2===0) textC(IS_TOUCH?'TIPPEN FUER NEUSTART':'LEERTASTE FUER NEUSTART',H-18,P.gold);
  }
}

/* ==========================================================================
   SCHLEIFE
   ========================================================================== */


starteSchleife();
