/* ============================================================================
   NACHTSCHICHT - LEVEL 1: DIE SCHULE - level1/zeichnen.js
   Zeichnen: Kamera, Kulisse, Raeume, HUD, Bildschirme - und am Ende starteSchleife().
   Teil von index.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Muss als LETZTE Level-Datei geladen werden: starteSchleife() startet das Spiel, update/draw muessen dann alle da sein.
   ========================================================================== */

/* ==========================================================================
   ZEICHNEN
   ========================================================================== */
function draw(dt){ zeichneAlles(dt); erzaehlZeichne(); }
function zeichneAlles(dt){
  staubUpdate(dt);
  musikDaempfen();
  ctx.fillStyle=P.ink; ctx.fillRect(0,0,W,H);
  if(S.modus==='titel'){ titelbild(); return; }
  if(S.modus==='intro'){ zeichneIntro(); return; }

  /* Das Wackeln kommt jetzt aus SAFT.versatz() (kern.js verschiebt das ganze Bild). */
  ctx.save();

  if(S.modus==='cutscene'&&S.szene>=SZENE_DRAUSSEN) zeichneDraussen();
  else if(S.modus==='raum') zeichneRaum();
  else zeichneKorridor();

  ctx.restore();
  /* Sicherung raus: der Flur ist dunkel. Die Raeume haben eigenes Licht. */
  if(S.stromAus>0&&S.modus!=='raum'){
    ctx.fillStyle=`rgba(2,2,10,${Math.min(.55,S.stromAus*.3).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  hud();
  zeichneCode();
  if(S.blitz>0){ ctx.fillStyle=`rgba(255,255,255,${FX.blitz(S.blitz*.5).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  zeichneGespraech();
  bildschirme();
}

/* ---- Korridor ---- */
/* Wie weit eine Figur wegen ihrer Tiefe nach oben rutscht.
   t=0 ist ganz hinten an der Wand, t=1 ganz vorne am Betrachter. */
/* Ohne Tiefe stehen alle auf der Bodenlinie - kein Versatz. */
const tiefeVersatz = t => tiefeAn()?Math.round(TUNE.tiefeBand*(1-Math.max(0,Math.min(1,t)))):0;


/* ---- Nacht-Kulisse ----
   Kleine, einmal gebackene Bilder (Fenster, Pinnwand, Notausgang, Himmel, Keller).
   Zufall nur beim Backen, und dort ein fester Startwert - das Bild ist immer gleich. */
function kulisseZufall(seed){ let z=seed>>>0; return ()=>{ z=(z*1664525+1013904223)>>>0; return z/4294967296; }; }
/* Skyline: Hausreihe mit festen Fenstern (Gold), von hinten nach vorn. */
function malStadt(g,w,yBasis,hMin,hMax,seed,farbe,fensterChance){
  const R=kulisseZufall(seed); let x=0;
  while(x<w){ const bw=3+Math.floor(R()*5), bh=hMin+Math.floor(R()*(hMax-hMin));
    g.fillStyle=farbe; g.fillRect(x,yBasis-bh,bw,bh);
    if(fensterChance>0) for(let yy=yBasis-bh+2; yy<yBasis-1; yy+=3) for(let xx=x+1; xx<x+bw-1; xx+=2)
      if(R()<fensterChance){ g.fillStyle=P.gold; g.globalAlpha=.55; g.fillRect(xx,yy,1,1); g.globalAlpha=1; }
    x+=bw; }
}
function fensterBild(v){
  return verlauf('kulFenster'+v,18,16,g=>{
    const gr=g.createLinearGradient(0,0,0,16); gr.addColorStop(0,P.himmelOben); gr.addColorStop(1,P.himmelUnten);
    g.fillStyle=gr; g.fillRect(0,0,18,16);
    const R=kulisseZufall(7+v*13); g.fillStyle=P.mond;
    for(let i=0;i<5;i++){ g.globalAlpha=.5; g.fillRect(1+Math.floor(R()*16),1+Math.floor(R()*5),1,1); } g.globalAlpha=1;
    if(v===0){ g.fillStyle=P.mond; g.fillRect(12,2,3,3); g.fillRect(11,3,5,1); g.fillStyle=P.himmelUnten; g.fillRect(14,3,1,1); }
    malStadt(g,18,15,3,7,31+v*5,P.stadt,.25);
    g.fillStyle=P.rahmen; g.fillRect(0,0,18,1); g.fillRect(0,0,1,16); g.fillRect(17,0,1,16); g.fillRect(0,15,18,1);
    g.fillRect(8,0,2,16); g.fillRect(0,7,18,1);
    g.fillStyle=P.rohrHell; g.fillRect(0,15,18,1); });
}
function pinnwandBild(){
  return verlauf('kulPinn',18,14,g=>{
    g.fillStyle=P.tuer; g.fillRect(0,0,18,14); g.fillStyle=P.kork; g.fillRect(1,1,16,12);
    const zettel=[[2,2,5,6,P.dim],[8,2,4,4,P.neon2],[13,3,3,6,P.gold],[8,7,5,5,P.dim],[3,9,4,3,P.neon]];
    for(const [x,y,w,h,c] of zettel){ g.globalAlpha=.55; g.fillStyle=c; g.fillRect(x,y,w,h); g.globalAlpha=1;
      g.fillStyle=P.rot; g.fillRect(x+Math.floor(w/2),y,1,1); } });
}
function notausgangBild(){
  return verlauf('kulNotaus',11,6,g=>{
    g.fillStyle=P.ink; g.fillRect(0,0,11,6); g.fillStyle=P.notgruen; g.fillRect(1,1,9,4);
    g.fillStyle=P.gruen; g.fillRect(2,3,2,1); g.fillRect(3,2,1,1); g.fillRect(4,3,1,2); g.fillRect(6,2,3,1); g.fillRect(8,2,1,3); g.fillRect(6,4,2,1); });
}
/* Himmel ueber dem obersten Flur: Sterne, Mond, Skyline, Dachkante. */
function dachBild(){
  return verlauf('kulDach',LEVEL_B,TUNE.dachHoehe,g=>{
    const h=TUNE.dachHoehe, gr=g.createLinearGradient(0,0,0,h);
    gr.addColorStop(0,P.himmelOben); gr.addColorStop(1,P.himmelUnten); g.fillStyle=gr; g.fillRect(0,0,LEVEL_B,h);
    const R=kulisseZufall(99); g.fillStyle=P.mond;
    for(let i=0;i<260;i++){ g.globalAlpha=.45+R()*.5; g.fillRect(Math.floor(R()*LEVEL_B),Math.floor(R()*(h-22)),1,1); } g.globalAlpha=1;
    const mx=560,my=16, hof=g.createRadialGradient(mx,my,3,mx,my,22);
    hof.addColorStop(0,'rgba(200,220,255,.25)'); hof.addColorStop(1,'rgba(200,220,255,0)'); g.fillStyle=hof; g.fillRect(mx-22,my-22,44,44);
    g.fillStyle=P.mond; g.fillRect(mx-3,my-4,6,8); g.fillRect(mx-4,my-3,8,6); g.fillStyle=P.himmelUnten; g.fillRect(mx+1,my-3,2,2);
    const yb=h-4; malStadt(g,LEVEL_B,yb,6,18,5,P.stadt,0); malStadt(g,LEVEL_B,yb,3,12,11,P.stadtNah,.22);
    g.fillStyle=P.stadtNah; g.fillRect(380,yb-30,1,30); g.fillRect(377,yb-24,7,1); g.fillRect(150,yb-14,5,14); g.fillRect(149,yb-15,7,1); g.fillStyle=P.rot; g.fillRect(380,yb-31,1,1);
    g.fillStyle=P.wandHell; g.fillRect(0,h-4,LEVEL_B,1); g.fillStyle=P.wand; g.fillRect(0,h-3,LEVEL_B,3);
    g.fillStyle=P.ink; g.fillRect(0,h-1,LEVEL_B,1); });
}
/* Fundament unter dem Erdgeschoss: Ziegel, Rohre, Kellerfenster mit Mondstreifen. */
function kellerBild(){
  return verlauf('kulKeller',LEVEL_B,TUNE.kellerHoehe,g=>{
    const h=TUNE.kellerHoehe; g.fillStyle=P.ziegel; g.fillRect(0,0,LEVEL_B,h);
    for(let y=0,r=0;y<h;y+=4,r++){ g.fillStyle=P.ziegelHell; g.fillRect(0,y,LEVEL_B,1);
      for(let x=(r%2)*6;x<LEVEL_B;x+=12) g.fillRect(x,y,1,4); }
    for(const [y,hh] of [[14,3],[34,2]]){
      g.fillStyle=P.rohr; g.fillRect(0,y,LEVEL_B,hh); g.fillStyle=P.rohrHell; g.fillRect(0,y,LEVEL_B,1);
      g.fillStyle=P.ink; g.fillRect(0,y+hh,LEVEL_B,1);
      g.fillStyle=P.rohrHell; for(let x=20;x<LEVEL_B;x+=70) g.fillRect(x,y-1,3,hh+2); }
    g.fillStyle=P.rot; g.globalAlpha=.6; g.fillRect(300,10,5,1); g.fillRect(302,8,1,3); g.globalAlpha=1;
    for(let x=90;x<LEVEL_B;x+=150){
      g.fillStyle=P.ink; g.fillRect(x,2,14,7); g.fillStyle=P.himmelUnten; g.fillRect(x+1,3,12,5);
      g.fillStyle=P.rahmen; g.fillRect(x+4,3,1,5); g.fillRect(x+9,3,1,5);
      g.fillStyle=P.mondlicht; g.globalAlpha=.07; g.beginPath(); g.moveTo(x+1,9); g.lineTo(x+13,9); g.lineTo(x+26,h); g.lineTo(x+10,h); g.fill(); g.globalAlpha=1; }
    const fade=g.createLinearGradient(0,0,0,h); fade.addColorStop(0,'rgba(7,6,13,.15)'); fade.addColorStop(1,'rgba(7,6,13,.5)');
    g.fillStyle=fade; g.fillRect(0,0,LEVEL_B,h); });
}
const kulBild=(c,x,y)=>ctx.drawImage(c,Math.round(x),Math.round(y));
/* Wandfelder einer Etage: Fenster mit Mond und Stadt, dazwischen Pinnwaende. */
function zeichneWandfelder(e,by,fern){
  const von=S.kamX-24, bis=S.kamX+W+24, deckeY=by-52;
  /* Fremde Etage oben am Bildrand: dort stehen HUD und Ziel - Wandfelder weglassen. */
  if(fern&&deckeY+9-S.kamY<TUNE.hudFrei) return;
  ctx.globalAlpha=fern?TUNE.fensterFern:1;
  let k=0;
  for(let x=TUNE.fensterX0;x<LEVEL_B-TREPPE_L-20;x+=TUNE.fensterRaster,k++){
    if(Math.abs(x-TREPPE_R)<30||x<von||x>bis) continue;
    const art=(k+e)%3;
    if(art===2){ kulBild(pinnwandBild(),x-9,deckeY+13); continue; }
    kulBild(fensterBild(art),x-9,deckeY+9);
    if(!fern){ ctx.globalAlpha=TUNE.fensterMond; ctx.fillStyle=P.mondlicht;
      ctx.beginPath(); ctx.moveTo(x-9,deckeY+25); ctx.lineTo(x+9,deckeY+25);
      ctx.lineTo(x+19,by-TUNE.tiefeBand); ctx.lineTo(x+1,by-TUNE.tiefeBand); ctx.fill(); ctx.globalAlpha=1; }
  }
  ctx.globalAlpha=fern?TUNE.fensterFern:1;
  for(const tx of [TREPPE_L,TREPPE_R]){ const sx=tx+(tx<LEVEL_B/2?27:-38);
    if(sx>von&&sx<bis) kulBild(notausgangBild(),sx,deckeY+14); }
  ctx.globalAlpha=1;
}

function zeichneKorridor(){
  const kx=Math.round(S.kamX), ky=Math.round(S.kamY);
  ctx.save(); ctx.translate(-kx,-ky);

  if(TUNE.kulisse){
    ctx.drawImage(dachBild(),0,BODEN[BODEN.length-1]-52-TUNE.dachHoehe);
    ctx.drawImage(kellerBild(),0,BODEN[0]+10);
  }
  for(let e=0;e<BODEN.length;e++){
    const by=BODEN[e], deckeY=by-52;
    const fern = e!==S.etage;
    /* Wand - endet jetzt oberhalb des Laufbandes */
    ctx.fillStyle = fern?'#12141f':P.wand;
    ctx.fillRect(0,deckeY,LEVEL_B,56-TUNE.tiefeBand);
    /* Laufband: die Flaeche, auf der man nach hinten und vorne geht.
       Ohne sichtbares Band wirkt die Tiefe wie ein Schwebefehler. */
    ctx.fillStyle = fern?'#0e1018':'#171a29';
    ctx.fillRect(0,by-TUNE.tiefeBand,LEVEL_B,TUNE.tiefeBand);
    ctx.fillStyle = fern?'#141622':'#1f2334';
    ctx.fillRect(0,by-TUNE.tiefeBand,LEVEL_B,1);
    /* Sockelleiste und Boden */
    ctx.fillStyle = fern?'#0e1018':P.boden; ctx.fillRect(0,by,LEVEL_B,10);
    ctx.fillStyle = fern?'#1b1e2c':P.bodenKante; ctx.fillRect(0,by,LEVEL_B,1);
    /* Fliesenmuster */
    ctx.fillStyle = fern?'#101320':'#191d2e';
    for(let x=0;x<LEVEL_B;x+=16) ctx.fillRect(x,by+3,8,1);
    /* Wandkacheln (auf fremden Etagen schwaecher: angedeutet, damit unten kein schwarzes Loch bleibt) */
    ctx.fillStyle=fern?'#20243a':P.wandHell;
    for(let x=0;x<LEVEL_B;x+=24) ctx.fillRect(x,deckeY+30,1,22);
    ctx.fillRect(0,deckeY+30,LEVEL_B,1);
    /* Fugen im Laufband - nur auf der eigenen Etage, ganz leise */
    if(TUNE.kulisse&&!fern){ ctx.fillStyle='#1f2438'; for(let x=20;x<LEVEL_B;x+=40) ctx.fillRect(x,by-TUNE.tiefeBand+1,1,TUNE.tiefeBand-1); }
    if(TUNE.kulisse){
      zeichneWandfelder(e,by,fern);
      if(TUNE.fussleiste){ ctx.fillStyle=fern?'#171a28':'#272b43'; ctx.fillRect(0,by-TUNE.tiefeBand-3,LEVEL_B,3);
        ctx.fillStyle=fern?'#1b1e2e':'#363b5a'; ctx.fillRect(0,by-TUNE.tiefeBand-3,LEVEL_B,1); }
    }
    /* Deckenlampen mit Flackern */
    for(let x=60;x<LEVEL_B;x+=120){
      const flack = TUNE.flackern ? (Math.sin(x*3.1+S.t*(x%7+3))>-.75?1:.25) : 1;
      ctx.globalAlpha=fern?.25:flack;
      sprite(SPR.lampe,x,deckeY+3);
      if(!fern&&flack>.5){
        ctx.drawImage(verlauf('lampenlicht',64,54,g=>{
          const gr=g.createRadialGradient(32,6,2,32,6,50);
          gr.addColorStop(0,'rgba(207,227,255,.16)'); gr.addColorStop(1,'rgba(207,227,255,0)');
          g.fillStyle=gr; g.fillRect(0,0,64,54); }), x-28, deckeY+4);
      }
      ctx.globalAlpha=1;
    }
    /* Spinde - hier kann man sich verstecken */
    SPINDE.forEach((sp,si)=>{ if(sp.e!==e) return;
      const sy=by-10;
      ctx.globalAlpha=fern?.4:1;
      const drin = S.imSpind===si;
      sprite(SPR.spind,sp.x,sy,1, drin?'#3a4155':null);
      if(!fern){
        const nah = S.etage===e && Math.abs(S.x-sp.x)<TUNE.spindReichweite && S.modus==='spiel';
        if(drin){
          /* Sehschlitz - du steckst drin und lugst raus */
          ctx.fillStyle='#000'; ctx.fillRect(sp.x+1,sy+3,4,1);
          ctx.fillStyle=P.neon2; ctx.fillRect(sp.x+2,sy+3,2,1);
          if(Math.floor(S.t*3)%2===0) text(tasteText('E RAUS','RAUS'),sp.x+3-textW(tasteText('E RAUS','RAUS'))/2,sy-9,P.gold);
        } else if(nah){
          const frei=S.spindAbkuehlung<=0;
          ctx.globalAlpha=.55; ctx.fillStyle=frei?P.gold:P.dunkel;
          ctx.fillRect(sp.x-1,sy-2,8,1); ctx.globalAlpha=1;
          if(Math.floor(S.t*4)%2===0){
            const t=frei?aktionsMarke():Math.ceil(S.spindAbkuehlung)+'';
            text(t,sp.x+3-textW(t)/2,sy-9,frei?P.gold:P.rot);
          }
        }
      }
      ctx.globalAlpha=1;
    });

    /* Routine-Orte: Kaffeeautomat, Kopierer, Klo. Man soll sehen, wohin
       ein Lehrer unterwegs ist, bevor er dort ankommt. */
    for(const ro of ROUTINEN){ if(ro.e!==e) continue;
      const rows=SPR[ro.spr];
      ctx.globalAlpha=fern?.4:1; sprite(rows,ro.x,by-rows.length); ctx.globalAlpha=1; }
    /* Max Ferdis Spind */
    if(CODESPIND.e===e){
      const sy=by-10, offen=flag('ferdiSpindOffen');
      ctx.globalAlpha=fern?.4:1;
      sprite(SPR.codespind,CODESPIND.x,sy,1,offen?'#3a3350':null);
      if(!fern){
        text('FERDI',CODESPIND.x+3-textW('FERDI')/2,sy-8,offen?P.dunkel:P.dim);
        if(amCodespind()&&S.modus==='spiel'&&Math.floor(S.t*4)%2===0)
          text(aktionsMarke(),CODESPIND.x+2,sy-15,P.gold);
      }
      ctx.globalAlpha=1;
    }

    if(POLAROID.e===e&&flag('ferdiSpindOffen')&&typeof MOMENT!=='undefined'){
      MOMENT.zeichneFund(POLAROID.x,by-9,1);
      if(!fern&&amPolaroid()&&S.modus==='spiel'&&Math.floor(S.t*4)%2===0)
        text(IS_TOUCH?'FOTO':'E: FOTO',POLAROID.x+4-textW(IS_TOUCH?'FOTO':'E: FOTO')/2,by-18,P.gold);
    }

    /* Tueren */
    RAEUME.forEach((r,i)=>{ if(r.e!==e) return;
      const ty=by-12;
      ctx.globalAlpha=fern?.4:1;
      sprite(SPR.tuer,r.x,ty);
      if(!fern){
        /* Ab Hinweisstufe 2 ist der Zielraum markiert */
        const markiert = S.hinweisStufe>=2 && i===S.schluesselRaum && !S.hatSchluessel;
        const beschriftung=S.entdeckt.has(i)?r.name:'? ? ?';
        const col = markiert?P.gold : (S.entdeckt.has(i)?P.dim:P.dunkel);
        text(beschriftung, r.x+4-textW(beschriftung)/2, ty-8, col);
        if(markiert){
          const blink=Math.floor(S.t*3)%2===0;
          ctx.globalAlpha=blink?.85:.4; ctx.fillStyle=P.gold;
          ctx.fillRect(r.x-1,ty-1,10,1); ctx.fillRect(r.x-1,ty+12,10,1);
          ctx.globalAlpha=1;
          if(blink) sprite(SPR.schluessel,r.x+2,ty-17);
        }
      }
      ctx.globalAlpha=1;
    });

    /* Ausgang */
    if(e===AUSGANG.e){
      const ay=by-14;
      ctx.fillStyle=S.hatSchluessel?P.gruen:'#3a2a2a';
      ctx.fillRect(AUSGANG.x-1,ay-1,12,15);
      sprite(SPR.tuer,AUSGANG.x,ay+2);
      text('AUSGANG',AUSGANG.x+4-textW('AUSGANG')/2,ay-9,S.hatSchluessel?P.gruen:P.rot);
      if(!S.hatSchluessel) text('X',AUSGANG.x+4,ay+4,P.rot);
    }

    /* Treppenhaus - muss auf einen Blick auffallen, sonst findet man es nicht */
    [[TREPPE_L,1],[TREPPE_R,-1]].forEach(([tx,dir])=>{
      ctx.globalAlpha=fern?.3:1;
      /* Nische in der Wand */
      ctx.fillStyle='#0d0f18'; ctx.fillRect(tx-20,by-46,40,46);
      ctx.fillStyle=P.wandHell; ctx.fillRect(tx-20,by-46,40,1);
      ctx.fillStyle='#0a0c14'; ctx.fillRect(tx-20,by-46,1,46); ctx.fillRect(tx+19,by-46,1,46);
      /* Stufen */
      for(let k=0;k<8;k++){
        ctx.fillStyle = k%2 ? '#39405c' : '#2b3149';
        ctx.fillRect(tx-16*dir+k*4*dir, by-3-k*4, 5, 4);
      }
      /* Gelaender */
      ctx.fillStyle='#525a7d';
      for(let k=0;k<8;k++) ctx.fillRect(tx-16*dir+k*4*dir+2, by-11-k*4, 1, 5);
      if(!fern){
        const oben=e<BODEN.length-1, unten=e>0;
        const nah=S.etage===e&&anTreppe(S.x)&&S.modus==='spiel';
        const blink=Math.floor(S.t*3)%2===0;
        text('TREPPE',tx-textW('TREPPE')/2,by-54,nah?P.gold:P.dunkel);
        /* Ab Hinweisstufe 1 steht hier, in welche Etage du musst */
        if(S.hinweisStufe>=1&&!S.hatSchluessel){
          const zE=zielEtage();
          if(zE!==e){ const pfeil=IS_TOUCH?(zE>e?'HOCH':'RUNTER'):(zE>e?'W':'S');
            if(Math.floor(S.t*2)%2===0) text(pfeil+' ETAGE '+(zE+1),tx-textW('W ETAGE 1')/2,by-62,P.gold); }
          else text('HIER',tx-textW('HIER')/2,by-62,P.gruen);
        }
        if(S.hatSchluessel){ if(e>0){ if(Math.floor(S.t*2)%2===0){ const at=tasteText('S AUSGANG','RUNTER: AUSGANG'); text(at,tx-textW(at)/2,by-62,P.gold); } } else text('AUSGANG >>>',tx-textW('AUSGANG >>>')/2,by-62,P.gruen); }
        if(!IS_TOUCH&&oben&&(!nah||blink)) text('W',tx-14,by-46,nah?P.gold:P.dim);
        if(!IS_TOUCH&&unten&&(!nah||blink)) text('S',tx+11,by-46,nah?P.gold:P.dim);
        if(nah){ ctx.globalAlpha=.5; ctx.fillStyle=P.gold;
          ctx.fillRect(tx-20,by-1,40,1); ctx.globalAlpha=1; }
      }
      ctx.globalAlpha=1;
    });
  }

  /* Lehrer */
  /* Sichtkegel zuerst, flach auf dem Laufband - sie liegen unter allen
     Figuren, sonst ueberdecken sie die Lehrer. */
  for(const L of S.lehrer){
    if(L.e!==S.etage||L.weg) continue;
    const by=BODEN[L.e];
    const w=(L.chef?TUNE.chefSicht:TUNE.sichtWeite)*(S.schleicht?TUNE.schleichSicht:1);
    ctx.globalAlpha=.10+L.verdacht*.22;
    ctx.fillStyle=L.jagd>0?P.rot:(L.chef?'#e0708f':P.gold);
    /* Der Kegel oeffnet sich mit der Entfernung und hat seitlich eine
       Grenze (welt.js). Als Trapez gezeichnet sieht man sofort, wo man
       hinten oder vorne vorbeikommt. */
    const richtung=Math.sign(L.v)||1;
    for(let d=3; d<w; d+=3){
      const px = richtung>0 ? L.x+6+d : L.x+2-d-3;
      const halbWelt = Math.min(TUNE.kegelOeffnung*d, TIEFE.kegelMax*TUNE.tiefeWelt);
      const halb = halbWelt/TUNE.tiefeWelt;
      const t0=Math.max(0,L.t-halb), t1=Math.min(1,L.t+halb);
      const y0=by-tiefeVersatz(t0), y1=by-tiefeVersatz(t1);
      ctx.fillRect(px,y0,3,Math.max(1,y1-y0+1));
    }
    ctx.globalAlpha=1;
  }

  /* Figuren der eigenen Etage nach Tiefe sortiert - wer hinten steht,
     wird zuerst gezeichnet und damit verdeckt. */
  const figuren=[];

  for(const L of S.lehrer){
    const by=BODEN[L.e], fern=L.e!==S.etage;
    const malen=()=>{
      if(L.weg) return;              // auf dem Klo - weg aus dem Flur
      ctx.globalAlpha=fern?.35:1;
      const versatz=fern?0:tiefeVersatz(L.t);
      const yb=by-versatz;
      const bewegt=Math.abs(L.v)>0;
      const rows = L.chef ? SPR.direktor
                 : ((L.jagd>0||bewegt) && Math.floor(S.t*6)%2 ? SPR.lehrerGeh : SPR.lehrer);
      const hoehe = L.chef?17:13;
      if(!fern){
        ctx.globalAlpha=.26; ctx.fillStyle='#000';
        ctx.fillRect(Math.round(L.x),Math.round(yb),7,1);
        ctx.globalAlpha=1;
        outline(rows,L.x,yb-hoehe,1,.6);
      }
      if(L.v>0) spriteFlip(rows,L.x,yb-hoehe); else sprite(rows,L.x,yb-hoehe);
      if(!fern&&L.routine&&L.routine.da) text(L.routine.was,L.x+3-textW(L.routine.was)/2,yb-hoehe-8,P.dim);
      if(L.hausmeister&&!fern){
        if(L.hatSchluessel){
          sprite(SPR.schluessel,L.x+(L.v>0?-3:7),yb-7);
          if(Math.floor(S.t*2)%2===0) text('HAUSMEISTER',L.x+3-textW('HAUSMEISTER')/2,yb-24,P.gold);
        }
        const abgelenkt=L.abgelenkt>0||L.suchtX!=null;
        if(abgelenkt&&L.hatSchluessel&&Math.floor(S.t*5)%2===0)
          text('JETZT',L.x+3-textW('JETZT')/2,yb-31,P.gruen);
        else if(!abgelenkt&&L.hatSchluessel&&L.e===S.etage&&Math.abs(L.x-S.x)<14&&Math.floor(S.t*4)%2===0){ const rt=tasteText('E REDEN','REDEN'); text(rt,L.x+3-textW(rt)/2,yb-31,P.gold); }
      }
      if(!fern&&L.verdacht>.02){
        const bw=14;
        ctx.fillStyle='#000a'; ctx.fillRect(L.x-4,yb-22,bw+2,4);
        ctx.fillStyle=L.jagd>0?P.rot:(L.verdacht>.6?P.gold:P.neon2);
        ctx.fillRect(L.x-3,yb-21,Math.round(bw*L.verdacht),2);
        if(L.jagd>0&&Math.floor(S.t*8)%2===0) text('!',L.x+2,yb-28,P.rot);
      }
      ctx.globalAlpha=1;
    };
    if(fern) malen(); else figuren.push({t:L.t, mal:malen});
  }

  /* Spieler */
  const blinkt = S.unverwundbar>0 && Math.floor(S.t*16)%2===0;
  if(!blinkt&&S.modus!=='cutscene'&&S.imSpind<0){
    figuren.push({t:S.tiefe, mal:()=>{
      const yb=S.y-tiefeVersatz(S.tiefe);
      ctx.globalAlpha=.26; ctx.fillStyle='#000';
      ctx.fillRect(Math.round(S.x),Math.round(S.y-tiefeVersatz(S.tiefe)),7,1);
      ctx.globalAlpha=1;
      zeichneSpieler(S.x,yb);
    }});
  }
  zeichneNachTiefe(figuren);

  /* Cutscene: Direktor und Spieler */
  if(S.modus==='cutscene'){
    const dy=S.dirY;
    outline(SPR.direktor,S.dirX,dy-17,1,.6);
    ctx.save();
    if(S.szene>=7){ ctx.translate(S.dirX+5,dy-8); ctx.rotate(S.szeneT*6); ctx.translate(-5,-9);
      sprite(SPR.direktor,0,0); ctx.restore(); }
    else { ctx.restore(); sprite(SPR.direktor,S.dirX,dy-17); }
    const rows = S.szene>=5 ? SPR.packen : SPR.steh;
    outline(rows,S.x,S.y-13,1,.6);
    if(S.blick<0) spriteFlip(rows,S.x,S.y-13); else sprite(rows,S.x,S.y-13);
  }

  /* Geworfener Gegenstand */
  if(S.wurf&&S.wurf.e===S.etage){
    ctx.fillStyle='#8c94ad';
    ctx.fillRect(Math.round(S.wurf.x),Math.round(S.wurf.y),3,3);
    ctx.fillStyle='#4a4363';
    ctx.fillRect(Math.round(S.wurf.x)-2,Math.round(S.wurf.y)+1,2,1);
  }
  /* Suchmarkierung, wenn ein Lehrer einem Geraeusch nachgeht */
  for(const L of S.lehrer){
    if(L.suchtX==null||L.e!==S.etage) continue;
    if(Math.floor(S.t*5)%2===0){
      ctx.fillStyle=P.gold;
      ctx.fillRect(Math.round(L.suchtX)-2,BODEN[L.e]-2,5,1);
      text('?',Math.round(L.suchtX),BODEN[L.e]-10,P.gold);
    }
  }

  /* Staub */
  for(const p of STAUB){ ctx.globalAlpha=Math.max(0,p.leben/p.max);
    ctx.fillStyle='#6b6488'; ctx.fillRect(Math.round(p.x),Math.round(p.y),1,1); }
  ctx.globalAlpha=1;

  ctx.restore();

  /* Dunkelheit auf fremde Etagen */
  ctx.drawImage(verlauf('vignette',W,H,g=>{
    const gr=g.createRadialGradient(W/2,H*.6,40,W/2,H*.6,W*.62);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,'+TUNE.vignetteStaerke+')');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);

  /* Dunkelheit: Stromausfall oder die kaputte Etage.
     Die Taschenlampe vergroessert den Kreis - deshalb lohnt sie sich. */
  const kaputteEtage = S.etage===TUNE.dunkleEtage;
  if(S.dunkelT>0 || kaputteEtage){
    const flackern = S.dunkelT>0 ? Math.min(1,S.dunkelT*2.2)*(Math.random()<.12?.4:1) : 1;
    const staerke = (S.dunkelT>0?.92:.86)*flackern;
    const radius = S.lampe ? TUNE.lampeRadius : (kaputteEtage?TUNE.dunkelRadius:24);
    const px=Math.round(S.x-S.kamX)+3, py=Math.round(S.y-S.kamY)-6;
    ctx.globalAlpha=staerke;
    ctx.drawImage(verlauf('dunkel'+radius,W*2,H*2,g=>{
      const gr=g.createRadialGradient(W,H,radius*.35,W,H,radius*2.2);
      gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)');
      g.fillStyle=gr; g.fillRect(0,0,W*2,H*2); }), px-W, py-H);
    ctx.globalAlpha=1;
    /* Warmer Lichtschein der Lampe */
    if(S.lampe){
      ctx.globalAlpha=.16;
      ctx.drawImage(verlauf('lampenschein',160,160,g=>{
        const gr=g.createRadialGradient(80,80,4,80,80,78);
        gr.addColorStop(0,'rgba(255,240,190,1)'); gr.addColorStop(1,'rgba(255,240,190,0)');
        g.fillStyle=gr; g.fillRect(0,0,160,160); }), px-80, py-80);
      ctx.globalAlpha=1;
    }
  }

  /* Blick aus dem Spind. Der Schlitz bleibt klar - vorher war er
     zusaetzlich abgedunkelt, dadurch sah man genau nichts. */
  if(S.imSpind>=0){
    const py=Math.round(S.y-S.kamY)-9;
    const hoehe=11;
    ctx.fillStyle='#000';
    ctx.fillRect(0,0,W,Math.max(0,py));
    ctx.fillRect(0,py+hoehe,W,H-(py+hoehe));

    /* Nahaufnahme: wer vorbeigeht, wird gross gezeichnet.
       Das ist der Moment, den man aus dem Spind sehen soll. */
    const nah=S.lehrer.filter(L=>L.e===S.etage)
                      .sort((a,b)=>Math.abs(a.x-S.x)-Math.abs(b.x-S.x))[0];
    const abstand=nah?Math.abs(nah.x-S.x):999;
    if(nah&&abstand<80){
      const naehe=1-Math.min(1,abstand/80);
      const sc=Math.max(2,Math.round(2+naehe*2));
      const rows=nah.chef?SPR.direktor
                :(Math.floor(S.t*7)%2?SPR.lehrerGeh:SPR.lehrer);
      const bild=holeSprite(rows,sc);
      ctx.save();
      ctx.beginPath(); ctx.rect(0,py,W,hoehe); ctx.clip();
      const bx=Math.round(W/2+(nah.x-S.x)*2.4-bild.width/2);
      const by=Math.round(py+hoehe-bild.height*0.55);
      ctx.globalAlpha=.35; ctx.fillStyle='#000';
      ctx.fillRect(bx-2,py,bild.width+4,hoehe); ctx.globalAlpha=1;
      if(nah.v>0){ ctx.save(); ctx.translate(bx+bild.width,by); ctx.scale(-1,1);
                   ctx.drawImage(bild,0,0); ctx.restore(); }
      else ctx.drawImage(bild,bx,by);
      ctx.restore();
      /* Herzschlag, je naeher desto staerker */
      if(naehe>.35){
        const puls=(Math.sin(S.t*9)*.5+.5)*naehe;
        ctx.globalAlpha=puls*.35; ctx.fillStyle=P.rot;
        ctx.fillRect(0,py,W,hoehe); ctx.globalAlpha=1;
      }
    }
    /* Kanten der Spindtuer */
    ctx.fillStyle='#454e66'; ctx.fillRect(0,py-2,W,2); ctx.fillRect(0,py+hoehe,W,2);
    ctx.fillStyle='#1b2030'; ctx.fillRect(0,py-3,W,1); ctx.fillRect(0,py+hoehe+2,W,1);
    /* Luefterschlitze links und rechts als Rahmen */
    ctx.fillStyle='#2a3145';
    for(let x=4;x<W;x+=6){ ctx.fillRect(x,py-6,3,1); ctx.fillRect(x,py+hoehe+4,3,1); }
    if(Math.floor(S.t*2)%2===0) text(tasteText('E  RAUS','RAUS'),W/2-textW(tasteText('E  RAUS','RAUS'))/2,py+hoehe+10,P.dunkel);
  }
}

function zeichneSpieler(x,y){
  let rows;
  if(!S.amBoden) rows = S.vy<0?SPR.sprung:SPR.fall;
  else if(tempo2D(S.vx,S.vt)>12) rows = SPR.geh[Math.floor(S.gehPhase)%4];
  else rows = SPR.steh;
  outline(rows,x,y-13,1,.6);
  if(S.blick<0) spriteFlip(rows,x,y-13); else sprite(rows,x,y-13);
  /* Schatten */
  ctx.globalAlpha=.28; ctx.fillStyle='#000';
  ctx.fillRect(Math.round(x),BODEN[S.etage],7,1); ctx.globalAlpha=1;
}

/* ---- Rauminneres ---- */
function zeichneRaum(){
  const r=RAEUME[S.raum];
  const st=STIL[r.stil]||STIL.klasse;
  const bodenY=136, deckeY=44;
  /* Kulisse (einmal vorgezeichnet), Schild, Raumlicht von oben */
  ctx.drawImage(raumKulisse(S.raum),0,0);
  raumDeko(st,deckeY);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,bodenY,W,1);
  ctx.drawImage(verlauf('raumlicht'+r.stil,W,90,g=>{
    const gr=g.createLinearGradient(0,0,0,90);
    gr.addColorStop(0,st.licht); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; g.fillRect(0,0,W,90); }),0,deckeY);
  /* Tuer zurueck */
  sprite(SPR.tuer,30,bodenY-12);
  text('RAUS',30+4-textW('RAUS')/2,bodenY-20,S.anTuerRaus?P.gold:P.dunkel);

  /* Moebel */
  const plaetze=moebelPlaetze(r);
  plaetze.forEach((p,i)=>{
    const rows=SPR[p.typ]||SPR.kiste;
    const hoehe=rows.length;
    const y=bodenY-hoehe;
    ctx.globalAlpha=TUNE.raum.kontaktSchatten; ctx.fillStyle='#000'; ctx.fillRect(p.x-1,bodenY,rows[0].length+2,2); ctx.globalAlpha=1;
    outline(rows,p.x,y,1,.5);
    sprite(rows,p.x,y);
    const durchsucht=S.durchsucht.has(S.raum+':'+i);
    if(durchsucht){ text('OK',p.x+8-textW('OK')/2,y-8,P.dunkel); }
    else if(S.nahesMoebel===i){
      if(Math.floor(S.t*4)%2===0) text(aktionsMarke(),p.x+8-1,y-9,P.gold);
      ctx.globalAlpha=.5; ctx.fillStyle=P.gold; ctx.fillRect(p.x,bodenY-1,16,1); ctx.globalAlpha=1;
    }
  });

  /* Spieler im Raum */
  const rows = Math.abs((rechtsAn?1:0)-(linksAn?1:0))>0 ? SPR.geh[Math.floor(S.t*8)%4]
             : (S.suchT>0?SPR.suchen:SPR.steh);
  outline(rows,S.raumX-3,bodenY-13,1,.6);
  if(S.blick<0) spriteFlip(rows,S.raumX-3,bodenY-13); else sprite(rows,S.raumX-3,bodenY-13);

  /* Suchbalken */
  if(S.suchT>0){
    const f=1-S.suchT/TUNE.suchDauer, bw=30;
    ctx.fillStyle='#000a'; ctx.fillRect(S.raumX-bw/2-1,bodenY-24,bw+2,5);
    ctx.fillStyle=P.gold;  ctx.fillRect(S.raumX-bw/2,bodenY-23,Math.round(bw*f),3);
    text('DURCHSUCHEN',(W-textW('DURCHSUCHEN'))/2,bodenY-34,P.dim);
  }

  /* Eintrittsblende */
  if(S.blende>0){ ctx.fillStyle=`rgba(0,0,0,${S.blende.toFixed(2)})`; ctx.fillRect(0,0,W,H); }
  /* Vignette */
  ctx.drawImage(verlauf('raumvig',W,H,g=>{
    const gr=g.createRadialGradient(W/2,H*.55,50,W/2,H*.55,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.6)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
}

/* ---- HUD ---- */
function hud(){
  if(S.modus==='titel') return;
  /* Herzen */
  for(let i=0;i<TUNE.leben+schwer().leben;i++){
    const x=6+i*7,y=6, voll=i<S.hp;
    if(!voll){ ctx.fillStyle='#2a2440'; ctx.fillRect(x,y,5,4); ctx.fillRect(x+1,y+4,3,1); continue; }
    ctx.fillStyle=(S.hp===1&&Math.floor(S.t*6)%2===0)?P.weiss:P.rot;
    ctx.fillRect(x,y,2,3); ctx.fillRect(x+3,y,2,3); ctx.fillRect(x+1,y+2,3,2); ctx.fillRect(x+2,y+4,1,1);
  }
  /* Schluessel */
  if(S.hatSchluessel){ sprite(SPR.schluessel,W-14,5); text('OK',W-24,6,P.gold); }
  else { ctx.globalAlpha=.3; sprite(SPR.schluessel,W-14,5); ctx.globalAlpha=1; }
  /* Etage */
  if(S.modus!=='raum'){
    const t='ETAGE '+(S.etage+1);
    text(t,(W-textW(t))/2,6,P.dunkel);
  }
  /* Flucht: der Countdown gross oben mittig. Unter fluchtWarnSek blinkt er rot. */
  if(S.fluchtAn&&S.modus!=='ende'){
    const sek=Math.ceil(S.fluchtT), zeit='0:'+String(sek).padStart(2,'0');
    const blinkt=Math.floor(S.t*(typeof FX!=='undefined'?FX.hz(2):2))%2===0;
    const farbe = sek<=TUNE.fluchtWarnSek ? (blinkt?P.rot:P.weiss) : P.gold;
    textC(zeit,22,farbe,2);
  }
  /* Was du bisher weisst */
  if(!S.hatSchluessel){
    const t=zielKurz();
    if(t) text(t,(W-textW(t))/2,14,P.gold);
  }
  /* Uhr - der Druck im Hintergrund */
  const std=Math.floor(S.minute/60), min=Math.floor(S.minute%60);
  const uhr=std+':'+String(min).padStart(2,'0');
  const knapp=S.minute>=TUNE.endMinute-15;
  text(uhr,W-textW(uhr)-6,14,knapp&&Math.floor(S.t*4)%2===0?P.rot:(knapp?P.gold:(S.minute>=TUNE.endMinute-30?P.gold:P.dim)));

  /* Handy: Akku und Zustand */
  const ax=6, ay=H-20;
  ctx.fillStyle='#000a'; ctx.fillRect(ax-1,ay-1,16,7);
  ctx.fillStyle=S.lampe?P.gold:'#2a2440'; ctx.fillRect(ax,ay,14,5);
  ctx.fillStyle=S.akku>30?P.gruen:P.rot; ctx.fillRect(ax+1,ay+1,Math.round(12*S.akku/100),3);
  if(!IS_TOUCH&&S.lampe&&Math.floor(S.t*3)%2===0) text('Q',ax+18,ay,P.gold);
  if(S.stumm) text('STUMM',ax+18,ay,P.dunkel);
  if(S.vibriert>0&&Math.floor(S.t*20)%2===0) text('BZZZ',ax+18,ay-8,P.neon);

  /* Schleichen */
  if(S.schleicht) text('LEISE',6,H-12,P.neon2);
  /* Abkuehlungen */
  let rechts=[];
  if(S.spindAbkuehlung>0) rechts.push('SPIND '+Math.ceil(S.spindAbkuehlung));
  if(S.wurfAbkuehlung>0)  rechts.push('WURF '+Math.ceil(S.wurfAbkuehlung));
  rechts.forEach((t,i)=>text(t,W-textW(t)-6,H-12-i*8,P.dunkel));

  /* Chat der Jungs */
  S.chat.forEach((c,i)=>{
    const y=H-46+i*9, a=Math.max(0,Math.min(1,(9-c.alter)));
    if(a<=0) return;
    ctx.globalAlpha=a*.9;
    text(c.von+':',8,y,c.von==='MAX FERDI'?P.neon2:P.dunkel);
    text(c.txt,8+textW(c.von+':')+4,y,P.weiss);
    ctx.globalAlpha=1;
  });
  /* Jagdanzeige */
  if(S.lehrerJagt&&Math.floor(S.t*6)%2===0) textGlowC('LAUF',18,P.rot,2);
  /* Meldung */
  if(S.meldungT>0){ ctx.globalAlpha=Math.min(1,S.meldungT*2);
    textGlowC(S.meldung,H-30,P.weiss,1); ctx.globalAlpha=1; }
  /* Hinweis */
  if(S.hinweisT>0){ ctx.globalAlpha=Math.min(1,S.hinweisT);
    textGlowC(S.hinweis,H-20,P.gold,1); ctx.globalAlpha=1; }
  /* Aktionshinweis im Korridor */
  if(S.modus==='spiel'){
    const ri=raumBei(S.etage,S.x);
    let t=null;
    if(amAusgang(S.x)) t = S.hatSchluessel?tasteText('E  RAUS HIER','RAUS HIER'):tasteText('E  ABGESCHLOSSEN','ABGESCHLOSSEN');
    else if(ri>=0) t=tasteText('E  REIN','REIN');
    else if(anTreppe(S.x)) t = S.etage<BODEN.length-1 ? (IS_TOUCH?'HOCH':'W  HOCH') : (IS_TOUCH?'RUNTER':'S  RUNTER');
    if(t&&Math.floor(S.t*3)%2===0) textC(t,H-42,P.gold);
  }
}

/* ---- Bildschirme ---- */
function titelbild(){
  ctx.fillStyle='#07060d'; ctx.fillRect(0,0,W,H);
  for(let i=0;i<50;i++){ const x=(i*79)%W, y=(i*53)%H;
    ctx.fillStyle=i%7===0?'#2a2440':'#15121f'; ctx.fillRect(x,y,1,1); }
  textGlowC('NACHTSCHICHT',24,P.neon,3);
  textC('PARTY GAME DRUNK',34,P.dim);
  textC('LEVEL 1 - DIE SCHULE',46,P.dim);
  const zeilen=[
    'DU BIST NACH SCHULSCHLUSS EINGESPERRT',
    'FIND DEN SCHLUESSEL UND KOMM RAUS',
    'DIE LEHRER SIND NOCH DA',
  ];
  zeilen.forEach((z,i)=>textC(z,72+i*10,i===2?P.rot:P.weiss));
  if(IS_TOUCH){
    const st=[['STICK','LAUFEN'],['SANFT','SCHLEICHEN'],['AN TREPPE','HOCH ODER RUNTER'],
              ['KNOPF','TUER, SPIND, DURCHSUCHEN']];
    st.forEach((z,i)=>{ const y=100+i*8; text(z[0],44,y,P.gold); text(z[1],86,y,P.dim); });
  } else {
    /* Nur die vier Grundtasten - Lampe (Q), Wurf (R) kommen schon als
       eigene, ausprobierbare Schritte in der Lektion (nacht/lehre.js),
       H ist nur Audio und nicht spielentscheidend. Sieben Zeilen hier
       waren eine Bedienungsanleitung zum Lesen statt zum Merken. */
    const st=[['A D','LAUFEN'],['SHIFT','SCHLEICHEN'],['W S','AN DER TREPPE'],
              ['E','TUER, SPIND, DURCHSUCHEN']];
    st.forEach((z,i)=>{ const y=100+i*8; text(z[0],44,y,P.gold); text(z[1],78,y,P.dim); });
  }
  /* Schwierigkeit. Die alte Crew-Zeile stand hier - aber ein Start setzt
     die Nacht zurueck, die angezeigte Crew war also nie die, mit der man
     losging. */
  const sw=schwer().name;
  textC((IS_TOUCH?'':'< ')+'SCHWIERIGKEIT: '+sw+(IS_TOUCH?'':' >'),58,
        sw==='HART'?P.rot:sw==='LOCKER'?P.gruen:P.gold);
  if(Math.floor(S.t*1.6)%2===0) textGlowC(IS_TOUCH?'TIPPEN ZUM START':'LEERTASTE ODER E',H-19,P.weiss,1);
  /* Levelauswahl - ohne die sieht man nie, dass es Level 2 gibt.
     Am Handy uebernimmt die #levelbar unter dem Bild das - Tastenhinweise
     wie "Taste 2" gibt es dort schlicht nicht. */
  if(!IS_TOUCH){
    const a='LEERTASTE  LEVEL 1 - DIE SCHULE';
    const b='TASTE 2    LEVEL 2 - BEI MORITZ';
    text(a,(W-textW(a))/2,H-11,P.dunkel);
    text(b,(W-textW(b))/2,H-5,P.neon2);
    text('G: ENDEN',2,H-10,P.dim);
  }
  /* Am Handy liegt unten rechts der START-Knopf - UEBER steht dort oben rechts, gross genug zum Tippen. */
  if(IS_TOUCH){ ctx.fillStyle=P.dunkel; ctx.fillRect(W-40,3,38,13); text('UEBER',W-textW('UEBER')-9,7,P.weiss); }
  else text('U: UEBER',W-textW('U: UEBER')-2,H-10,P.dim);
}
function bildschirme(){
  if(S.modus==='pause'){
    ctx.fillStyle='#000000bb'; ctx.fillRect(0,0,W,H);
    textGlowC('PAUSE',76,P.weiss,3); textC(tasteText('P ZUM WEITERSPIELEN','MENUE ZU: WEITER'),100,P.dim);
  }
  if(S.modus==='gefangen'){
    ctx.fillStyle=`rgba(0,0,0,${Math.min(.8,S.szeneT*2).toFixed(2)})`; ctx.fillRect(0,0,W,H);
    textGlowC('ERWISCHT',48,P.rot,3);
    textC(S.faenger||'ERWISCHT',72,P.dim);
    textC(S.hp>0?'ZURUECK ZUR TREPPE':'KEINE VERSUCHE MEHR',86,P.weiss);
    textC('UHR -'+TUNE.zeitstrafe+' SEK',95,P.rot);
    if(S.szeneT>.6&&Math.floor(S.t*2)%2===0) textC(IS_TOUCH?'TIPPEN':'LEERTASTE',104,P.gold);
  }
  if(S.modus==='cutscene'){
    ctx.fillStyle='#000000aa'; ctx.fillRect(0,H-40,W,40);
    ctx.fillStyle=P.neon; ctx.fillRect(0,H-40,W,1);
    const s=SZENEN[S.szene];
    if(s&&s.txt){
      if(s.txt.includes('|')&&typeof zeichneKarte==='function') zeichneKarte(s.txt,H-31,P.weiss,1);
      else textC(s.txt.replace('|',' '),H-26,P.weiss);
    }
    if(!IS_TOUCH&&Math.floor(S.t*2)%2===0) text('E',W-12,H-10,P.dunkel);
  }
  if(S.modus==='ende'){
    ctx.fillStyle='#000000dd'; ctx.fillRect(0,0,W,H);
    if(S.gewonnen){
      textGlowC('LEVEL 1 GESCHAFFT',40,P.gold,2);
      textC('DIE NACHT FAENGT JETZT ERST AN',62,P.weiss);
      const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
      const zt=min+':'+String(sek).padStart(2,'0');
      textC('ZEIT  '+zt,84,S.neueBestzeit?P.gold:P.dim);
      if(S.neueBestzeit) textC('NEUE BESTZEIT',94,P.gold);
      else { const b=ladeBest();
        if(b!==null) textC('BESTZEIT  '+Math.floor(b/60)+':'+String(Math.floor(b%60)).padStart(2,'0'),94,P.dunkel); }
      textC('RAEUME DURCHSUCHT  '+S.durchsucht.size,106,P.dim);
      const crew=ladeCrew();
      if(crew.length) textC('DABEI: '+crew.join(', '),120,P.neon2);
      if(Math.floor(S.t*2)%2===0) textGlowC(tasteText('E  WEITER ZU LEVEL 2','TIPPEN: WEITER ZU LEVEL 2'),134,P.gruen,1);
    } else {
      textGlowC('GESCHNAPPT',48,P.rot,3);
      textC('DIE SCHULE HAT GEWONNEN',76,P.weiss);
    }
    if(!S.gewonnen&&Math.floor(S.t*2)%2===0) textC(tasteText('E ODER LEERTASTE: NOCHMAL','TIPPEN: NOCHMAL'),H-20,P.gold);
  }
}

/* ==========================================================================
   SCHLEIFE
   ========================================================================== */


starteSchleife();
