/* ============================================================================
   NACHTSCHICHT - LEVEL 3: DER NACHTBUS - level3/zeichnen.js
   Zeichnen: draw und alles Gemalte - und am Ende starteSchleife().
   Teil von level3.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Muss als LETZTE Level-Datei geladen werden.
   ========================================================================== */


/* ==========================================================================
   ZEICHNEN
   ========================================================================== */
function draw(dt){ musik(); zeichneAlles(dt); erzaehlZeichne(); }
function zeichneAlles(dt){
  ctx.fillStyle=P.ink; ctx.fillRect(0,0,W,H);
  if(S.modus==='titel'){ titelbild(); return; }
  if(S.modus==='intro'){ zeichneIntro(); return; }

  ctx.save();
  const wack = S.pegel>TUNE.wackelnAb ? (S.pegel-TUNE.wackelnAb)/45*3 : 0;
  const ruckelAmt = S.ruckelT>0 ? S.ruckelT/TUNE.ruckelDauer : 0;
  const wk=FX.wackel(1);
  /* Das Erschuettern kommt jetzt aus SAFT (kern.js verschiebt damit das ganze Bild);
     hier bleiben nur das Pegel-Schwanken und das Ruckeln des Busses. */
  const rx=(Math.sin(S.t*7)*wack+(Math.random()-.5)*TUNE.ruckelStaerke*2*ruckelAmt)*wk;
  const ry=(Math.cos(S.t*5.2)*wack*.6)*wk;
  ctx.translate(Math.round(rx),Math.round(ry));

  if(szeneFuerModus()==='sprint') zeichneSprint();
  else { zeichneBus(); if(S.modus==='kloppe'){ ctx.save(); ctx.translate(-Math.round(S.kamX),0);
         zeichneKloppe(); ctx.restore(); } }

  ctx.restore();

  hud();
  if(S.modus==='kloppe') kloppeHud();
  zeichneGespraech();
  if(S.blitz>0){ ctx.fillStyle=`rgba(255,255,255,${FX.blitz(S.blitz*.5).toFixed(3)})`; ctx.fillRect(0,0,W,H); }
  bildschirme();
}

function zeichneSpieler(){
  if(S.unverwundbarT>0&&Math.floor(S.t*12)%2===0) return;
  let rows;
  if(!S.amBoden) rows=S.vy<0?SPR.sprung:SPR.fall;
  else if(tempo2D(S.vx,S.vt)>12) rows=SPR.geh[Math.floor(S.gehPhase)%4];
  else rows=SPR.steh;
  /* Im Sprint gibt es keine Tiefe - da bleibt S.y der Boden. Im Bus
     verschiebt die Tiefe zusaetzlich, S.y traegt weiter die Sprunghoehe. */
  const versatz = szeneFuerModus()==='bus' ? BODEN-bodenY(S.tiefe) : 0;
  const y=S.y-versatz-rows.length;
  if(versatz!==0){
    ctx.globalAlpha=.26; ctx.fillStyle='#000';
    ctx.fillRect(Math.round(S.x-3),Math.round(bodenY(S.tiefe)),7,1); ctx.globalAlpha=1;
  }
  outline(rows,S.x-3,y,1,.6);
  if(S.blick<0) spriteFlip(rows,S.x-3,y); else sprite(rows,S.x-3,y);
}

function zeichneBusAussen(x){
  const y=BODEN-46;
  ctx.fillStyle=KEY.y; ctx.fillRect(x,y,70,46);
  ctx.fillStyle=KEY.i; ctx.fillRect(x,y+38,70,8);
  ctx.fillStyle='#0e0b1a'; ctx.fillRect(x+4,y+40,10,6); ctx.fillRect(x+54,y+40,10,6);
  for(let i=0;i<4;i++){ ctx.fillStyle='#ffd447cc'; ctx.fillRect(x+6+i*15,y+8,10,12); }
  ctx.fillStyle=P.gold; ctx.fillRect(x+2,y+2,66,3);
  if(Math.floor(S.t*4)%2===0){ ctx.fillStyle=P.rot; ctx.fillRect(x+62,y+30,4,4); }
  text('BUS',x+27,y+46+4,P.dim);
}


