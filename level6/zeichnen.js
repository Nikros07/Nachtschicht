/* ============================================================================
   NACHTSCHICHT - LEVEL 6: AFTERHOUR - level6/zeichnen.js
   Zeichnen: draw und am Ende starteSchleife().
   Teil von level6.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   ========================================================================== */
/* ==========================================================================
   ZEICHNEN
   ========================================================================== */
function draw(dt){
  ctx.fillStyle=P.ink; ctx.fillRect(0,0,W,H);
  if(S.modus==='titel'){ titelbild(); return; }
  if(S.modus==='intro'){ zeichneIntro(); return; }

  /* 1) Die Szene unverzerrt in einen Hilfs-Canvas zeichnen */
  sicherWarp(); sicherTrail(false);
  warpCtx.clearRect(0,0,W,H);
  const echt=ctx; ctx=warpCtx;
  zeichneFlur();
  ctx=echt;

  /* 2) Nachbild-Puffer leicht ausblenden, dann die neue Szene wellenfoermig
     hineinkopieren - Zeile fuer Zeile mit einem eigenen Sinus-Versatz.
     Das ergibt gleichzeitig das Wabern UND die Echo-Schweife. */
  /* Verzerrung und Nachbild nur ueber FX: bei Flackerschutz/ohne Wackeln steht das Bild. */
  const fade=FX.ruhig()?1:Math.max(0.12,TUNE.trailFadeBasis-(S.pegel/100)*TUNE.trailFadePegel);
  trailCtx.fillStyle=`rgba(8,6,15,${fade.toFixed(3)})`;
  trailCtx.fillRect(0,0,W,H);
  const staerke=FX.ruhig()?0:FX.wackel(TUNE.basisWelle+(S.pegel/100)*TUNE.pegelWelle);
  for(let y=0;y<H;y++){
    const off=Math.sin(S.t*TUNE.wellenSpeed+y*TUNE.wellenFreq)*staerke;
    trailCtx.drawImage(warpCV,0,y,W,1,Math.round(off),y,W,1);
  }
  ctx.drawImage(trailCV,0,0);

  /* 3) Farbwasch, staerker mit dem Pegel */
  const wasch=TUNE.farbwaschBasis+(S.pegel/100)*TUNE.farbwaschPegel;
  ctx.globalAlpha=wasch;
  ctx.fillStyle=Math.sin(S.t*0.6)>0?P.neon:P.neon2;
  ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=1;

  /* 4) Alles Bedienbare bleibt scharf - egal wie stark es gerade wabert */
  zeichnePrompts();
  hud();
  if(S.blitz>0){ ctx.fillStyle=`rgba(255,255,255,${FX.blitz(S.blitz*.5).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  bildschirme();
  erzaehlZeichne();
}

/* ---- Kulisse: kleine Zeichner (alle auf den Backcanvas g), Daten in TUNE.kulisse ---- */
const kulZ=i=>{ const v=Math.sin(i*127.1+311.7)*43758.5453; return v-Math.floor(v); };
const KUL_BUECHER=['#c0556a','#5a7fd0','#d8b04a','#5fbf8f','#9a6fd0','#d0763a'];
const KUL_ART={ kreidetafel:'e', periodentafel:'e', kolben:'e', korb:'e', sprossenwand:'e', regal:'e', rohre:'e',
  lichterkette:'s', flaschen:'s', lautsprecher:'s', matratze:'s' };
const KUL={
  kreidetafel(g,d){
    g.fillStyle=P.holz; g.fillRect(d.x-1,d.y-1,d.w+2,d.h+2);
    g.fillStyle=P.tafelGruen; g.fillRect(d.x,d.y,d.w,d.h);
    g.fillStyle=P.kreide;
    for(let z=0;z<4;z++){ const l=Math.round(d.w*(.35+.5*kulZ(d.seed*9+z))); g.fillRect(d.x+4,d.y+5+z*7,l,1); }
    g.fillRect(d.x+d.w-14,d.y+d.h-9,3,1); g.fillRect(d.x+d.w-13,d.y+d.h-10,1,3);   // ein Plus
    g.fillRect(d.x+3,d.y+d.h+1,7,1);                                                // Kreidestueck
  },
  periodentafel(g,d){
    const zeilen=[[0,17],[0,1,12,13,14,15,16,17],[0,1,12,13,14,15,16,17]];
    for(let r=3;r<7;r++){ const z=[]; for(let c=0;c<18;c++) z.push(c); zeilen.push(z); }
    g.fillStyle='#0d0a14'; g.fillRect(d.x-2,d.y-2,18*4+3,7*4+3);
    const farben=[P.glas,P.glas,P.glas,P.glas,P.glas,P.glas,P.gold];   // fast ein Ton: Erinnerung, kein Blickfang
    zeilen.forEach((z,r)=>z.forEach(c=>{ g.fillStyle=farben[Math.floor(kulZ(r*18+c)*farben.length)];
      g.globalAlpha=TUNE.kulisse.erinnerungAlpha*.45; g.fillRect(d.x+c*4,d.y+r*4,3,3); }));
  },
  kolben(g,d){
    const k=d.klein?.75:1, x=d.x, y=d.y, f=(a,b,w,h)=>g.fillRect(x+a*k|0,y+b*k|0,Math.max(1,w*k|0),Math.max(1,h*k|0));
    g.fillStyle=P.glas; f(3,0,4,1); f(4,1,2,4);
    for(let r=0;r<7;r++){ const w=4+r*2, w2=Math.min(w,12); f(5-w2/2+1,5+r,w2,1); }
    g.fillStyle=P.gruen; f(-1,10,12,2);
  },
  regal(g,d){
    g.fillStyle=P.holz; g.fillRect(d.x,d.y,d.w,d.h);
    g.fillStyle='#1a1224'; g.fillRect(d.x+2,d.y+2,d.w-4,d.h-4);
    const fach=Math.floor((d.h-2)/14);
    for(let f=0;f<fach;f++){ const yb=d.y+2+(f+1)*14-2; let x=d.x+3;
      g.fillStyle=P.holz; g.fillRect(d.x+2,yb,d.w-4,2);
      for(let i=0;x<d.x+d.w-6;i++){ const w=2+Math.floor(kulZ(f*40+i)*3), h=8+Math.floor(kulZ(f*77+i)*4);
        g.fillStyle=KUL_BUECHER[Math.floor(kulZ(f*13+i*3)*KUL_BUECHER.length)];
        g.fillRect(x,yb-h,w,h); x+=w+(kulZ(i+f)>.8?3:0); } }
  },
  korb(g,d){
    g.fillStyle=P.kreide; g.fillRect(d.x,d.y,24,1); g.fillRect(d.x,d.y+13,24,1); g.fillRect(d.x,d.y,1,14); g.fillRect(d.x+23,d.y,1,14);
    g.fillRect(d.x+8,d.y+7,8,1); g.fillRect(d.x+8,d.y+4,1,4); g.fillRect(d.x+15,d.y+4,1,4); g.fillRect(d.x+8,d.y+4,8,1);
    g.fillStyle=P.orange; g.fillRect(d.x+6,d.y+14,12,1);
    g.fillStyle=P.kreide;
    for(let r=0;r<5;r++){ g.fillRect(d.x+7+r%2,d.y+15+r*2,10-2*(r%2),1); g.fillRect(d.x+7+r,d.y+15+r*2,1,2); g.fillRect(d.x+16-r,d.y+15+r*2,1,2); }
  },
  sprossenwand(g,d){
    g.fillStyle=P.holz; g.fillRect(d.x,d.y,2,d.h); g.fillRect(d.x+d.w-2,d.y,2,d.h);
    for(let y=d.y+3;y<d.y+d.h;y+=5) g.fillRect(d.x,y,d.w,1);
  },
  rohre(g,d){
    const h=(y)=>{ g.fillStyle=P.rohr; g.fillRect(d.x,y,d.w,3); g.fillStyle=P.kreide; g.fillRect(d.x,y,d.w,1); };
    h(d.y); h(d.y+9);
    g.fillStyle=P.rohr; g.fillRect(d.x+d.v,d.y,4,58); g.fillStyle=P.kreide; g.fillRect(d.x+d.v,d.y,1,58);
    for(let x=d.x+20;x<d.x+d.w-6;x+=44){ g.fillStyle=P.rohr; g.fillRect(x,d.y-2,4,7); g.fillRect(x+6,d.y+7,4,7); }
    g.fillStyle=P.neon2; g.fillRect(d.x+d.v+1,d.y+62,2,2);                     // ein Tropfen
  },
  lichterkette(g,d){
    const farben=[P.gold,P.neon,P.neon2,P.gruen], n=Math.floor((d.x2-d.x)/8), tief=7;
    for(let i=0;i<=n;i++){ const u=i/n, x=Math.round(d.x+u*(d.x2-d.x)), y=Math.round(d.y+tief*Math.sin(Math.PI*u));
      g.fillStyle=P.dunkel; g.fillRect(x-4,y,8,1);
      g.fillStyle=farben[i%4]; g.fillRect(x-1,y+1,2,2); }
  },
  flaschen(g,d){
    for(let i=0;i<d.n;i++){ const x=d.x+i*7+(i%2), h=7+(i%3)*2;
      g.fillStyle=P.flasche; g.fillRect(x,d.y+8-h,3,h); g.fillRect(x+1,d.y+8-h-3,1,3);
      g.fillStyle=P.kreide; g.fillRect(x,d.y+8-h+2,1,2); }
  },
  lautsprecher(g,d){
    g.fillStyle='#0d0a14'; g.fillRect(d.x,d.y,14,22);
    g.fillStyle=P.dunkel; g.fillRect(d.x+1,d.y+1,12,20);
    g.fillStyle='#0d0a14'; g.fillRect(d.x+4,d.y+3,6,4); g.fillRect(d.x+3,d.y+9,8,8);
    g.fillStyle=P.dim; g.fillRect(d.x+5,d.y+4,4,2); g.fillRect(d.x+5,d.y+11,4,4);
  },
  matratze(g,d){
    g.fillStyle='#0d0a14'; g.fillRect(d.x,d.y,16,24);
    g.fillStyle=P.matratze; g.fillRect(d.x+1,d.y+1,14,22);
    g.fillStyle=P.dunkel; for(let y=d.y+5;y<d.y+22;y+=6) g.fillRect(d.x+1,y,14,1);
    g.fillStyle=P.kreide; g.fillRect(d.x+3,d.y+2,10,2);                          // Kissen
  },
};

/* Wand, Boden, weiche Uebergaenge, Lichtflecken und alle Kulissen-Dinge: ein Mal. */
function malKulisse(g){
  const K=TUNE.kulisse, hi=TIEFE.hinten, u=K.ueberblend;
  for(const o of ORTE){
    g.fillStyle=o.wand; g.fillRect(o.von,20,o.bis-o.von,hi-20);
    g.fillStyle=o.boden; g.fillRect(o.von,hi,o.bis-o.von,H-hi);
  }
  for(let i=0;i<ORTE.length-1;i++){
    const a=ORTE[i], b=ORTE[i+1], x=a.bis;
    for(const [y0,y1,k] of [[20,hi,'wand'],[hi,H,'boden']]){
      const gr=g.createLinearGradient(x-u,0,x+u,0); gr.addColorStop(0,a[k]); gr.addColorStop(1,b[k]);
      g.fillStyle=gr; g.fillRect(x-u,y0,2*u,y1-y0);
    }
  }
  /* Deckenschatten oben, Dunkel am Wandfuss */
  const ds=g.createLinearGradient(0,20,0,hi);
  ds.addColorStop(0,`rgba(0,0,0,${K.obenDunkel})`); ds.addColorStop(.45,'rgba(0,0,0,0)');
  ds.addColorStop(.8,'rgba(0,0,0,0)'); ds.addColorStop(1,'rgba(0,0,0,.28)');
  g.fillStyle=ds; g.fillRect(0,20,LEVEL_B,hi-20);
  /* Lichtfleck je Raum, in der Farbe des Raums */
  for(const o of ORTE){
    const cx=(o.von+o.bis)/2, r=K.glanzRadius;
    const gr=g.createRadialGradient(cx,86,4,cx,86,r);
    gr.addColorStop(0,`rgba(${o.glanz},${K.glanzAlpha})`); gr.addColorStop(1,`rgba(${o.glanz},0)`);
    g.fillStyle=gr; g.fillRect(o.von-20,20,o.bis-o.von+40,hi-20);
  }
  g.fillStyle=P.bodenKante; g.fillRect(0,hi,LEVEL_B,1);
  for(const d of K.dinge){
    g.globalAlpha=KUL_ART[d.art]==='e'?K.erinnerungAlpha:K.spurAlpha;
    KUL[d.art](g,d);
  }
  g.globalAlpha=1;
}

/* Ruhig treibender Staub: rein aus der Zeit berechnet, weiche Ein- und Ausblendung,
   bei Flackerschutz steht er. Je hoeher der Pegel, desto mehr Schwebendes. */
function zeichneStaub(kx){
  const T=TUNE.kulisse.staub, t=FX.ruhig()?0:S.t, mehr=1+T.pegelPlus*S.pegel/100, hoehe=H-34;
  ctx.fillStyle=P.staub;
  for(let i=0;i<T.anzahl;i++){
    const a=kulZ(i*3.1), b=kulZ(i*5.7+1), c=kulZ(i*7.3+2);
    const x=(((a*LEVEL_B+T.tempo*(.4+c)*t)%LEVEL_B)+LEVEL_B)%LEVEL_B+Math.sin(t*.4+b*6.283)*T.schweb;
    if(x<kx-3||x>kx+W+3) continue;
    const ph=(((b-t*T.steig*(.3+c)/hoehe)%1)+1)%1, y=24+ph*hoehe+Math.sin(t*.3+a*6.283)*T.schweb;
    const rand=Math.min(1,x/40,(LEVEL_B-x)/40);
    ctx.globalAlpha=Math.min(.9,T.alpha*mehr*rand*Math.sin(Math.PI*ph)*(.55+.45*Math.sin(t*.5+a*20)));
    ctx.fillRect(Math.round(x),Math.round(y),c>.8?2:1,c>.8?2:1);
  }
  ctx.globalAlpha=1;
}

function zeichneFlur(){
  ctx.save();
  const kx=Math.round(S.kamX);
  ctx.translate(-kx,0);

  /* Wand und Boden samt Erinnerungen: einmal gebacken, hier nur der sichtbare Ausschnitt. */
  ctx.drawImage(verlauf('ort6',LEVEL_B,H,malKulisse),kx,0,W,H,kx,0,W,H);
  for(const o of ORTE){
    /* Raumname unter der Uhrenreihe (y 50), nicht in der HUD-Zone: bei y 26 lag er unter der Erinnerungsliste und unter WACH (Screenshot-Pruefung 03.11.). */
    text(raumName(o),o.von+6,50,'#ffffff60');
  }
  zeichneStaub(kx);
  /* Dieselbe Tafel, zweimal - der Raum wiederholt sich absichtlich */
  sprite(SPR.tafel,260,TIEFE.hinten-34);
  sprite(SPR.tafel,640,TIEFE.hinten-34);
  /* Die Wand am Ende des zweiten Raum 101 - sichtbar, solange sie gilt */
  if(!S.erledigt[SCHLEIFE.braucht]){
    ctx.globalAlpha=.35+Math.sin(S.t*3)*.15;
    for(let y=TIEFE.hinten-10;y<H;y+=14) sprite(SPR.wand,SCHLEIFE.x+4,y-14);
    ctx.globalAlpha=1;
  }

  /* Wanduhren: alle stehen auf 17:30 */
  for(const ux of UHREN){
    const uy=TUNE.kulisse.uhrY;
    ctx.fillStyle='#0d0a14'; ctx.fillRect(ux-12,uy,24,11);
    ctx.fillStyle='#d8d2c0'; ctx.fillRect(ux-11,uy+1,22,9);
    text(UHR_ZEIT,ux-textW(UHR_ZEIT)/2,uy+3,'#1d1830');
  }

  const liste=[];
  liste.push({t:FOTO6.t, mal:()=>{
    MOMENT.zeichneFund(FOTO6.x-4,bodenY(FOTO6.t)-9,6); }});
  for(const d of DINGE){ const rows=SPR[d.moebel];
    liste.push({t:d.t, mal:()=>{ const y=bodenY(d.t)-rows.length;
      outline(rows,d.x,y,1,.5); sprite(rows,d.x,y,1,S.durchsucht[d.art]?'#3a3350':null); }}); }
  for(const so of SOFAS) liste.push({t:so.t, mal:()=>{
    const y=bodenY(so.t)-SPR.sofa.length; sprite(SPR.sofa,so.x-6,y);
    if(S.ruht===so){ const rows=SPR.fall; spriteFlip(rows,so.x-4,y-6); } }});
  for(const tu of TUEREN) liste.push({t:tu.t, mal:()=>{
    const y=bodenY(tu.t)-SPR.tuer.length; sprite(SPR.tuer,tu.x-4,y);
    text(tu.name,tu.x-textW(tu.name)/2,y-8,P.dim); }});
  for(const e of ECHOS) liste.push({t:e.t, mal:()=>{
    const rows=SPR.steh, y=bodenY(e.t)-rows.length;
    outline(rows,e.x-3,y,1,.4); sprite(rows,e.x-3,y,1,e.tint,.8);
    if(Math.abs(e.x-S.x)<60) text(e.name,e.x+2-textW(e.name)/2,y-9,P.dim); }});
  for(const e of NACHTECHOS){ if(S.geredetMit[e.id]) continue;
    liste.push({t:e.t, mal:()=>{
      const rows=SPR.steh, y=bodenY(e.t)-rows.length+Math.round(Math.sin(S.t*2+e.x)*1);
      sprite(rows,e.x-3,y,1,e.tint,.7);
      if(Math.abs(e.x-S.x)<70){ const n=echoName(e); text(n,e.x+2-textW(n)/2,y-9,e.tint); } }}); }
  for(const L of LICHTER){ if(S.lichtGef[L.id]) continue; liste.push({t:L.t, mal:()=>{
    const x=Math.round(L.x), y=Math.round(bodenY(L.t)-L.hoehe), p=0.5+0.5*Math.sin(S.t*3+L.x);
    ctx.globalAlpha=0.16+0.14*p; ctx.fillStyle=P.gold;
    ctx.beginPath(); ctx.arc(x,y,6+2*p,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.6+0.4*p; ctx.fillStyle=P.weiss; ctx.fillRect(x-1,y-1,3,3);
    ctx.globalAlpha=1; }}); }
  liste.push({t:LEA.t, mal:()=>{
    const rows=SPR.lea, y=bodenY(LEA.t)-rows.length;
    outline(rows,LEA.x-3,y,1,.7); sprite(rows,LEA.x-3,y);
    textGlow('LEA',LEA.x+2-textW('LEA')/2,y-9,P.neon2); }});

  if(!S.ruht&&S.modus!=='schwarz') liste.push({t:S.tiefe, mal:()=>{
    let rows;
    if(S.suchT>0) rows=SPR.suchen;
    else if(!S.amBoden) rows=S.vy<0?SPR.sprung:SPR.fall;
    else if(tempo2D(S.vx,S.vt)>12) rows=SPR.geh[Math.floor(S.gehPhase)%4];
    else rows=SPR.steh;
    const versatz=BODEN-bodenY(S.tiefe), y=S.y-versatz-rows.length;
    ctx.globalAlpha=.28; ctx.fillStyle='#000';
    ctx.fillRect(Math.round(S.x-3),Math.round(bodenY(S.tiefe)),7,1); ctx.globalAlpha=1;
    outline(rows,S.x-3,y,1,.6);
    if(S.blick<0) spriteFlip(rows,S.x-3,y); else sprite(rows,S.x-3,y);
  }});
  zeichneNachTiefe(liste);
  ctx.restore();

  /* Erschoepfung zieht das Bild von den Raendern zu */
  const muede=Math.max(0,1-S.kondition/TUNE.schwereAb);
  ctx.globalAlpha=Math.min(1,.5+muede*.5);
  ctx.drawImage(verlauf('vig',W,H,g=>{
    const gr=g.createRadialGradient(W/2,H*.55,44,W/2,H*.55,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  if(muede>0){ ctx.globalAlpha=muede*.45*(0.6+0.4*Math.sin(S.t*1.3)); ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H); }
  ctx.globalAlpha=1;
}

/* ---- Scharfe Overlay-Ebene: alles was man bedienen kann, bleibt lesbar,
   auch wenn die Welt darunter gerade stark wabert. ---- */
function zeichnePrompts(){
  if(S.modus!=='spiel'||S.suchT>0||S.ruht||gespraechAktiv()) return;
  if(Math.floor(S.t*2*FX.hz(2))%2!==0) return;
  const z=naechstesZiel(); if(!z) return;
  const sx=Math.round(z.obj.x-S.kamX), sy=Math.round(bodenY(z.obj.t))-26;
  const t=z.art==='ding'&&S.durchsucht[z.obj.art]?'OK':aktionsMarke();
  text(t,sx-textW(t)/2,sy,t==='OK'?P.dunkel:P.gold);
}

/* ---- HUD ---- */
function hud(){
  const bw=64,bx=(W-bw)/2,by=6,p=S.pegel/100;
  ctx.fillStyle='#000a'; ctx.fillRect(bx-2,by-2,bw+4,8);
  ctx.fillStyle='#2a2440'; ctx.fillRect(bx,by,bw,4);
  ctx.fillStyle=p<.35?P.neon2:p<.7?P.gold:P.rot;
  ctx.fillRect(bx,by,Math.round(bw*p),4);
  text('PEGEL',bx+(bw-textW('PEGEL'))/2,by+6,P.dunkel);

  const zeitStr=Math.floor(S.zeit/60)+':'+String(Math.floor(S.zeit%60)).padStart(2,'0');
  text(zeitStr,W-textW(zeitStr)-6,6,P.dunkel);

  /* Wachheit - der eigentliche Gegner in diesem Level */
  { const kw=54, kx=W-kw-6, ky=15, k=S.kondition/100;
    ctx.fillStyle='#000a'; ctx.fillRect(kx-2,ky-2,kw+4,7);
    ctx.fillStyle='#2a2440'; ctx.fillRect(kx,ky,kw,3);
    const knapp=S.kondition<TUNE.schwereAb;
    ctx.fillStyle=knapp&&Math.floor(S.t*2*FX.hz(2))%2===0?P.rot:(knapp?P.gold:P.neon2);
    ctx.fillRect(kx,ky,Math.round(kw*k),3);
    text(S.ruht?'AUSRUHEN':'WACH',kx+kw-textW(S.ruht?'AUSRUHEN':'WACH'),ky+6,P.dunkel); }

  let y=16;
  for(const a of AUFGABEN){
    const ok=!!S.erledigt[a.id];
    text(ok?'X':'-',6,y,ok?P.gruen:P.dunkel);
    text(a.text,14,y,ok?P.dunkel:P.weiss);
    y+=8;
  }
  if(alleErinnerungen()&&Math.floor(S.t*2)%2===0) textC('GEH ZU LEA >>>',H-42,P.gold);
  zeichneGespraech();
  if(S.modus==='schwarz'){ ctx.fillStyle=`rgba(0,0,0,${Math.min(1,S.schwarzT*1.5).toFixed(3)})`;
    ctx.fillRect(0,0,W,H); if(S.schwarzT>0.8) textC('...',H/2,P.dunkel); }

  if(S.meldungT>0){ ctx.globalAlpha=Math.min(1,S.meldungT*2);
    textGlowC(S.meldung,H-30,P.weiss,1); ctx.globalAlpha=1; }
  if(S.hinweisT>0){ ctx.globalAlpha=Math.min(1,S.hinweisT);
    textGlowC(S.hinweis,H-20,P.gold,1); ctx.globalAlpha=1; }

}

/* ---- Bildschirme ---- */
function titelbild(){
  ctx.fillStyle='#08060f'; ctx.fillRect(0,0,W,H);
  for(let i=0;i<44;i++){ ctx.fillStyle=i%6===0?'#2a2440':'#151020';
    ctx.fillRect((i*83)%W,(i*47)%H,1,1); }
  textGlowC('AFTERHOUR',22,P.neon,3);
  textC('LEVEL 6 - DIE SCHULE, VERZERRT',44,P.dim);
  const zeilen=['DU BIST TIEF DRIN IN DER NACHT','FIND DEINE ERINNERUNGEN','UND GEH ZU LEA'];
  zeilen.forEach((z,i)=>textC(z,66+i*10,i===2?P.gold:P.weiss));
  const st=IS_TOUCH?[['STICK','LAUFEN'],['KNOPF','REDEN, SUCHEN, AUSRUHEN']]
                   :[['WASD','LAUFEN'],['E','REDEN, SUCHEN, AUSRUHEN']];
  st.forEach((z,i)=>{ text(z[0],70,108+i*9,P.gold); text(z[1],104,108+i*9,P.dim); });
  const crew=ladeCrew();
  if(crew.length) textC('DABEI: '+crew.join(', '),140,P.neon2);
  if(Math.floor(S.t*1.6)%2===0) textGlowC(IS_TOUCH?'TIPPEN ZUM START':'LEERTASTE ODER E',H-19,P.weiss,1);
}
function zeichneIntro(){
  ctx.fillStyle='#0a0812'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#20182e'; ctx.fillRect(0,30,W,100);
  ctx.fillStyle='#170f20'; ctx.fillRect(0,130,W,H-130);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,130,W,1);
  sprite(SPR.steh,W/2-3,130-13);
  ctx.drawImage(verlauf('introvig',W,H,g=>{
    const gr=g.createRadialGradient(W/2,80,40,W/2,80,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.82)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.fillStyle='#000000cc'; ctx.fillRect(0,H-38,W,38);
  ctx.fillStyle=P.neon; ctx.fillRect(0,H-38,W,1);
  if(S.szene<INTRO.length) textC(INTRO[S.szene].txt,H-24,P.weiss);
  if(!IS_TOUCH&&Math.floor(S.t*2)%2===0) text('E  WEITER',W-textW('E  WEITER')-6,H-10,P.dunkel);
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
    const s=SZENEN[S.szene];
    if(s&&s.txt){ if(typeof zeichneKarte==='function') zeichneKarte(s.txt,H-33,P.weiss);
      else textC(s.txt.split('|')[0],H-26,P.weiss); }
    const ueb=tasteText('E HALTEN ZUM UEBERSPRINGEN','HALTEN ZUM UEBERSPRINGEN');
    if(Math.floor(S.t*2)%2===0) text(ueb,W-textW(ueb)-6,H-10,P.dunkel);
  }
  if(S.modus==='ende'){
    ctx.fillStyle='#000000dd'; ctx.fillRect(0,0,W,H);
    if(S.gewonnen){
      textGlowC('LEVEL 6 GESCHAFFT',30,P.gold,2);
      textC('DU BIST WACH. FUER JETZT.',52,P.weiss);
      const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
      textC('ZEIT  '+min+':'+String(sek).padStart(2,'0'),70,S.neueBestzeit?P.gold:P.dim);
      if(S.neueBestzeit) textC('NEUE BESTZEIT',80,P.gold);
      textC('PEGEL  '+Math.round(S.pegel),92,P.dim);
      const crew=ladeCrew();
      if(crew.length) textC('DABEI: '+crew.join(', '),106,P.neon2);
      if(Math.floor(S.t*2)%2===0) textGlowC(IS_TOUCH?'TIPPEN  WEITER ZU LEVEL 7':'E  WEITER ZU LEVEL 7',134,P.gruen,1);
    } else {
      /* Kein Verlieren vorgesehen in diesem Level - dieser Zweig bleibt
         als Absicherung stehen, falls hier spaeter doch mal ein Fehlschlag
         dazukommt, ist aber aktuell unerreichbar. */
      textGlowC('VERLOREN',48,P.rot,3);
      textC(S.faenger||'',74,P.weiss);
    }
    if(!S.gewonnen&&Math.floor(S.t*2)%2===0) textC(IS_TOUCH?'TIPPEN FUER NEUSTART':'LEERTASTE FUER NEUSTART',H-18,P.gold);
  }
}

/* ==========================================================================
   SCHLEIFE
   ========================================================================== */


starteSchleife();
