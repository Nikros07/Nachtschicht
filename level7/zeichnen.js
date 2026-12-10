/* ============================================================================
   NACHTSCHICHT - LEVEL 7: SPAETI - level7/zeichnen.js
   Zeichnen: draw, Ort, Szene, HUD, Bildschirme - und am Ende starteSchleife().
   Teil von level7.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   ========================================================================== */

/* ==========================================================================
   ZEICHNEN
   ========================================================================== */
function draw(dt){
  ctx.fillStyle=P.ink; ctx.fillRect(0,0,W,H);
  if(S.modus==='titel'){ titelbild(); return; }
  if(S.modus==='intro'){ zeichneIntro(); return; }

  ctx.save();
  const wack = S.pegel>TUNE.wackelnAb ? (S.pegel-TUNE.wackelnAb)/45*3 : 0;
  const ruettelW=FX.wackel(S.ruettel);
  const rx=(Math.random()-.5)*ruettelW+Math.sin(S.t*7)*wack;
  const ry=(Math.random()-.5)*ruettelW+Math.cos(S.t*5.2)*wack*.6;
  ctx.translate(Math.round(rx),Math.round(ry));
  zeichneSzene();
  ctx.restore();

  hud();
  if(S.blitz>0){ ctx.fillStyle=`rgba(255,255,255,${FX.blitz(S.blitz*.5).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  bildschirme();
  if(S.karte) zeichneAnlauf();
  erzaehlZeichne();
}
/* Anlauf 4: dunkle Karte, je 2,4 s. */
function zeichneAnlauf(){
  const k=S.karte, a=Math.max(0,Math.min(1,k.t/.3,(2.4-k.t)/.3));
  ctx.fillStyle='#08060fcc'; ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=a; zeichneKarte(k.txt[k.i],H/2-10,P.weiss); ctx.globalAlpha=1;
}

/* ==========================================================================
   DER ORT: Himmel, Haeuser, Spaeti, Dinge am Wegesrand (alles aus TUNE.ort, einmal gebacken)
   ========================================================================== */
function ortLinie(g,x0,y0,x1,y1,col){
  g.fillStyle=col; const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;
  for(let i=0;i<=n;i++) g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1);
}
function ortKreis(g,cx,cy,r,col){
  g.fillStyle=col; const n=Math.round(r*7);
  for(let i=0;i<n;i++){ const a=i/n*6.2832; g.fillRect(Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r),1,1); }
}
function ortGlanz(g,x,y,rx,ry,rgb,a){      // weicher, ovaler Lichtfleck (Mitte x,y)
  g.save(); g.translate(x,y); g.scale(rx/ry,1);
  const gr=g.createRadialGradient(0,0,0,0,0,ry);
  gr.addColorStop(0,`rgba(${rgb},${a})`); gr.addColorStop(1,`rgba(${rgb},0)`);
  g.fillStyle=gr; g.fillRect(-ry,-ry,ry*2,ry*2); g.restore();
}
function ortKiste(g,x,fuss){
  g.fillStyle=P.kisteDunkel; g.fillRect(x,fuss-7,13,7);
  g.fillStyle=P.kiste; g.fillRect(x+1,fuss-5,11,2); g.fillRect(x+1,fuss-2,11,1);
  for(let i=0;i<4;i++){ g.fillStyle=P.kappe[i%2]; g.fillRect(x+2+i*3,fuss-7,2,2); }
}
function malOrt(g){
  const O=TUNE.ort, L=O.laden, WF=TUNE.tiefeHinten, B=LEVEL_B;
  /* Boden: Gehwegplatten, drinnen warm; unten Bordstein und Strasse */
  for(const o of ORTE){
    g.fillStyle=o.boden; g.fillRect(o.von,WF,o.bis-o.von,H-WF);
    g.fillStyle=P.bodenKante; g.fillRect(o.von,WF,o.bis-o.von,1);
    g.fillStyle=o.drinnen?P.fugeDrinnen:P.fuge;
    for(let r=0,y=WF+O.platte[1];y<O.bordsteinY;r++,y+=O.platte[1]){
      g.fillRect(o.von,y,o.bis-o.von,1);
      for(let x=o.von+(r%2)*(O.platte[0]>>1);x<o.bis;x+=O.platte[0]) g.fillRect(x,y+1,1,O.platte[1]-1);
    }
  }
  g.fillStyle=P.bordstein; g.fillRect(0,O.bordsteinY,B,2);
  g.fillStyle=P.strasse; g.fillRect(0,O.bordsteinY+2,B,H-O.bordsteinY-2);
  /* Himmel in Stufen */
  O.himmelAb.forEach((y0,i)=>{ g.fillStyle=P.himmel[i]; g.fillRect(0,y0,B,(O.himmelAb[i+1]||O.horizont)-y0); });
  g.fillStyle=P.himmel[P.himmel.length-1]; g.fillRect(0,O.horizont,B,WF-O.horizont);
  for(let i=0;i<O.sterne.n;i++){ g.fillStyle=i%4===0?'#ffffff77':'#ffffff33';
    g.fillRect((i*O.sterne.schritt+13)%B,3+(i*53)%O.sterne.bis,1,1); }
  O.wolken.forEach(([x,y,w])=>{ g.fillStyle=`rgba(${P.glut},.16)`; g.fillRect(x,y,w,1); g.fillRect(x+(w>>2),y+2,w>>1,1); });
  ortGlanz(g,O.glutX,O.horizont,190,70,P.glut,O.glutStaerke);
  /* ferne Daecher, gleichmaessig aus dem Index */
  const F=O.ferne;
  for(let x=0,i=0;x<B;i++){
    const h=(i*37+11)%97, w=F.breiteMin+h%F.breiteVar, top=F.ab+(h*7)%F.spanne;
    g.fillStyle=P.ferne; g.fillRect(x,top,w,WF-top);
    for(let fy=top+4;fy<top+24;fy+=7) for(let fx=x+3;fx<x+w-3;fx+=6)
      if((fx*5+fy+i)%F.fensterJe===0){ g.fillStyle=P.ferneFenster; g.fillRect(fx,fy,2,3); }
    x+=w;
  }
  /* nahe Haeuser: Fassade, Dachkante, Fenster (warm / Fernseher / dunkel), dunkles Erdgeschoss mit Tuer */
  O.haeuser.forEach(([x,w,top,f],hi)=>{
    g.fillStyle=P.haus[f]; g.fillRect(x,top,w,WF-top);
    g.fillStyle=P.hausKante; g.fillRect(x,top,w,2); g.fillRect(x,top,1,WF-top); g.fillRect(x+w-1,top,1,WF-top);
    for(let cy=top+8,r=0;cy+O.fensterGross[1]<=O.fensterBis;cy+=O.fensterAbst[1],r++)
      for(let cx=x+6,c=0;cx+O.fensterGross[0]<x+w-4;cx+=O.fensterAbst[0],c++){
        const hh=(cx*O.lichtJe[0]+cy*O.lichtJe[1]+hi*7)%11;
        g.fillStyle=P.fensterRahmen; g.fillRect(cx-1,cy-1,O.fensterGross[0]+2,O.fensterGross[1]+2);
        g.fillStyle=hh<3?P.fensterWarm:hh<5?P.fensterTV:P.fensterDunkel;
        g.fillRect(cx,cy,O.fensterGross[0],O.fensterGross[1]);
        if(hh<3){ g.fillStyle=P.fensterRahmen; g.fillRect(cx+(O.fensterGross[0]>>1),cy,1,O.fensterGross[1]); }
      }
    g.fillStyle=P.erdgeschoss; g.fillRect(x+1,O.fensterBis+4,w-2,WF-O.fensterBis-4);
    g.fillStyle=P.tuerDunkel; g.fillRect(x+(w>>1)-4,WF-14,8,14);
    g.fillStyle=P.hausKante; g.fillRect(x+(w>>1)-4,WF-14,8,1);
  });
  /* der Spaeti: Wand, Dachkante, Schildbrett, Markise */
  g.fillStyle=P.spWand; g.fillRect(L.x0,L.dach,L.x1-L.x0,WF-L.dach);
  g.fillStyle=P.spDach; g.fillRect(L.x0-2,L.dach-2,L.x1-L.x0+4,3);
  ortGlanz(g,L.fensterX+L.fensterB/2,L.fensterY+L.fensterH/2,150,70,'255,200,120',.22);      // Fensterlicht auf Wand, Gehweg
  g.fillStyle=P.fensterDunkel; g.fillRect(L.schildX,L.schildY,L.schildB,L.schildH);
  g.fillStyle=P.neon; g.globalAlpha=.7; g.fillRect(L.schildX,L.schildY,L.schildB,1); g.fillRect(L.schildX,L.schildY+L.schildH-1,L.schildB,1); g.globalAlpha=1;
  for(let x=L.x0;x<L.x1;x+=8){ g.fillStyle=((x-L.x0)>>3)%2?P.markiseB:P.markiseA; g.fillRect(x,L.markiseY,8,5); }
  g.fillStyle='#00000066'; g.fillRect(L.x0,L.markiseY+5,L.x1-L.x0,1);
  /* Schaufenster: warmes Innenlicht, Regale mit Ware, Kuehlschrank */
  const fx=L.fensterX, fy=L.fensterY, fb=L.fensterB, fh=L.fensterH;
  const gl=g.createLinearGradient(0,fy,0,fy+fh); gl.addColorStop(0,P.ladenOben); gl.addColorStop(1,P.ladenUnten);
  g.fillStyle=gl; g.fillRect(fx,fy,fb,fh);
  g.fillStyle=P.kuehlHg; g.fillRect(L.kuehlX,fy,fx+fb-L.kuehlX,fh);
  L.brett.forEach((by,r)=>{
    for(let x=fx+2,i=0;x<L.kuehlX-3;x+=5,i++){ const hh=(i*7+r*3)%11; if(x>=fx+44&&x<fx+48) continue;
      g.fillStyle=P.waren[(i+r*2)%P.waren.length]; g.fillRect(x,by-5-hh%4,3,5+hh%4); }
    for(let x=L.kuehlX+3,i=0;x<fx+fb-3;x+=4,i++){ g.fillStyle=P.kuehlWaren[(i+r)%3]; g.fillRect(x,by-6-(i%2),2,6+(i%2)); }
    g.fillStyle=P.brett; g.fillRect(fx,by,fb,2);
  });
  g.fillStyle=P.deckenLicht; g.globalAlpha=.55; g.fillRect(fx,fy+1,L.kuehlX-fx,1); g.globalAlpha=1;
  g.fillStyle=P.kuehlLicht; g.globalAlpha=.7; g.fillRect(L.kuehlX,fy+1,fx+fb-L.kuehlX,1); g.globalAlpha=1;
  g.fillStyle=P.brett; g.fillRect(fx,fy,fb,1); g.fillRect(fx,fy+fh-1,fb,1);
  g.fillRect(fx-1,fy,1,fh); g.fillRect(fx+fb,fy,1,fh); g.fillRect(L.kuehlX-1,fy,2,fh); g.fillRect(fx+(L.kuehlX-fx>>1),fy,2,fh);
  g.fillStyle=P.sockel; g.fillRect(L.x0,fy+fh,L.tuerX-L.x0,WF-fy-fh);
  g.fillStyle=P.hausKante; g.fillRect(L.x0,fy+fh,L.tuerX-L.x0,1);
  /* Tuer mit Glas und Griff; rechts daneben Plakate */
  g.fillStyle=P.tuerDunkel; g.fillRect(L.tuerX-2,L.tuerY-2,L.tuerB+4,WF-L.tuerY+2);
  g.fillStyle=P.tuerGlas; g.fillRect(L.tuerX,L.tuerY,L.tuerB,WF-L.tuerY-1);
  g.fillStyle=P.ladenOben; g.fillRect(L.tuerX,L.tuerY,L.tuerB,6);
  g.fillStyle=P.tuerDunkel; g.fillRect(L.tuerX+(L.tuerB>>1),L.tuerY,1,WF-L.tuerY); g.fillRect(L.tuerX+(L.tuerB>>1)-3,L.tuerY+22,1,5); g.fillRect(L.tuerX+(L.tuerB>>1)+2,L.tuerY+22,1,5);
  g.fillStyle=P.sockel; g.fillRect(L.tuerX+L.tuerB+2,L.fensterY,L.x1-L.tuerX-L.tuerB-2,WF-L.fensterY);
  for(let i=0;i<2;i++){ const px=L.tuerX+L.tuerB+6+i*13;
    g.fillStyle=P.plakat[i]; g.fillRect(px,L.fensterY+6+i*6,10,15); g.fillStyle=P.dim; g.fillRect(px+2,L.fensterY+9+i*6,6,1); g.fillRect(px+2,L.fensterY+12+i*6,4,1); }
  /* Kisten, Muelleimer, Fahrradstaender, Laterne */
  O.kisten.forEach(([x,fuss])=>ortKiste(g,x,fuss));
  const mx=O.muelleimerX;
  g.fillStyle=P.tonne; g.fillRect(mx,WF-11,9,11); g.fillStyle=P.tonneHell; g.fillRect(mx-1,WF-12,11,2);
  g.fillRect(mx+2,WF-8,1,6); g.fillRect(mx+6,WF-8,1,6); g.fillStyle=P.kappe[1]; g.fillRect(mx+4,WF-15,2,3);
  const R=O.rad;
  for(let i=0;i<R.n;i++){ const x=R.x+i*R.abst; ortLinie(g,x,WF-1,x,WF-7,P.stahl); ortLinie(g,x,WF-7,x+4,WF-7,P.stahl); ortLinie(g,x+4,WF-7,x+4,WF-1,P.stahl); }
  ortKreis(g,R.bikeX,WF-4,4,P.stahl); ortKreis(g,R.bikeX+13,WF-4,4,P.stahl);
  ortLinie(g,R.bikeX,WF-4,R.bikeX+5,WF-9,P.stahl); ortLinie(g,R.bikeX+5,WF-9,R.bikeX+13,WF-4,P.stahl); ortLinie(g,R.bikeX+5,WF-9,R.bikeX+10,WF-9,P.stahl);
  ortLinie(g,R.bikeX+10,WF-9,R.bikeX+13,WF-4,P.stahl); ortLinie(g,R.bikeX+3,WF-10,R.bikeX+6,WF-10,P.stahl);
  const lx=O.laterneX;
  g.fillStyle=P.mast; g.fillRect(lx,56,2,WF-56); g.fillRect(lx-6,56,8,2); g.fillRect(lx-3,WF-3,8,3);
  g.fillStyle=P.laterne; g.fillRect(lx-8,57,4,2);
  ortGlanz(g,lx-6,66,46,46,'255,217,160',.28);
  /* Licht des Schaufensters auf dem Gehweg */
  ortGlanz(g,fx+fb/2,WF+4,110,26,'255,200,120',.20);
}
/* je Bild nur das Leuchtschild und das OFFEN-Schild (ruhig, Pulsieren nur ueber FX) */
function zeichneLadenlicht(){
  const L=TUNE.ort.laden, ruhig=FX.ruhig();
  const puls=ruhig?.5:(Math.sin(S.t*FX.hz(L.neonHz)*6.283)*.5+.5);
  ctx.globalAlpha=.16+puls*L.neonStaerke*2;
  ctx.drawImage(verlauf('ladenhalo',200,70,g=>{ ortGlanz(g,100,35,100,34,'66,217,255',1); }),L.schildX+L.schildB/2-100,L.schildY+L.schildH/2-35);
  ctx.globalAlpha=1;
  ctx.globalAlpha=.9+puls*L.neonStaerke; textGlow('SPAETI 24/7',L.schildX+((L.schildB-textW('SPAETI 24/7',2))>>1),L.schildY+4,P.neon2,2); ctx.globalAlpha=1;
  const ox=L.tuerX+((L.tuerB-23)>>1), oy=L.tuerY+9;
  ctx.fillStyle=P.gold; ctx.globalAlpha=.8+puls*L.neonStaerke; ctx.fillRect(ox,oy,23,9); ctx.globalAlpha=1;
  text('OFFEN',ox+2,oy+2,P.ink);
}

function zeichneSzene(){
  const kx=Math.round(S.kamX);
  ctx.save(); ctx.translate(-kx,0);

  ctx.drawImage(verlauf('ort7',LEVEL_B,H,malOrt),kx,0,W,H,kx,0,W,H);
  zeichneLadenlicht();

  const naechst=S.modus==='spiel'&&!gespraechAktiv()?naechstesZiel():null;
  const blink=Math.floor(S.t*4)%2===0;
  const liste=[];
  const figur=(o,rows,name,tint,farbe)=>liste.push({t:o.t, mal:()=>{
    const y=bodenY(o.t)-rows.length;
    ctx.globalAlpha=.24; ctx.fillStyle='#000'; ctx.fillRect(Math.round(o.x-3),Math.round(bodenY(o.t)),7,1); ctx.globalAlpha=1;
    outline(rows,o.x-3,y,1,.55);
    if(o.blick<0) spriteFlip(rows,o.x-3,y,1,tint); else sprite(rows,o.x-3,y,1,tint);
    if(name&&Math.abs(o.x-S.x)<60) text(name,o.x+3-textW(name)/2,y-9,farbe||P.dim);
    if(naechst&&naechst.obj===o&&blink) text(aktionsMarke(),o.x+2,y-16,P.gold);
  }});

  liste.push({t:0.02, mal:()=>{ sprite(SPR.taxi,70,bodenY(0.02)-SPR.taxi.length); }});
  liste.push({t:0.05, mal:()=>{ sprite(SPR.bank,556,bodenY(0.05)-SPR.bank.length);
    if(naechst&&naechst.obj===BANKRUNDE&&blink) text(aktionsMarke(),BANKRUNDE.x,bodenY(0.05)-12,P.gold); }});
  liste.push({t:FOTO7.t, mal:()=>{
    const y=bodenY(FOTO7.t)-9;
    MOMENT.zeichneFund(FOTO7.x-4,y,7);
    if(!MOMENT.hat(7)&&naechst&&naechst.obj===FOTO7&&blink) text(aktionsMarke(),FOTO7.x-1,y-8,P.gold); }});
  for(const d of DINGE){ const rows=SPR[d.moebel];
    liste.push({t:d.t, mal:()=>{ const y=bodenY(d.t)-rows.length;
      outline(rows,d.x-3,y,1,.5); sprite(rows,d.x-3,y);
      if(flag(d.art==='wasser'?'spaetiWasser':'spaetiSnack')) text('OK',d.x+1-textW('OK')/2,y-8,P.gruen);
      if(naechst&&naechst.obj===d&&blink) text(aktionsMarke(),d.x,y-16,P.gold); }}); }
  /* Pfandwurf: der Stand, die Kiste und die fliegende Flasche */
  liste.push({t:PFANDWURF.t, mal:()=>{
    const y=bodenY(PFANDWURF.t)-SPR.pfand.length;
    sprite(SPR.pfand,PFANDWURF.x-1,y);
    if(!S.wurf&&Math.abs(PFANDWURF.x-S.x)<60) text('PFANDWURF',PFANDWURF.x-textW('PFANDWURF')/2,y-TUNE.wurfLabelY,P.dim);
    if(naechst&&naechst.obj===PFANDWURF&&blink) text(aktionsMarke(),PFANDWURF.x-1,y-17,P.gold); }});
  liste.push({t:PFANDKISTE.t, mal:()=>{
    const y=bodenY(PFANDKISTE.t)-SPR.kiste.length;
    outline(SPR.kiste,PFANDKISTE.x-10,y,1,.5); sprite(SPR.kiste,PFANDKISTE.x-10,y); }});
  if(S.wurf&&S.wurf.phase==='flug'){ const w=S.wurf, p=Math.min(1,w.flugT/TUNE.wurfDauer);
    liste.push({t:w.tiefe, mal:()=>{
      const wx=PFANDWURF.x+w.dist*p, wy=bodenY(w.tiefe)-8-TUNE.wurfHoehe*4*p*(1-p);
      sprite(SPR.flasche,Math.round(wx)-3,Math.round(wy)-7); }}); }
  liste.push({t:KASSE.t, mal:()=>{ sprite(SPR.tisch,KASSE.x-4,bodenY(KASSE.t)-SPR.tisch.length); }});
  figur(OEZDEMIR,SPR.verkaeufer,OEZDEMIR.name,null,P.gold);

  for(const f of S.pfand) if(!f.weg) liste.push({t:f.t, mal:()=>{
    const y=bodenY(f.t)-SPR.pfand.length; sprite(SPR.pfand,f.x-1,y);
    if(naechst&&naechst.obj===f&&blink) text(aktionsMarke(),f.x-1,y-8,P.gold); }});

  for(const m of NACHTMENSCHEN){
    if(!nachtmenschDa(m)) continue;
    figur(m,SPR[m.spr],m.name,m.tint||null);
  }
  if(flag('tobiDabei')) figur({x:S.x-16,t:Math.min(1,S.tiefe+0.1),blick:S.blick},SPR.tobi,null);
  const h=S.heinz;
  liste.push({t:h.t+0.01, mal:()=>{ sprite(SPR.wagen,h.x+(h.blick>0?-9:4),bodenY(h.t)-SPR.wagen.length); }});
  { const lauf=laufBild(h), rows=lauf>=0?gehBeine(SPR.heinz,lauf):SPR.heinz;
    const gebueckt=h.greifT>0&&h.ziel;
    figur(h, gebueckt?rows.slice(2):rows, 'HEINZ', null, h.friedlich?P.gruen:P.dim); }
  for(const c of S.crew) figur(c,SPR[c.spr]||SPR.steh,c.name,c.tint);

  liste.push({t:S.tiefe, mal:()=>{
    let rows;
    if(!S.amBoden) rows=S.vy<0?SPR.sprung:SPR.fall;
    else if(tempo2D(S.vx,S.vt)>12) rows=SPR.geh[Math.floor(S.gehPhase)%4];
    else rows=SPR.steh;
    const versatz=BODEN-bodenY(S.tiefe), y=S.y-versatz-rows.length;
    ctx.globalAlpha=.28; ctx.fillStyle='#000';
    ctx.fillRect(Math.round(S.x-3),Math.round(bodenY(S.tiefe)),7,1); ctx.globalAlpha=1;
    outline(rows,S.x-3,y,1,.6);
    if(S.blick<0) spriteFlip(rows,S.x-3,y); else sprite(rows,S.x-3,y);
  }});
  zeichneNachTiefe(liste);

  const bereit=alleFertig();
  text('WEITER',TUNE.ausgangX-textW('WEITER')/2,TIEFE.hinten-12,bereit?P.gold:P.dunkel);
  ctx.restore();

  const p=S.pegel/100;
  ctx.globalAlpha=Math.min(1,.5+p*.4);
  ctx.drawImage(verlauf('vig',W,H,g=>{
    const gr=g.createRadialGradient(W/2,H*.55,44,W/2,H*.55,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.globalAlpha=1;
}

/* ---- HUD ---- */
function hud(){
  /* Uhr - reine Erzaehl-Anzeige */
  const std=Math.floor(S.minute/60)%24, min=Math.floor(S.minute%60);
  const uhr=std+':'+String(min).padStart(2,'0');
  text(uhr,W-textW(uhr)-6,6,P.dim);

  /* Pegel */
  const bw=64,bx=(W-bw)/2,by=6,p=S.pegel/100;
  ctx.fillStyle='#000a'; ctx.fillRect(bx-2,by-2,bw+4,8);
  ctx.fillStyle='#2a2440'; ctx.fillRect(bx,by,bw,4);
  ctx.fillStyle=p<.35?P.neon2:p<.7?P.gold:P.rot;
  ctx.fillRect(bx,by,Math.round(bw*p),4);
  text('PEGEL',bx+(bw-textW('PEGEL'))/2,by+6,P.dunkel);

  /* Geld, Pfand und was noch fehlt */
  text('GELD '+Number(wert('geld')).toFixed(2).replace('.',',')+' EURO',6,6,P.weiss);
  const pf=NACHT.inventar.PFAND||0;
  if(pf) text('PFAND '+pf,6,14,P.gruen);
  /* Einkaufsliste wie in Level 2: erledigt = Haken, dann Durchstrich-Linie */
  ctx.fillStyle='#08060fa0'; ctx.fillRect(3,22,76,LISTE.length*7+3);   // dunkle Unterlage: Liste bleibt auch vor dem warmen Fenster lesbar
  let y=24;
  for(const a of LISTE){
    const ok=a.fertig();
    text(ok?'X':'-',6,y,ok?P.gruen:P.dunkel); text(a.text,14,y,ok?P.dunkel:P.weiss);
    if(ok&&S.striche[a.id]!==undefined){ const f=Math.min(1,S.striche[a.id]/TUNE.durchstrichSek);
      ctx.fillStyle=P.dunkel; ctx.fillRect(14,y+2,Math.round(textW(a.text)*f),1); }
    y+=7;
  }
  if(alleFertig()&&Math.floor(S.t*2)%2===0) textC('ZUR ECKE - WIE GEHT DIE NACHT WEITER?',H-42,P.gold);

  /* Pfandwurf: Kraftanzeige (gruen die Zone, gold der Zeiger), Combo, Abklingzeit */
  if(S.wurf&&S.wurf.phase==='laden'){
    const bw=60, bx=Math.round((W-bw)/2), by=H-62, [lo,hi]=wurfZone();
    ctx.fillStyle='#000a'; ctx.fillRect(bx-2,by-2,bw+4,7);
    ctx.fillStyle=P.dunkel; ctx.fillRect(bx,by,bw,3);
    ctx.fillStyle=P.gruen; ctx.fillRect(bx+Math.round(bw*lo),by,Math.round(bw*(hi-lo)),3);
    ctx.fillStyle=P.gold; ctx.fillRect(bx+Math.round(bw*S.wurf.kraft)-1,by-2,3,7);
    text('KRAFT',bx+(bw-textW('KRAFT'))/2,by-7,P.dim);
  }
  if(S.combo>=2){ const c='COMBO X'+S.combo; text(c,W-textW(c)-6,14,P.gold); }
  if(S.wurfPauseT>0) textC('KISTE LEER - NOCH '+Math.ceil(S.wurfPauseT)+' S',H-62,P.dim);

  if(S.meldungT>0){ ctx.globalAlpha=Math.min(1,S.meldungT*2);
    textGlowC(S.meldung,H-30,P.weiss,1); ctx.globalAlpha=1; }
  if(S.hinweisT>0){ ctx.globalAlpha=Math.min(1,S.hinweisT);
    textGlowC(S.hinweis,H-20,P.gold,1); ctx.globalAlpha=1; }

  zeichneGespraech();
}

/* ---- Bildschirme ---- */
function titelbild(){
  ctx.fillStyle='#08060f'; ctx.fillRect(0,0,W,H);
  for(let i=0;i<44;i++){ ctx.fillStyle=i%6===0?'#2a2440':'#151020';
    ctx.fillRect((i*83)%W,(i*47)%H,1,1); }
  textGlowC('SPAETI',22,P.neon,3);
  textC('LEVEL 7 - BILANZ',44,P.dim);
  const zeilen=['WASSER UND SNACKS KOSTEN GELD','WER PLEITE IST, SAMMELT PFAND','UND DANN: WIE GEHT DIE NACHT ZU ENDE?'];
  zeilen.forEach((z,i)=>textC(z,64+i*10,i===2?P.gold:P.weiss));
  const st=IS_TOUCH?[['STICK','LAUFEN'],['KNOPF','REDEN, AUFHEBEN, KASSE']]
                   :[['A D','LAUFEN'],['E','REDEN, AUFHEBEN, KASSE']];
  st.forEach((z,i)=>{ text(z[0],90,104+i*9,P.gold); text(z[1],122,104+i*9,P.dim); });
  const crew=ladeCrew();
  if(crew.length) textC('DABEI: '+crew.join(', '),128,P.neon2);
  if(Math.floor(S.t*1.6)%2===0) textGlowC(IS_TOUCH?'TIPPEN ZUM START':'LEERTASTE ODER E',H-14,P.weiss,1);
}
function zeichneIntro(){
  ctx.fillStyle='#0a0e18'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#141c2c'; ctx.fillRect(0,30,W,100);
  ctx.fillStyle='#101422'; ctx.fillRect(0,130,W,H-130);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,130,W,1);
  const m=Math.round(W/2);
  for(let i=0;i<26;i++){ ctx.fillStyle=i%4===0?'#ffffff55':'#ffffff22';
    ctx.fillRect((i*53)%W,34+(i*23)%70,1,1); }
  sprite(SPR.steh,m-30,130-13);
  sprite(SPR.max,m,130-13);
  sprite(SPR.moritz,m+30,130-15);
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
    const s=S.szenen[S.szene];
    if(s&&s.txt) textC(s.txt,H-26,P.weiss);
    if(Math.floor(S.t*2)%2===0) { const sk=tasteText('E HALTEN ZUM UEBERSPRINGEN','HALTEN ZUM UEBERSPRINGEN'); text(sk,W-textW(sk)-6,H-10,P.dunkel); }
  }
  if(S.modus==='ende'){
    ctx.fillStyle='#000000dd'; ctx.fillRect(0,0,W,H);
    if(S.gewonnen){
      textGlowC('LEVEL 7 GESCHAFFT',34,P.gold,2);
      textC('KURZ DURCHATMEN. WEITER GEHTS.',56,P.weiss);
      const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
      textC('ZEIT  '+min+':'+String(sek).padStart(2,'0'),74,S.neueBestzeit?P.gold:P.dim);
      if(S.neueBestzeit) textC('NEUE BESTZEIT',84,P.gold);
      textC('PEGEL  '+Math.round(S.pegel),96,P.dim);
      const crew=ladeCrew();
      if(crew.length) textC('DABEI: '+crew.join(', '),110,P.neon2);
      if(Math.floor(S.t*2)%2===0) textGlowC(IS_TOUCH?'TIPPEN  WEITER ZU LEVEL 8':'E  WEITER ZU LEVEL 8',134,P.gruen,1);
    } else {
      /* Kein Kampf in diesem Level - dieser Zweig ist ein reines
         Sicherheitsnetz und wird im normalen Spielverlauf nie erreicht. */
      textGlowC('MOMENT MAL',48,P.rot,3);
      textC(S.faenger||'',74,P.weiss);
      if(Math.floor(S.t*2)%2===0) textC(IS_TOUCH?'TIPPEN FUER NEUSTART':'LEERTASTE FUER NEUSTART',H-18,P.gold);
    }
  }
}

/* ==========================================================================
   SCHLEIFE
   ========================================================================== */


starteSchleife();