/* -- Kulisse der Strasse (Sprint): alles vorgezeichnet, pro Bild nur drawImage -- */
function kulisseHimmel(){
  const K=TUNE.kulisse;
  return verlauf('sprintHimmel'+W,W,BODEN,g=>{
    const gr=g.createLinearGradient(0,0,0,BODEN);
    gr.addColorStop(0,P.himmelOben); gr.addColorStop(1,P.himmelUnten);
    g.fillStyle=gr; g.fillRect(0,0,W,BODEN);
    for(let i=0;i<K.sterne;i++){        // feste Verteilung, kein Zufall
      g.fillStyle=i%5===0?'#ffffffcc':'#ffffff66';
      g.fillRect((i*i*37+i*101+13)%W,(i*i*53+i*29+7)%78+3,1,1); }
    const mx=Math.round(W*K.mondX), my=K.mondY;
    g.fillStyle='rgba(216,220,238,0.10)';
    g.beginPath(); g.arc(mx,my,K.mondR+6,0,Math.PI*2); g.fill();
    g.fillStyle=P.mond; g.beginPath(); g.arc(mx,my,K.mondR,0,Math.PI*2); g.fill();
    g.fillStyle=P.himmelOben;           // Sichel
    g.beginPath(); g.arc(mx+4,my-3,K.mondR-1,0,Math.PI*2); g.fill();
  });
}
function kulisseFern(){
  const K=TUNE.kulisse;
  return verlauf('sprintFern',K.fernBreite,BODEN,g=>{
    g.fillStyle=P.fern;
    for(let x=0,i=0;x<K.fernBreite;i++){ const bw=34+((i*29)%26), bh=48+((i*47)%34);
      g.fillRect(x,BODEN-bh,bw,bh);
      if(i%3===0) g.fillRect(x+bw*0.3,BODEN-bh-7,5,7);     // Schornstein
      if(i%4===1){ g.fillRect(x+3,BODEN-bh-3,bw-6,3); }    // flaches Dach
      for(let wy=BODEN-bh+5;wy<BODEN-6;wy+=9)               // ferne Fenster: wenige Goldpunkte
        for(let wx=x+4;wx<x+bw-4;wx+=7)
          if(((wx*7+wy*3+i)%11)<2){ g.fillStyle='rgba(255,212,71,0.55)'; g.fillRect(wx,wy,2,2); }
      g.fillStyle=P.fern;
      x+=bw+((i*13)%7); }
  });
}
function kulisseNah(){
  const K=TUNE.kulisse;
  return verlauf('sprintNah',K.nahBreite,BODEN,g=>{
    let n=0;
    for(let i=0,x=0;x<K.nahBreite;i++){
      const bw=40+((i*37)%14), bh=34+((i*53)%40);
      g.fillStyle=P.haus; g.fillRect(x,BODEN-bh,bw,bh);
      g.fillStyle=P.hausDach; g.fillRect(x,BODEN-bh,bw,2);
      for(let wy=BODEN-bh+7;wy<BODEN-9;wy+=10)
        for(let wx=x+6;wx<x+bw-8;wx+=12){
          const hell=(n++%K.fensterJede)===0;
          if(hell){ g.fillStyle='rgba(255,212,71,0.18)'; g.fillRect(wx-1,wy-1,8,8); }
          g.fillStyle=hell?P.fenster:P.fensterAus; g.fillRect(wx,wy,6,6);
          if(hell){ g.fillStyle=P.hausDach; g.fillRect(wx+3,wy,1,6); }   // Fensterkreuz
        }
      x+=bw+4+((i*11)%6); }
  });
}
function kulisseLaterne(){
  const K=TUNE.kulisse;
  return verlauf('sprintLaterne',64,BODEN,g=>{
    const kx=32, ky=BODEN-K.laterneHoehe;
    const gr=g.createLinearGradient(0,ky,0,BODEN);   // weicher Lichtkegel
    gr.addColorStop(0,'rgba(255,212,71,0.30)'); gr.addColorStop(1,'rgba(255,212,71,0.04)');
    g.fillStyle=gr; g.beginPath(); g.moveTo(kx-3,ky+2); g.lineTo(kx+3,ky+2);
    g.lineTo(kx+30,BODEN); g.lineTo(kx-30,BODEN); g.closePath(); g.fill();
    g.fillStyle=P.laterne; g.fillRect(kx-1,ky+4,2,K.laterneHoehe-4);
    g.fillRect(kx-4,BODEN-3,8,3);
    g.fillRect(kx-4,ky+1,8,2);
    g.fillStyle=P.fenster; g.fillRect(kx-3,ky+3,6,2);
  });
}
function zeichneLaternen(kx){
  const K=TUNE.kulisse, img=kulisseLaterne();
  const von=Math.floor((kx-K.laterneStart-32)/K.laterneAbstand);
  for(let i=Math.max(0,von);;i++){
    const lx=K.laterneStart+i*K.laterneAbstand;
    if(lx-32>kx+W||lx>SPRINT_B-200) break;
    ctx.drawImage(img,lx-32,0);
  }
}
function zeichneHaltestelle(){
  const K=TUNE.kulisse, hx=SPRINT_B+K.haltestelleX, sx=SPRINT_B+K.schildX;
  /* Wartehaeuschen: Rueckwand, Dach, Bank, Lichtfleck */
  ctx.fillStyle='rgba(255,212,71,0.10)'; ctx.fillRect(hx-4,BODEN-34,50,34);
  ctx.fillStyle='#0e1428'; ctx.fillRect(hx,BODEN-28,42,28);
  ctx.fillStyle='rgba(66,217,255,0.18)'; ctx.fillRect(hx+2,BODEN-26,38,22);
  ctx.fillStyle=P.haltDach; ctx.fillRect(hx-3,BODEN-31,48,3);
  ctx.fillStyle=P.laterne; ctx.fillRect(hx,BODEN-28,2,28); ctx.fillRect(hx+40,BODEN-28,2,28);
  ctx.fillStyle=P.boden; ctx.fillRect(hx+8,BODEN-8,26,2);
  /* Schild mit H */
  ctx.fillStyle=P.laterne; ctx.fillRect(sx+4,BODEN-38,2,38);
  ctx.fillStyle=P.haltGelb; ctx.fillRect(sx-2,BODEN-48,14,12);
  ctx.fillStyle=P.ink; ctx.fillRect(sx,BODEN-46,10,8);
  text('H',sx+4,BODEN-45,P.haltGelb);
}

/* Gehweg-Fugen und Gullydeckel, nur im Bildausschnitt, feste Abstaende */
function zeichneGehweg(kx){
  ctx.fillStyle='#2c2740';
  for(let x=Math.floor(kx/12)*12;x<kx+W+12;x+=12) ctx.fillRect(x,BODEN+1,1,4);
  ctx.fillStyle='#2a2540'; ctx.fillRect(Math.floor(kx/12)*12,BODEN+13,W+24,1);
  ctx.fillStyle='#3a3552';
  for(let x=Math.floor(kx/18)*18;x<kx+W+18;x+=18) ctx.fillRect(x+((x/18)%3)*5,BODEN+20+((x/18)%2)*6,5,1);
  for(let x=Math.ceil((kx-10)/170)*170+40;x<kx+W;x+=170){ ctx.fillStyle='#14111f'; ctx.fillRect(x,BODEN+26,10,3);
    ctx.fillStyle='#2a2540'; ctx.fillRect(x+1,BODEN+27,8,1); }
}

function zeichneSprint(){
  const kx=Math.round(S.kamX);

  /* Himmel, Mond, Sterne (ein vorgezeichnetes Bild), dann zwei Haeuserreihen */
  const K=TUNE.kulisse;
  ctx.drawImage(kulisseHimmel(),0,0);
  ctx.drawImage(kulisseFern(),-Math.round(kx*K.fernFaktor)%K.fernBreite,0);
  ctx.drawImage(kulisseFern(),K.fernBreite-Math.round(kx*K.fernFaktor)%K.fernBreite,0);
  ctx.drawImage(kulisseNah(),-Math.round(kx*K.nahFaktor),0);

  ctx.save(); ctx.translate(-kx,0);
  ctx.fillStyle='#1a1622'; ctx.fillRect(0,BODEN,SPRINT_B,H-BODEN);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,BODEN,SPRINT_B,1);
  ctx.fillStyle='#33304a';
  for(let x=0;x<SPRINT_B;x+=26) ctx.fillRect(x,BODEN+6,14,1);
  zeichneGehweg(kx);

  for(const h of S.hindernisse){
    const rows=SPR[h.art]; const y=BODEN-rows.length;
    outline(rows,h.x,y,1,.5); sprite(rows,h.x,y,1,null,h.getroffen?0.55:1);
  }

  zeichneLaternen(kx);
  zeichneHaltestelle();
  zeichneBusAussen(SPRINT_B-70);
  zeichneSpieler();

  ctx.restore();

  const p=S.pegel/100;
  ctx.globalAlpha=Math.min(1,.35+p*.35);
  ctx.drawImage(verlauf('vigSprint',W,H,g=>{
    const gr=g.createRadialGradient(W/2,H*.55,50,W/2,H*.55,W*.65);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.globalAlpha=1;
}

function zeichneBus(){
  const kx=Math.round(S.kamX);
  ctx.save(); ctx.translate(-kx,0);

  ctx.fillStyle=KEY.e; ctx.fillRect(0,14,BUS_B,BODEN-14);
  ctx.fillStyle='#0b1024'; ctx.fillRect(0,24,BUS_B,26);
  for(let i=0;i<70;i++){ const lx=((i*53)-Math.floor(S.t*50)%BUS_B+BUS_B*4)%BUS_B;
    ctx.fillStyle=i%5===0?'#ffe08a99':'#ffffff33'; ctx.fillRect(lx,30+((i*37)%14),2,1); }
  ctx.fillStyle=KEY.q; ctx.fillRect(0,BODEN,BUS_B,H-BODEN);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,BODEN,BUS_B,1);
  ctx.fillStyle='#00000033';
  for(let x=0;x<BUS_B;x+=14) ctx.fillRect(x,BODEN+5,7,1);

  for(let x=60;x<BUS_B-20;x+=90) sprite(SPR.stange,x,BODEN-30);

  /* Die Waggon-Uebergaenge. Sie sind nicht nur Deko: an ihnen sieht man,
     wo die Zone des naechsten Kontrolleurs anfaengt. */
  for(const gx of TUNE.waggonGrenzen){
    ctx.fillStyle='#0d0a18'; ctx.fillRect(gx-5,18,10,BODEN-18);
    ctx.fillStyle=KEY.u;     ctx.fillRect(gx-5,18,1,BODEN-18); ctx.fillRect(gx+4,18,1,BODEN-18);
    ctx.fillStyle='#161230'; ctx.fillRect(gx-3,26,6,BODEN-34);
  }

  /* Alles mit Tiefe kommt in eine Liste und wird von hinten nach vorn
     gemalt. Sonst steht der Kontrolleur vor dem Sitz, hinter dem man
     sich gerade versteckt. */
  const inTiefe=[];

  /* Die Sitzbloecke sichtbar machen. Eine unsichtbare Wand waere die
     unfairste Art, dem Spieler die Abkuerzung wegzunehmen. */
  for(const b of TUNE.sitzbloecke){
    inTiefe.push({ t:b.tiefe-0.16, mal:()=>{
      const fuss=bodenY(Math.max(0,b.tiefe-0.16)), rows=SPR.sitz;
      for(let x=b.von;x<b.bis-6;x+=10){
        outline(rows,x,fuss-rows.length,1,.5);
        sprite(rows,x,fuss-rows.length);
      }
    }});
  }

  for(const v of VERSTECKE){
    inTiefe.push({ t:v.t, mal:()=>{
      const rows=SPR[v.art], fuss=bodenY(v.t), y=fuss-rows.length;
      outline(rows,v.x,y,1,.6); sprite(rows,v.x,y);
      /* Dieselbe Tiefenpruefung wie naheVersteck() (tiefeNah statt eines
         hartkodierten 0.3) - sonst war S.tiefe hier fast immer gangTiefe
         (0.72, Tiefe ist ausserhalb der Kloppe aus) und jedes Versteck
         (t 0.10-0.20) lag "zu weit weg", das E blinkte nie. */
      const nah=Math.abs(v.x-S.x)<TUNE.versteckReichweite
               &&tiefeNah(v.t,S.tiefe)&&S.modus==='spiel'&&!S.versteckt;
      if(nah&&Math.floor(S.t*4)%2===0) text(aktionsMarke(),v.x+2,y-9,P.gold);
      if(S.versteckt===v.id) text('OK',v.x+2,y-9,P.gruen);
    }});
  }

  inTiefe.push({ t:FOTO3.t, mal:()=>{
    const rows=SPR.sitz, fuss=bodenY(FOTO3.t), y=fuss-rows.length;
    outline(rows,FOTO3.x-4,y,1,.5); sprite(rows,FOTO3.x-4,y);
    MOMENT.zeichneFund(FOTO3.x-4,y-10,3);
  }});

  for(const f of FAHRGAESTE){
    inTiefe.push({ t:f.t, mal:()=>{
      const rows=SPR[f.spr], fuss=bodenY(f.t), y=fuss-rows.length;
      ctx.globalAlpha=.22; ctx.fillStyle='#000';
      ctx.fillRect(Math.round(f.x-3),Math.round(fuss),7,1); ctx.globalAlpha=1;
      outline(rows,f.x-3,y,1,.55); sprite(rows,f.x-3,y);
      const nah=Math.abs(f.x-S.x)<TUNE.redeReichweite
               &&tiefeNah(f.t,S.tiefe)&&S.modus==='spiel'&&!S.versteckt;
      /* Namen nur in der Naehe - sonst stehen bei 320 Pixeln Breite fuenf
         Beschriftungen gleichzeitig im Bild und man sieht den Bus nicht. */
      if(Math.abs(f.x-S.x)<46){
        const farbe=S.geredet[f.id]?P.dim:P.gold;
        text(f.name,f.x+3-textW(f.name)/2,y-16,farbe);
      }
      if(nah&&Math.floor(S.t*4)%2===0) text(aktionsMarke(),f.x+2,y-9,P.gold);
    }});
  }

  { const rows=SPR.tuerBus, fuss=bodenY(TUNE.gangTiefe), y=fuss-rows.length;
    inTiefe.push({ t:TUNE.gangTiefe, mal:()=>{
      outline(rows,TUER_X,y,1,.6); sprite(rows,TUER_X,y);
      text('AUSSTIEG',TUER_X+4-textW('AUSSTIEG')/2,y-9,P.gold); }}); }

  for(const k of S.kontrolleure){
    inTiefe.push({ t:k.t, mal:()=>{
      const fuss=bodenY(k.t);
      /* Der Kegel wird als Flaeche gemalt, nicht als Balken - sonst sieht
         man nicht, dass er sich seitlich nicht beliebig oeffnet. */
      /* Der Kegel zeigt sich immer - der Fahrschein rettet nur noch EINE
         Kontrolle, kein Grund mehr, ihn fuer den Rest der Fahrt zu
         verstecken. */
      ctx.globalAlpha=S.ablenkT>0?.07:(k.alarm>0?.28:.15);
      ctx.fillStyle=k.alarm>0?P.gold:P.rot;
      const seit=Math.min(TIEFE.kegelMax,TUNE.kegelOeffnung)*(TIEFE.vorne-TIEFE.hinten);
      ctx.beginPath();
      ctx.moveTo(k.x+k.blick*4,fuss-6);
      ctx.lineTo(k.x+k.blick*(4+TUNE.sichtWeite),fuss-6-seit);
      ctx.lineTo(k.x+k.blick*(4+TUNE.sichtWeite),fuss-6+seit);
      ctx.closePath(); ctx.fill(); ctx.globalAlpha=1;
      const rows=SPR.kontrolleur, y=fuss-rows.length;
      ctx.globalAlpha=.22; ctx.fillStyle='#000';
      ctx.fillRect(Math.round(k.x-3),Math.round(fuss),7,1); ctx.globalAlpha=1;
      outline(rows,k.x-3,y,1,.55);
      if(k.blick<0) spriteFlip(rows,k.x-3,y); else sprite(rows,k.x-3,y);
      if(S.ablenkT>0) text('?',k.x+2,y-9,P.gold);
      else if(k.alarm>0&&Math.floor(S.t*6)%2===0) text('!',k.x+2,y-9,P.rot);
    }});
  }

  if(S.versteckt){
    const spot=VERSTECKE.find(v=>v.id===S.versteckt);
    if(spot) inTiefe.push({ t:spot.t+0.01, mal:()=>{
      const rows=SPR.versteckt, y=bodenY(spot.t)-rows.length;
      sprite(rows,spot.x,y,1,null,.85); }});
  } else if(S.modus!=='kloppe'){
    /* Im Kampf zeichnet zeichneKloppe() die Figur mit ihren Kampfzustaenden.
       Beides zusammen haette den Block- und Rollzustand ueberdeckt. */
    inTiefe.push({ t:S.tiefe, mal:()=>zeichneSpieler() });
  }

  zeichneNachTiefe(inTiefe);

  ctx.restore();

  const p=S.pegel/100;
  ctx.globalAlpha=Math.min(1,.4+p*.4);
  ctx.drawImage(verlauf('vigBus',W,H,g=>{
    const gr=g.createRadialGradient(W/2,H*.55,46,W/2,H*.55,W*.62);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.globalAlpha=1;
}

/* ---- HUD ---- */
function hud(){
  const szene=szeneFuerModus();

  /* Im Kampf gilt die Kampfanzeige. Vorher lagen Herzen und Verdachtsbalken
     genau unter Leben und Ausdauer - zwei Anzeigen an derselben Stelle. */
  if(S.modus==='kloppe'){ return; }

  if(szene==='bus'){
    for(let i=0;i<TUNE.leben+schwer().leben;i++){
      const x=6+i*7,y=6, voll=i<S.hp;
      if(!voll){ ctx.fillStyle='#2a2440'; ctx.fillRect(x,y,5,4); ctx.fillRect(x+1,y+4,3,1); continue; }
      ctx.fillStyle=(S.hp===1&&Math.floor(S.t*6)%2===0)?P.weiss:P.rot;
      ctx.fillRect(x,y,2,3); ctx.fillRect(x+3,y,2,3); ctx.fillRect(x+1,y+2,3,2); ctx.fillRect(x+2,y+4,1,1);
    }
    const bw=64,bx=(W-bw)/2,by=6,v=S.verdacht/100;
    ctx.fillStyle='#000a'; ctx.fillRect(bx-2,by-2,bw+4,8);
    ctx.fillStyle='#2a2440'; ctx.fillRect(bx,by,bw,4);
    ctx.fillStyle=v<.5?P.gold:P.rot; ctx.fillRect(bx,by,Math.round(bw*v),4);
    text('VERDACHT',bx+(bw-textW('VERDACHT'))/2,by+6,P.dunkel);
  } else if(szene==='sprint'){
    const rest=Math.max(0,TUNE.sprintSekunden-S.sprintZeit);
    const knapp=rest<10;
    textC('BUS IN '+Math.ceil(rest)+'S',6,knapp&&Math.floor(S.t*4)%2===0?P.rot:P.gold);
  }

  /* Kurve: Vorwarnung mit Pfeil (blinkt), beim Schub Pfeile ueber die Fahrbahn. */
  if(szene==='bus'&&S.kurve){
    const k=S.kurve, blinkt=Math.floor(S.t*8)%2===0;
    if(k.phase==='warn') textGlowC(k.dir<0?'<<< KURVE!':'KURVE! >>>',30,blinkt?P.gold:P.rot,1);
    else textGlowC(k.dir<0?'<<<<<<':'>>>>>>',30,P.gold,1);
  }

  { const bw=50,bx=W-bw-6,by=6,p=S.pegel/100;
    ctx.fillStyle='#000a'; ctx.fillRect(bx-2,by-2,bw+4,8);
    ctx.fillStyle='#2a2440'; ctx.fillRect(bx,by,bw,4);
    ctx.fillStyle=p<.35?P.neon2:p<.7?P.gold:P.rot; ctx.fillRect(bx,by,Math.round(bw*p),4);
  }

  if(S.meldungT>0){ ctx.globalAlpha=Math.min(1,S.meldungT*2); textGlowC(S.meldung,H-30,P.weiss,1); ctx.globalAlpha=1; }
  if(S.hinweisT>0){ ctx.globalAlpha=Math.min(1,S.hinweisT); textGlowC(S.hinweis,H-20,P.gold,1); ctx.globalAlpha=1; }
}

/* ---- Bildschirme ---- */
function titelbild(){
  ctx.fillStyle='#08060f'; ctx.fillRect(0,0,W,H);
  for(let i=0;i<44;i++){ ctx.fillStyle=i%6===0?'#2a2440':'#151020';
    ctx.fillRect((i*83)%W,(i*47)%H,1,1); }
  textGlowC('DER NACHTBUS',22,P.neon,2);
  textC('LEVEL 3',44,P.dim);
  const zeilen=['DER LETZTE BUS FAEHRT GLEICH','KEIN TICKET. KONTROLLEURE AN BORD.','NICHT ERWISCHEN LASSEN.'];
  zeilen.forEach((z,i)=>textC(z,64+i*10,i===2?P.gold:P.weiss));
  const st=IS_TOUCH?[['STICK','LAUFEN'],['SPRUNG','SPRINGEN'],['KNOPF','REDEN, VERSTECKEN']]
                   :[['A D','LAUFEN'],['LEER','SPRINGEN'],['E','REDEN, VERSTECKEN']];
  st.forEach((z,i)=>{ text(z[0],70,104+i*9,P.gold); text(z[1],104,104+i*9,P.dim); });
  const crew=ladeCrew();
  if(crew.length) textC('DABEI: '+crew.join(', '),136,P.neon2);
  if(Math.floor(S.t*1.6)%2===0) textGlowC(IS_TOUCH?'TIPPEN ZUM START':'LEERTASTE ODER E',161,P.weiss,1);
}
function zeichneIntro(){
  ctx.fillStyle='#0a0812'; ctx.fillRect(0,0,W,H);
  const m=Math.round(W/2);
  ctx.fillStyle='#171025'; ctx.fillRect(0,40,W,90);
  ctx.fillStyle='#1a1622'; ctx.fillRect(0,130,W,H-130);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,130,W,1);
  for(let i=0;i<8;i++){ ctx.fillStyle=(i%3===0)?'#ffd44755':'#2a2240'; ctx.fillRect(20+i*36,54+((i*17)%30),8,10); }
  sprite(SPR.steh,m-30,130-13);
  sprite(SPR.geh[1],m,130-13);
  ctx.drawImage(verlauf('introvig3',W,H,g=>{ const gr=g.createRadialGradient(m,80,40,m,80,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.82)'); g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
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
    if(s&&s.txt) textC(s.txt,H-26,P.weiss);
    if(Math.floor(S.t*2)%2===0) text(tasteText('E HALTEN ZUM UEBERSPRINGEN','HALTEN ZUM UEBERSPRINGEN'),W-textW(tasteText('E HALTEN ZUM UEBERSPRINGEN','HALTEN ZUM UEBERSPRINGEN'))-6,H-10,P.dunkel);
  }
  if(S.modus==='ende'){
    ctx.fillStyle='#000000dd'; ctx.fillRect(0,0,W,H);
    if(S.gewonnen){
      textGlowC('LEVEL 3 GESCHAFFT',34,P.gold,2);
      textC('DER LETZTE BUS. GERADE NOCH.',56,P.weiss);
      const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
      textC('ZEIT  '+min+':'+String(sek).padStart(2,'0'),74,S.neueBestzeit?P.gold:P.dim);
      if(S.neueBestzeit) textC('NEUE BESTZEIT',84,P.gold);
      textC('PEGEL  '+Math.round(S.pegel),96,P.dim);
      const crew=ladeCrew();
      if(crew.length) textC('DABEI: '+crew.join(', '),110,P.neon2);
      if(Math.floor(S.t*2)%2===0) textGlowC(IS_TOUCH?'TIPPEN  WEITER ZU LEVEL 4':'E  WEITER ZU LEVEL 4',134,P.gruen,1);
    } else {
      textGlowC(S.faenger==='DER BUS IST WEG'?'VERPASST':'ERWISCHT',48,P.rot,3);
      textC(S.faenger||'',74,P.weiss);
    }
    if(!S.gewonnen&&S.imBus){
      if(Math.floor(S.t*2)%2===0){
        textC(IS_TOUCH?'NOCHMAL AB BUS':'E: NOCHMAL AB BUS',H-30,P.gold);
        textC(IS_TOUCH?'GANZ VON VORN':'LEERTASTE: GANZ VON VORN',H-18,P.weiss);
      }
    } else if(Math.floor(S.t*2)%2===0) textC(IS_TOUCH?'TIPPEN FUER NEUSTART':'LEERTASTE FUER NEUSTART',H-18,P.gold);
  }
}

/* ==========================================================================
   SCHLEIFE
   ========================================================================== */


starteSchleife();
