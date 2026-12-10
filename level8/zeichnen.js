/* ============================================================================
   NACHTSCHICHT - LEVEL 8: HEIMWEG - level8/zeichnen.js
   Zeichnen: Himmel, Strasse, HUD, Intro, Finale, Abspann, Kampf-Kulisse und -HUD, Ansage - und am Ende starteSchleife().
   Teil von level8.html; klassische Skripte, feste Reihenfolge:
   tune.js -> daten.js -> logik.js -> zeichnen.js (kein Modul, kein Build).
   Muss als LETZTE Level-Datei geladen werden: starteSchleife() startet das Spiel, update/draw muessen dann alle da sein.
   ========================================================================== */

/* ==========================================================================
   ZEICHNEN
   ========================================================================== */
function lerp(a,b,f){ return a+(b-a)*f; }
function himmelFarbe(licht){
  const t=Math.max(0,Math.min(1,licht/100));
  let a=SONNENFARBEN[0], b=SONNENFARBEN[SONNENFARBEN.length-1];
  for(let i=0;i<SONNENFARBEN.length-1;i++){
    if(t>=SONNENFARBEN[i].t&&t<=SONNENFARBEN[i+1].t){ a=SONNENFARBEN[i]; b=SONNENFARBEN[i+1]; break; }
  }
  const span=(b.t-a.t)||1, f=(t-a.t)/span;
  const mix=(c1,c2)=>[Math.round(lerp(c1[0],c2[0],f)),Math.round(lerp(c1[1],c2[1],f)),Math.round(lerp(c1[2],c2[2],f))];
  const ob=mix(a.oben,b.oben), un=mix(a.unten,b.unten);
  return { oben:`rgb(${ob[0]},${ob[1]},${ob[2]})`, unten:`rgb(${un[0]},${un[1]},${un[2]})`, t };
}

function draw(dt){
  zeichneBild(dt);
  erzaehlZeichne();      // Kapitelkarte, Polaroid, Plausch: ganz oben ueber dem Bild
}
function zeichneBild(dt){
  ctx.fillStyle=P.ink; ctx.fillRect(0,0,W,H);
  if(S.modus==='titel'){ titelbild(); return; }
  if(S.modus==='intro'){ zeichneIntro(); return; }
  if(S.modus==='kampf'||(S.modus==='pause'&&S.vorPause==='kampf')){ zeichneKampf8(); hudKampf8(); bildschirme(); return; }
  if(S.modus==='finale'){ zeichneFinale(); zeichneGespraech(); return; }
  if(S.modus==='cutscene'){ zeichneAbspann(); return; }

  ctx.save();
  const p=S.pegel/100;
  /* Wackeln (Rest-Pegel, Treffer) laeuft ueber FX: aus bei "Wackeln aus", halb bei Flackerschutz. */
  const wack = FX.wackel(S.pegel>TUNE.wackelnAb ? (S.pegel-TUNE.wackelnAb)/45*3 : 0);
  /* Treffer-Wackeln kommt von SAFT (kern.js verschiebt das Bild); hier bleibt nur das Pegel-Schwanken. */
  const rx=Math.sin(S.t*7)*wack;
  const ry=Math.cos(S.t*5.2)*wack*.6;
  ctx.translate(Math.round(rx),Math.round(ry));
  zeichneStrasse();
  ctx.restore();

  hud();
  zeichneGespraech();
  /* Die Sonne holt dich ein - je hoeher das Licht, desto mehr wird das Bild
     ausgewaschen. Bewusst kein hartes Weiss, sonst ist der letzte Moment
     nicht mehr lesbar. */
  if(S.licht>55){
    const a=Math.min(.55,(S.licht-55)/45*.55);
    ctx.fillStyle=`rgba(255,250,230,${a.toFixed(3)})`; ctx.fillRect(0,0,W,H);
  }
  bildschirme();
}

function zeichneStrasse(){
  const kx=Math.round(S.kamX);
  const himmel=himmelFarbe(S.licht);

  /* Himmel */
  const grd=ctx.createLinearGradient(0,0,0,BODEN);
  grd.addColorStop(0,himmel.oben); grd.addColorStop(1,himmel.unten);
  ctx.fillStyle=grd; ctx.fillRect(0,0,W,BODEN);

  /* Sterne, verblassen mit steigendem Licht - dicht genug, dass auch
     ein einzelner Bildschirmausschnitt mehrere sieht (PLAYTEST.md: obere
     Bildhaelfte leer). An den Lichtfaktor gekoppelt, wie der Mond unten. */
  if(himmel.t<0.7){
    ctx.globalAlpha=Math.max(0,1-himmel.t/0.7);
    for(let i=0;i<320;i++){ ctx.fillStyle=i%5===0?'#ffffffaa':'#ffffff55';
      ctx.fillRect(((i*23-kx*0.05)%W+W)%W,(i*11)%70+4,1,1); }
    ctx.globalAlpha=1;
  }
  /* Der Mond - gegenueber der Sonne, verblasst mit ihr zusammen mit den
     Sternen beim Tagesanbruch. */
  if(himmel.t<0.7){
    ctx.globalAlpha=Math.max(0,1-himmel.t/0.7);
    ctx.fillStyle='#d8dcee';
    ctx.beginPath(); ctx.arc(W*0.18,28,9,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=himmel.oben;
    ctx.beginPath(); ctx.arc(W*0.18+4,25,8,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }

  ctx.save(); ctx.translate(-kx,0);

  /* Haeuser-Reihe im Hintergrund, langsamerer Parallax - durchgehend
     (vorher 50 px Luecke zwischen den Haeusern) und mit Fenstern, damit
     die obere Bildhaelfte nicht leer bleibt, auch wenn Sterne/Mond mit
     dem Tageslicht schon verblasst sind. */
  ctx.save(); ctx.translate(-kx*0.4,0);
  for(let i=0;i<62;i++){
    const bx=i*90, bh=30+((i*53)%40);
    ctx.fillStyle=himmel.t<0.5?'#141224':'#2a2338';
    ctx.fillRect(bx,BODEN-bh,90,bh);
    ctx.fillStyle=himmel.t<0.5?'#ffd44766':'#00000022';
    for(let wy=BODEN-bh+6;wy<BODEN-6;wy+=10)
      for(let wx=bx+6;wx<bx+84;wx+=14) ctx.fillRect(wx,wy,6,6);
  }
  ctx.restore();

  /* Zonen-Hintergrund + Strasse */
  for(const z of ZONEN){
    ctx.fillStyle=himmel.t<0.5?'#1c1826':'#2c2436';
    ctx.fillRect(z.von,BODEN-2,z.bis-z.von,2);
    text(z.name,z.von+6,BODEN-14,'#ffffff14');
  }
  ctx.fillStyle='#221c2c'; ctx.fillRect(0,BODEN,LEVEL_B,H-BODEN);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,BODEN,LEVEL_B,1);
  ctx.fillStyle='#00000033';
  for(let x=0;x<LEVEL_B;x+=16) ctx.fillRect(x,BODEN+6,8,1);

  /* Schatten-Zonen: Baumkronen/Haus-Kante oben, dunkler Ueberzug am Boden */
  for(const z of SCHATTEN){
    const dunkel=z.art==='tunnel'?0.5:0.28;
    ctx.fillStyle=`rgba(0,0,0,${dunkel})`;
    ctx.fillRect(z.von,20,z.bis-z.von,BODEN-20);
    if(z.art==='baum'){
      for(let x=z.von+10;x<z.bis;x+=40) sprite(SPR.baum,x,BODEN-24);
    } else if(z.art==='tunnel'){
      ctx.fillStyle='#0a0812'; ctx.fillRect(z.von,20,z.bis-z.von,18);
    } else {
      ctx.fillStyle='#000000aa'; ctx.fillRect(z.von,20,z.bis-z.von,10);
    }
    text(z.label,z.von+6,26,'#ffffff30');
  }

  /* Laternen - gehen aus, wenn es hell genug ist */
  for(const lx of LATERNEN){
    sprite(SPR.laterne,lx,BODEN-24);
    if(himmel.t<0.55){
      ctx.globalAlpha=.5+Math.sin(S.t*3+lx)*.15;
      ctx.fillStyle='#ffe08a'; ctx.fillRect(lx-1,BODEN-25,3,3);
      ctx.globalAlpha=1;
    }
  }

  /* Hindernisse */
  for(let i=0;i<HINDERNISSE.length;i++){
    const o=HINDERNISSE[i];
    const effX=o.art==='jogger'?o.x+Math.sin(S.t*TUNE.joggerTempo+i)*TUNE.joggerAmplitude:o.x;
    const rows=SPR[o.art];
    const y=BODEN-rows.length;
    outline(rows,effX-Math.round(rows[0].length/2),y,1,.5);
    if(o.art==='jogger'){
      const geht=Math.sin(S.t*TUNE.joggerTempo*3+i)>0;
      sprite(rows,effX-Math.round(rows[0].length/2),y);
    } else sprite(rows,effX-Math.round(rows[0].length/2),y);
    if(!S.hinTreffer[i]&&Math.abs(effX-S.x)<TUNE.warnAbstand&&Math.floor(S.t*5)%2===0){
      text('!',effX-1,y-9,P.rot);
    }
  }

  /* Ziel: die eigene Haustuer */
  {
    const rows=SPR.haustuer, y=BODEN-rows.length;
    outline(rows,ZIEL_X-4,y,1,.6); sprite(rows,ZIEL_X-4,y);
    const nah=Math.abs(S.x-ZIEL_X)<120;
    text('ZUHAUSE',ZIEL_X+4-textW('ZUHAUSE')/2,y-9,nah?P.gold:P.dunkel);
  }

  /* Spieler */
  let rows;
  if(!S.amBoden) rows=S.vy<0?SPR.sprung:SPR.fall;
  else if(Math.abs(S.vx)>12) rows=SPR.geh[Math.floor(S.gehPhase)%4];
  else rows=SPR.steh;
  outline(rows,S.x-3,S.y-rows.length,1,.6);
  if(S.blick<0) spriteFlip(rows,S.x-3,S.y-rows.length); else sprite(rows,S.x-3,S.y-rows.length);
  ctx.globalAlpha=.28; ctx.fillStyle='#000';
  ctx.fillRect(Math.round(S.x-3),BODEN,7,1); ctx.globalAlpha=1;

  /* Der Abbieger: eine Figur am Strassenrand, nur solange sein Fenster offen ist
     (und waehrend des Abschieds). Sonst gibt es im Wettlauf keine Crew-Sprites. */
  const fg=S.abb&&S.abb.figur;
  if(fg){
    const a=Math.min(1,fg.rest/.3), ax=Math.round(S.x-TUNE.abbiegeAbstand), ay=BODEN-3-SPR.steh.length;
    ctx.globalAlpha=Math.max(0,a)*.35; outline(SPR.steh,ax-3,ay,1,.6);
    ctx.globalAlpha=Math.max(0,a); sprite(SPR.steh,ax-3,ay,1,stimmeFarbe(fg.name));
    ctx.globalAlpha=1;
    if(S.abb.fenster){
      const f=S.abb.fenster, bw=20, bx=ax-bw/2+3, by=ay-6;
      ctx.fillStyle='#000a'; ctx.fillRect(bx-1,by-1,bw+2,4);
      ctx.fillStyle=stimmeFarbe(fg.name); ctx.fillRect(bx,by,Math.round(bw*Math.max(0,f.rest)/f.gesamt),2);
    }
  }

  ctx.restore();

  /* Die Sonne selbst - steigt langsam am Horizont hoch. Erst hier, nach
     der durchgehenden Haeuserreihe, gezeichnet: sonst wuerde sie von
     einem Haus verdeckt, solange sie noch tief steht. */
  const sonneX=W*0.74;
  const sonneY=Math.round(BODEN-6-(S.licht/100)*88);
  zeichneSonne(sonneX,sonneY,himmel.t);
}

/* Die Sonne wird pixelig aus Reihen gezeichnet statt aus einem Canvas-
   Gradient - passt besser zum Rest der Optik und muss nicht mit wechselnder
   Position/Farbe gecacht werden (waere sonst ein wachsender Cache pro Frame). */
function zeichneSonne(x,y,t){
  const farbe = t<0.35?'#fff4c2':t<0.65?'#ffd447':'#ff8a3d';
  ctx.globalAlpha=.18;
  ctx.fillStyle=farbe; ctx.beginPath(); ctx.arc(x,y,16,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  ctx.fillStyle=farbe; ctx.beginPath(); ctx.arc(x,y,6,0,Math.PI*2); ctx.fill();
}

/* ---- HUD ---- */
function hud(){
  /* Sonnenanzeige - der eigentliche Gegner dieses Levels */
  const bw=90,bx=(W-bw)/2,by=6, l=S.licht/100;
  ctx.fillStyle='#000a'; ctx.fillRect(bx-2,by-2,bw+4,8);
  ctx.fillStyle='#2a2440'; ctx.fillRect(bx,by,bw,4);
  ctx.fillStyle=l<.5?P.neon2:l<.8?P.gold:P.rot;
  ctx.fillRect(bx,by,Math.round(bw*l),4);
  text('SONNE',bx+(bw-textW('SONNE'))/2,by+6,l>0.8&&Math.floor(S.t*4)%2===0?P.rot:P.dunkel);

  /* Fortschritt zur Haustuer */
  const fbw=50, fbx=W-fbw-6, fby=6;
  const frac=Math.max(0,Math.min(1,S.x/ZIEL_X));
  ctx.fillStyle='#000a'; ctx.fillRect(fbx-2,fby-2,fbw+4,8);
  ctx.fillStyle='#2a2440'; ctx.fillRect(fbx,fby,fbw,4);
  ctx.fillStyle=P.gruen; ctx.fillRect(fbx,fby,Math.round(fbw*frac),4);
  text('HEIMWEG',fbx+(fbw-textW('HEIMWEG'))/2,fby+6,P.dunkel);

  /* Restpegel, falls noch da */
  if(S.pegel>2){
    const pbw=40,pbx=6,pby=6;
    ctx.fillStyle='#000a'; ctx.fillRect(pbx-2,pby-2,pbw+4,8);
    ctx.fillStyle='#2a2440'; ctx.fillRect(pbx,pby,pbw,4);
    ctx.fillStyle=P.neon2; ctx.fillRect(pbx,pby,Math.round(pbw*S.pegel/100),4);
    text('PEGEL',pbx+(pbw-textW('PEGEL'))/2,pby+6,P.dunkel);
  }

  if(S.licht>80&&Math.floor(S.t*3)%2===0) textC('DIE SONNE GEHT AUF',H-42,P.rot);

  if(S.meldungT>0){ ctx.globalAlpha=Math.min(1,S.meldungT*2);
    textGlowC(S.meldung,H-30,P.weiss,1); ctx.globalAlpha=1; }
  if(S.hinweisT>0){ ctx.globalAlpha=Math.min(1,S.hinweisT);
    textGlowC(S.hinweis,H-20,P.gold,1); ctx.globalAlpha=1; }
}

/* ---- Bildschirme ---- */
function titelbild(){
  ctx.fillStyle='#0a0716'; ctx.fillRect(0,0,W,H);
  const himmel=himmelFarbe(20);
  const grd=ctx.createLinearGradient(0,0,0,H);
  grd.addColorStop(0,himmel.oben); grd.addColorStop(1,himmel.unten);
  ctx.fillStyle=grd; ctx.globalAlpha=.5; ctx.fillRect(0,0,W,H); ctx.globalAlpha=1;
  for(let i=0;i<44;i++){ ctx.fillStyle=i%6===0?'#2a2440':'#151020';
    ctx.fillRect((i*83)%W,(i*47)%H,1,1); }
  textGlowC('HEIMWEG',22,P.neon,3);
  textC('LEVEL 8 - DER LETZTE WEG',44,P.dim);
  const zeilen=['DIE SONNE GEHT AUF.','KOMM NACH HAUSE, BEVOR ES HELL WIRD.','IM SCHATTEN STEIGT DIE SONNE LANGSAMER.'];
  zeilen.forEach((z,i)=>textC(z,64+i*10,i===1?P.gold:P.weiss));
  const st=IS_TOUCH?[['STICK','LAUFEN'],['SPRUNG','SPRINGEN']]
                   :[['WASD','LAUFEN'],['LEER','SPRINGEN']];
  st.forEach((z,i)=>{ text(z[0],92,106+i*9,P.gold); text(z[1],126,106+i*9,P.dim); });
  const crew=ladeCrew();
  if(crew.length) textC('DABEI WAR: '+crew.join(', '),128,P.neon2);
  const best=ladeBest();
  if(best!==null) textC('BESTZEIT '+Math.floor(best/60)+':'+String(Math.floor(best%60)).padStart(2,'0'),140,P.dim);
  if(Math.floor(S.t*1.6)%2===0) textGlowC(IS_TOUCH?'TIPPEN ZUM START':'LEERTASTE ODER E',H-14,P.weiss,1);
}
function zeichneIntro(){
  const himmel=himmelFarbe(10);
  const grd=ctx.createLinearGradient(0,0,0,H);
  grd.addColorStop(0,himmel.oben); grd.addColorStop(1,himmel.unten);
  ctx.fillStyle=grd; ctx.fillRect(0,0,W,H);
  const m=Math.round(W/2);
  ctx.fillStyle='#1c1826'; ctx.fillRect(0,130,W,H-130);
  ctx.fillStyle=P.bodenKante; ctx.fillRect(0,130,W,1);
  sprite(SPR.steh,m-4,130-13);
  ctx.drawImage(verlauf('introvig',W,H,g=>{
    const gr=g.createRadialGradient(m,90,40,m,90,W*.6);
    gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.82)');
    g.fillStyle=gr; g.fillRect(0,0,W,H); }),0,0);
  ctx.fillStyle='#000000cc'; ctx.fillRect(0,H-38,W,38);
  ctx.fillStyle=P.neon; ctx.fillRect(0,H-38,W,1);
  if(S.szene<INTRO.length) textC(INTRO[S.szene].txt,H-24,P.weiss);
  if(!IS_TOUCH&&Math.floor(S.t*2)%2===0) text('E  WEITER',W-textW('E  WEITER')-6,H-10,P.dunkel);
  zeichneUeberspringen(S.skipT,INTRO_SKIP);
}
/* ---- Finale: das Bild ---- */
const finMix=(a,b,f)=>'rgb('+[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*f)).join(',')+')';

function finFigur(x,basis,tint,o){
  o=o||{};
  const rows=SPR.steh, y=basis-rows.length+(o.tief||0);
  outline(rows,x-3,y,1,.6);
  if(o.flip) spriteFlip(rows,x-3,y,1,tint); else sprite(rows,x-3,y,1,tint);
  ctx.globalAlpha=.28; ctx.fillStyle='#000'; ctx.fillRect(x-3,basis,7,1); ctx.globalAlpha=1;
}

/* Ein Laden im Viertel: Rollladen oben, Schaufenster, Tuer. */
function finLaden(x,w,h,basis,wand,name,offen,rolladen){
  ctx.fillStyle=wand; ctx.fillRect(x,basis-h,w,h);
  ctx.fillStyle='#00000055'; ctx.fillRect(x,basis-h,w,3);
  text(name,x+Math.round((w-textW(name))/2),basis-h+5,P.gold);
  const fx=x+5, fw=Math.round(w*.45), fy=basis-h+13, fh=h-13-2;
  ctx.fillStyle=offen?'#ffd44777':'#0a0812'; ctx.fillRect(fx,fy,fw,fh);
  const rh=Math.round(fh*rolladen);
  if(rh>0){
    ctx.fillStyle='#5a5a66'; ctx.fillRect(fx,fy,fw,rh);
    ctx.fillStyle='#00000055'; for(let yy=fy+2;yy<fy+rh;yy+=3) ctx.fillRect(fx,yy,fw,1);
  }
  const dh=Math.min(14,h-6), dx=x+w-17;
  ctx.fillStyle=offen?'#150f1c':'#2a1c14'; ctx.fillRect(dx,basis-dh,10,dh);
  ctx.fillStyle=P.gold; if(!offen) ctx.fillRect(dx+7,basis-dh+Math.round(dh/2),1,1);
  return dx+5;      // x der Tuermitte
}

function zeichneFinale(){
  const F=S.fin; if(!F) return;
  const himmel=himmelFarbe(F.hell), t=himmel.t;
  const brueckeOrt=F.ort==='sonne';
  const grd=ctx.createLinearGradient(0,0,0,BODEN);
  grd.addColorStop(0,himmel.oben); grd.addColorStop(1,himmel.unten);
  ctx.fillStyle=grd; ctx.fillRect(0,0,W,BODEN);

  /* Die Sonne steigt, ruhig, hinter den Haeusern */
  zeichneSonne(Math.round(W*.52),Math.round(BODEN-4-Math.max(0,(F.hell-60))/40*34),t);

  /* Haeuserreihe */
  for(let i=0;i<7;i++){
    const bx=i*50, bh=34+((i*53)%30);
    ctx.fillStyle=finMix([20,18,36],[70,56,86],t); ctx.fillRect(bx,BODEN-bh,50,bh);
    ctx.fillStyle=t<.55?'#ffd44744':'#00000022';
    for(let wy=BODEN-bh+6;wy<BODEN-6;wy+=10) for(let wx=bx+6;wx<bx+44;wx+=14) ctx.fillRect(wx,wy,5,5);
  }

  /* Strasse oder Bruecke */
  const boden=finMix([34,28,44],[110,94,124],t);
  let basisLaden=BODEN, ladenH=44;
  if(brueckeOrt){
    ctx.fillStyle=finMix([20,36,66],[120,150,190],t); ctx.fillRect(0,BODEN+8,W,H-BODEN-8);
    ctx.fillStyle='#ffd44744';
    for(let i=0;i<9;i++) ctx.fillRect(110+((i*17)%60),BODEN+12+((i*7)%22),10+(i%3)*4,1);
    ctx.fillStyle=boden; ctx.fillRect(0,BODEN+8,84,H-BODEN-8); ctx.fillRect(W-84,BODEN+8,84,H-BODEN-8);
    ctx.fillStyle=finMix([44,36,60],[130,112,146],t); ctx.fillRect(0,BODEN,W,8);
    ctx.fillStyle=P.bodenKante; ctx.fillRect(0,BODEN,W,1);
    ctx.fillStyle=finMix([70,60,100],[170,150,190],t);
    ctx.fillRect(0,BODEN-9,W,2); for(let x=4;x<W;x+=22) ctx.fillRect(x,BODEN-9,2,9);
    basisLaden=H-2; ladenH=26;
  } else {
    ctx.fillStyle=boden; ctx.fillRect(0,BODEN,W,H-BODEN);
    ctx.fillStyle=P.bodenKante; ctx.fillRect(0,BODEN,W,1);
  }
  const fb=brueckeOrt?H-2:BODEN;     // Standlinie der Ladenfiguren

  /* Baeckerei links, Alis Laden rechts: bei allen drei Orten im Viertel */
  const bx=finLaden(8,64,ladenH,basisLaden,'#4a3446','BAECKEREI',F.baeckerin,F.baeckerin?0:1);
  const ax=finLaden(250,62,ladenH,basisLaden,'#2e3a4e','ALI',F.ali,F.ali?0:1);
  if(F.ort==='heim'){
    outline(SPR.haustuer,96,BODEN-20,2,.6); sprite(SPR.haustuer,96,BODEN-20,2);
    text('ZUHAUSE',100-Math.round(textW('ZUHAUSE')/2)+8,BODEN-28,P.gold);
  }
  if(F.baeckerin) finFigur(bx,fb,'#ffd6a0');
  if(F.ali)       finFigur(ax,fb,'#c8a070');

  /* Die Runde: du, Moritz, Max Ferdi (sitzt als erster), Marvin */
  const drehen=F.dreh;
  if(F.marvin) finFigur(118,BODEN,stimmeFarbe('MARVIN'),{flip:drehen});
  finFigur(142,BODEN,stimmeFarbe('MAX FERDI'),{tief:F.maxSitzt?4:0,flip:drehen});
  finFigur(166,BODEN,null);
  finFigur(190,BODEN,stimmeFarbe('MORITZ'),{flip:drehen});

  /* Ruhig mehr Licht: ein heller Schleier, der nur langsam waechst */
  const a=Math.max(0,(F.hell-80)/20)*.25;
  if(a>0){ ctx.fillStyle='rgba(255,246,220,'+a.toFixed(3)+')'; ctx.fillRect(0,0,W,H); }

  finBeschriftung(F);
  const h=IS_TOUCH?'':'E HALTEN: UEBERSPRINGEN';
  if(h) text(h,W-textW(h)-4,4,P.dunkel);
  zeichneUeberspringen(S.skipT,TUNE.ueberspringen);
}

/* Die Karte unten: Sprecher in seiner Farbe, '|' bricht um. */
function finBeschriftung(F){
  const st=F.st;
  if(!st||st.wahl||st.auto||!st.txt||gespraechAktiv()) return;
  const zl=String(st.txt).split('|'), hh=zl.length*8+8;
  const a=Math.max(0,Math.min(1,F.t/.25,(F.d-F.t)/.25));
  ctx.fillStyle='#000000cc'; ctx.fillRect(0,H-hh-4,W,hh+4);
  ctx.fillStyle=P.neon; ctx.fillRect(0,H-hh-4,W,1);
  ctx.globalAlpha=a;
  zl.forEach((l,i)=>{
    const y=H-hh+i*8, x=Math.round((W-textW(l))/2);
    const m=!st.col&&i===0?/^([A-Z][A-Z ]*?)( \(HANDY\))?: /.exec(l):null;
    if(m){ text(m[0],x,y,stimmeFarbe(m[1])); text(l.slice(m[0].length),x+m[0].length*4,y,P.weiss); }
    else text(l,x,y,st.col||P.weiss);
  });
  ctx.globalAlpha=1;
}

/* ---- Abspann: eine Karte nach der anderen auf dunklem Grund ---- */
function zeichneAbspann(){
  ctx.fillStyle='#08060f'; ctx.fillRect(0,0,W,H);
  /* ein ruhiger Streifen Morgenlicht unten, ohne Bewegung */
  const hm=himmelFarbe(100), g=ctx.createLinearGradient(0,H-46,0,H);
  g.addColorStop(0,'rgba(8,6,15,0)'); g.addColorStop(1,hm.unten);
  ctx.globalAlpha=.22; ctx.fillStyle=g; ctx.fillRect(0,H-46,W,46); ctx.globalAlpha=1;
  const s=S.szenen&&S.szenen[S.szene]; if(!s) return;
  const a=Math.max(0,Math.min(1,S.szeneT/.25,(s.d-S.szeneT)/.25));
  ctx.globalAlpha=a;
  if(s.art==='wolle'){
    zeichneWolle(s.knoten,H/2-8,S.szeneT);
    const st=s.stempel||'';
    textC(st,H/2+18,st==='SCHICHTWECHSEL'?P.gold:P.weiss,st==='SCHICHTWECHSEL'?2:1);
  } else if(s.txt){
    const zl=[]; for(const t of s.txt.split('|')) zl.push(...umbrich(t,W-24,1));
    const n=Math.max(1,zl.length), y0=Math.round(H/2-n*4-4);
    const ende=/^(ENDE:|ENDEN GESEHEN)/.test(s.txt), party=s.txt==='PARTY GAME DRUNK';
    zeichneKarte(s.txt,party?H/2-8:y0,ende?P.gold:party?P.neon:/^GRUPPE:/.test(s.txt)?P.neon2:P.weiss,party?2:1);
  }
  ctx.globalAlpha=1;
  const h=IS_TOUCH?'TIPPEN: WEITER':'E HALTEN: UEBERSPRINGEN';
  text(h,W-textW(h)-4,4,P.dunkel);
  zeichneUeberspringen(S.skipT,TUNE.ueberspringen);
}

function bildschirme(){
  if(S.modus==='pause'){
    ctx.fillStyle='#000000bb'; ctx.fillRect(0,0,W,H);
    textGlowC('PAUSE',76,P.weiss,3); textC(tasteText('P ZUM WEITERSPIELEN','MENUE ZU: WEITER'),100,P.dim);
  }
  if(S.modus==='ende'){
    ctx.fillStyle='#000000dd'; ctx.fillRect(0,0,W,H);
    if(S.gewonnen){
      textGlowC('DURCHGESPIELT',30,P.gold,2);
      textC('ENDE: '+endeTitel(),52,P.weiss);
      textC('ENDEN GESEHEN: '+NACHT.gesehen.length+' VON '+ENDEN_ALLE.length,62,P.gold);
      const min=Math.floor(S.zeit/60), sek=Math.floor(S.zeit%60);
      textC('ZEIT  '+min+':'+String(sek).padStart(2,'0'),70,S.neueBestzeit?P.gold:P.dim);
      if(S.neueBestzeit) textC('NEUE BESTZEIT',80,P.gold);
      const crew=ladeCrew();
      textC(crew.length?'MIT DABEI: '+crew.join(', '):'GANZ ALLEIN DURCH DIE NACHT',94,P.neon2);
      textC('SPIEL NOCHMAL - ANDERE ENTSCHEIDUNGEN, ANDERE NACHT.',108,P.dim);
      if(Math.floor(S.t*2)%2===0)
        textGlowC(IS_TOUCH?'GANZ NEU: GANZES SPIEL NEU STARTEN':'E: GANZES SPIEL NEU STARTEN',132,P.gruen,1);
      const nur=IS_TOUCH?'ODER LEVEL 8: NUR DIESES LEVEL':'ODER LEERTASTE: NUR DIESES LEVEL';
      text(nur,(W-textW(nur))/2,144,P.dunkel);
    } else {
      textGlowC('ERWISCHT',48,P.rot,3);
      textC(S.faenger||'',74,P.weiss);
      /* Kein Ende, nur ein Satz: man startet an diesem Abschnitt neu. */
      zeichneKarte(S.retry==='kampf'?'DIE GRUPPE WAR ZU STARK.|DU STARTEST HIER NEU.'
        :'DIE SONNE WAR SCHNELLER.|DU STARTEST HIER NEU.',98,P.dim);
      if(S.retry!=='kampf'&&Object.keys(S.hinTreffer||{}).length>=3) textC('TIPP: SPRUNG LAENGER HALTEN',122,P.gold);
    }
    /* Nach dem Sieg stehen E und Leertaste schon oben - eine dritte Aufforderung widerspricht ihnen. */
    if(!S.gewonnen&&Math.floor(S.t*2)%2===0) textC(IS_TOUCH?'NOCHMAL HIER - ODER GANZ VON VORN':'E: NOCHMAL HIER - LEERTASTE: GANZ VON VORN',H-18,P.gold);
  }
}





function rechteck8(x,c,a,b,w,h){ x.fillStyle=c; x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h)); }
function himmelVerlauf8(x,w,oben,unten,bis){
  const g=x.createLinearGradient(0,0,0,bis); g.addColorStop(0,oben); g.addColorStop(1,unten);
  x.fillStyle=g; x.fillRect(0,0,w,bis);
}
function sterne8(x,w,n,bisY){
  for(let i=0;i<n;i++){ x.fillStyle=i%5===0?P.sternHell:P.sternDunkel;
    x.fillRect((i*47+13)%w,(i*29)%bisY+3,1,1); }
}
/* Lichtkegel: Dreieck von (lx,ly) nach unten, nach unten hin durchsichtig. */
function kegel8(x,lx,ly,breite,tief,farbe,alpha){
  const g=x.createLinearGradient(0,ly,0,ly+tief);
  g.addColorStop(0,'rgba('+farbe+','+alpha+')'); g.addColorStop(1,'rgba('+farbe+',0)');
  x.fillStyle=g; x.beginPath(); x.moveTo(lx-1,ly); x.lineTo(lx+1,ly);
  x.lineTo(lx+breite,ly+tief); x.lineTo(lx-breite,ly+tief); x.closePath(); x.fill();
}
function glut8(x,cx,cy,r,farbe,alpha){
  const g=x.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,'rgba('+farbe+','+alpha+')'); g.addColorStop(1,'rgba('+farbe+',0)');
  x.fillStyle=g; x.fillRect(cx-r,cy-r,r*2,r*2);
}
/* Fensterraster eines Hauses: einige hell, einige dunkel (aus Index berechnet). */
function fenster8(x,bx,by,bw,bh,seed,hell){
  for(let wy=by+6,j=0;wy<by+bh-6;wy+=10,j++)
    for(let wx=bx+5,i=0;wx<bx+bw-8;wx+=12,i++){
      const an=((seed*7+i*5+j*3)%5)<2;
      rechteck8(x,an?'rgba('+P.fensterRGB+','+hell+')':P.fensterAus,wx,wy,5,6);
      if(an) rechteck8(x,P.kanteHell10,wx,wy,5,1);
    }
}
function haeuserReihe8(x,w,yh,farbe,hmin,hspan,breite,seed,hell){
  for(let i=0,bx=-8;bx<w;i++){
    const bw=breite+((i*13+seed)%3)*8, bh=hmin+((i*53+seed*17)%hspan);
    rechteck8(x,farbe,bx,yh-bh,bw,bh);
    rechteck8(x,P.kanteHell05,bx,yh-bh,bw,1);
    if(hell>0) fenster8(x,bx,yh-bh,bw,bh,i+seed,hell);
    bx+=bw;
  }
}
function laterne8(x,lx,yh,hoehe){
  rechteck8(x,P.stahl,lx,yh-hoehe,1,hoehe);
  rechteck8(x,P.stahl,lx-2,yh-hoehe,6,1);
  kegel8(x,lx+1,yh-hoehe+1,26,hoehe+8,P.lichtLaterneRGB,KULISSE8.kegelAlpha);
  glut8(x,lx+1,yh-hoehe+1,9,P.lichtLaterneRGB,.28);
  rechteck8(x,P.lampe,lx-1,yh-hoehe,4,2);
  glut8(x,lx+1,yh+9,26,P.lichtLaterneRGB,.08);          // Lichtfleck auf dem Boden
}
function tonne8(x,tx,yh,farbe){
  rechteck8(x,farbe,tx,yh-12,9,12); rechteck8(x,P.kanteHell12,tx,yh-12,9,1);
  rechteck8(x,P.tonneRille,tx+1,yh-8,7,1); rechteck8(x,P.tonneRille,tx+1,yh-4,7,1);
  rechteck8(x,P.tonneDeckel,tx-1,yh-14,11,2);
}
function auto8(x,ax,yh){
  rechteck8(x,P.autoKarosserie,ax,yh-11,44,8);                // Karosserie
  rechteck8(x,P.autoKarosserie,ax+9,yh-17,26,7);              // Dach
  rechteck8(x,P.autoScheibe,ax+11,yh-16,10,5); rechteck8(x,P.autoScheibe,ax+23,yh-16,10,5);   // Scheiben
  rechteck8(x,P.kanteHell10,ax,yh-11,44,1);
  rechteck8(x,P.scheinwerfer,ax+42,yh-9,2,2);             // Scheinwerfer
  glut8(x,ax+44,yh-8,9,P.fensterRGB,.14);
  rechteck8(x,P.reifen,ax+6,yh-4,8,5); rechteck8(x,P.reifen,ax+30,yh-4,8,5);        // Raeder
  rechteck8(x,P.felge,ax+9,yh-2,2,2); rechteck8(x,P.felge,ax+33,yh-2,2,2);
}

/* RUNDE 1 - DIE STRASSE: Nacht, Mond, beleuchtete Haeuser, Laternen */
function malStrasse8(x,w,h){
  const yh=KULISSE8.horizont;
  himmelVerlauf8(x,w,P.himmelNachtOben,P.himmelNachtUnten,yh);
  sterne8(x,w,70,60);
  x.fillStyle=P.mond; x.beginPath(); x.arc(Math.round(w*0.76),34,8,0,Math.PI*2); x.fill();
  x.fillStyle=P.mondSchatten; x.beginPath(); x.arc(Math.round(w*0.76)+4,31,7,0,Math.PI*2); x.fill();
  glut8(x,Math.round(w*0.76),34,26,P.mondRGB,.1);
  haeuserReihe8(x,w,yh-12,P.hausDunkel,38,32,34,1,KULISSE8.fensterAlpha*0.6);
  haeuserReihe8(x,w,yh,P.hausMittel,24,26,46,5,KULISSE8.fensterAlpha);
  for(const f of [0.2,0.55,0.88]) laterne8(x,Math.round(w*f),yh,44);
  tonne8(x,Math.round(w*0.06),yh,P.tonneGruen); tonne8(x,Math.round(w*0.06)+12,yh,P.tonneViolett);
  auto8(x,Math.round(w*0.66),yh);
  rechteck8(x,P.bordstein,0,yh-2,w,2);                   // Bordstein
  const gb=x.createLinearGradient(0,yh,0,h); gb.addColorStop(0,P.strasseOben); gb.addColorStop(1,P.strasseUnten);
  x.fillStyle=gb; x.fillRect(0,yh,w,h-yh);
  for(let px=4;px<w;px+=28) rechteck8(x,P.kanteHell07,px,yh+26,12,1);   // Fahrbahnmarkierung
  const gx=Math.round(w*0.42);                          // Gullydeckel
  rechteck8(x,P.schachtDunkel,gx,yh+7,14,4);
  for(let i=1;i<14;i+=3) rechteck8(x,P.gullyRippe,gx+i,yh+7,1,4);
}
/* RUNDE 2 - DER HINTERHOF: Backsteinwand, Feuertreppe, Container, Lampe ueber der Tuer */
function malHinterhof8(x,w,h){
  const yh=KULISSE8.horizont;
  himmelVerlauf8(x,w,P.himmelHofOben,P.himmelHofUnten,16);           // schmaler Himmelsstreifen
  rechteck8(x,P.stein,0,14,w,yh-14);
  for(let by=14,j=0;by<yh;by+=4,j++){                   // Fugen
    rechteck8(x,P.steinFuge,0,by,w,1);
    for(let bx=(j%2)*6;bx<w;bx+=12) rechteck8(x,P.steinFuge,bx,by,1,4);
  }
  for(let i=0;i<46;i++){ const bx=(i*37)%w, by=14+(i*23)%(yh-20);   // einzelne hellere Steine
    rechteck8(x,P.kanteHell05,bx,by,10,3); }
  const dunkel=x.createLinearGradient(0,14,0,yh);       // nach oben dunkler: ruhig hinter HUD
  dunkel.addColorStop(0,P.hofDunkelOben); dunkel.addColorStop(1,P.hofDunkelUnten);
  x.fillStyle=dunkel; x.fillRect(0,14,w,yh-14);
  rechteck8(x,P.zaunSaum,0,12,w,3); rechteck8(x,P.dachKanteHell,0,12,w,1);   // Dachkante
  rechteck8(x,P.fallrohr,Math.round(w*0.46),14,3,yh-14);               // Fallrohr
  // Fenster mit Licht
  for(const [f,y,an] of [[0.12,36,true],[0.12,64,false],[0.84,40,true]]){
    const fx=Math.round(w*f);
    rechteck8(x,P.schachtDunkel,fx-1,y-1,12,16);
    rechteck8(x,an?P.fensterAn:P.fensterAusHof,fx,y,10,14);
    rechteck8(x,P.fensterKreuz,fx+4,y,1,14); rechteck8(x,P.fensterKreuz,fx,y+6,10,1);
  }
  // Feuertreppe
  const fx0=Math.round(w*0.56);
  for(const [py,off] of [[48,0],[74,18],[100,0]]){
    rechteck8(x,P.stahl,fx0+off-4,py,44,2); rechteck8(x,P.stahlHell,fx0+off-4,py,44,1);
    for(let r=0;r<=44;r+=6) rechteck8(x,P.stahl,fx0+off-4+r,py-8,1,8);
    rechteck8(x,P.stahl,fx0+off-4,py-8,44,1);
  }
  for(const [ya,xa,rev] of [[48,fx0+34,false],[74,fx0+14,true]]){   // Treppen
    for(let k=0;k<26;k++){ const sx=rev?xa+k*1:xa-k*1; rechteck8(x,P.stahl,sx,ya+k,3,1); }
  }
  rechteck8(x,P.stahl,fx0+38,100,1,18);                              // Leiter bis zum Boden
  // Tuer mit Lampe darueber
  const tx=Math.round(w*0.27);
  rechteck8(x,P.tuerRahmen,tx-1,yh-34,18,35); rechteck8(x,P.zaun,tx,yh-33,16,33);
  rechteck8(x,P.tuerKlinke,tx+11,yh-17,2,2);
  kegel8(x,tx+8,yh-44,30,50,P.lichtTuerRGB,KULISSE8.kegelAlpha+0.04);
  glut8(x,tx+8,yh-43,22,P.lichtTuerRGB,.22);
  rechteck8(x,P.stahl,tx+4,yh-46,8,3); rechteck8(x,P.lampe,tx+5,yh-44,6,2);
  // Container
  const cx=Math.round(w*0.8);
  rechteck8(x,P.containerRand,cx-1,yh-27,47,28); rechteck8(x,P.container,cx,yh-26,45,26);
  for(let r=3;r<45;r+=5) rechteck8(x,P.schattenMittel,cx+r,yh-24,1,22);
  rechteck8(x,P.containerDeckel,cx-2,yh-29,49,4); rechteck8(x,P.kanteHell12,cx-2,yh-29,49,1);
  // Graffiti (neon, halb durchsichtig): Krone und Schlangenlinie
  x.globalAlpha=.55; x.fillStyle=P.neon;
  const kr=['..N...N...N..','..NN.NNN.NN..','..NNNNNNNNN..','..NNNNNNNNN..','..NNNNNNNNN..'];
  const gxk=Math.round(w*0.36), gyk=yh-40;
  kr.forEach((r,j)=>{ for(let i=0;i<r.length;i++) if(r[i]==='N') x.fillRect(gxk+i*2,gyk+j*2,2,2); });
  x.globalAlpha=.5; x.fillStyle=P.neon2;
  for(let i=0;i<24;i++) x.fillRect(gxk-2+i*1.4,gyk+14+Math.round(Math.sin(i*.8)*2),2,2);
  x.globalAlpha=1;
  // Boden
  const gb=x.createLinearGradient(0,yh,0,h); gb.addColorStop(0,P.hofBodenOben); gb.addColorStop(1,P.hofBodenUnten);
  x.fillStyle=gb; x.fillRect(0,yh-2,w,h-yh+2);
  rechteck8(x,P.hofBodenKante,0,yh-2,w,1);
  for(let px=0;px<w;px+=20) rechteck8(x,P.plattenFuge,px,yh+10+((px/20)%3)*14,20,1);   // Plattenfugen
  glut8(x,tx+8,yh+10,26,P.lichtTuerRGB,.1);
  rechteck8(x,P.pfuetze,Math.round(w*0.62),yh+30,26,3);                         // Pfuetze
}
/* RUNDE 3 - DIE BAUSTELLE: Sonnenaufgang, Kran, Rohbau, Bauzaun */
function malBaustelle8(x,w,h){
  const yh=KULISSE8.horizont;
  const g=x.createLinearGradient(0,0,0,yh);
  g.addColorStop(0,P.himmelMorgenOben); g.addColorStop(.55,P.himmelMorgenMitte); g.addColorStop(1,P.himmelMorgenUnten);
  x.fillStyle=g; x.fillRect(0,0,w,yh);
  sterne8(x,w,24,30);
  const sx=Math.round(w*0.3);
  glut8(x,sx,yh-14,60,P.lichtMorgenRGB,.3);
  x.fillStyle=P.sonne; x.beginPath(); x.arc(sx,yh-12,14,Math.PI,0); x.fill();   // halbe Sonne
  haeuserReihe8(x,w,yh-3,P.ferneStadt,5,9,40,9,0);                                  // ferne Stadt, niedrige Silhouette
  rechteck8(x,P.morgenDunst,0,yh-30,w,30);
  // Kran
  const kx=Math.round(w*0.74);
  rechteck8(x,P.kran,kx,22,4,yh-22);
  for(let y=26;y<yh-4;y+=8){ rechteck8(x,P.kran,kx-1,y,6,1); }
  rechteck8(x,P.kran,kx-52,22,96,3);                                          // Ausleger
  rechteck8(x,P.kran,kx+32,18,12,8);                                          // Gegengewicht
  rechteck8(x,P.kran,kx-52,25,1,26); rechteck8(x,P.kranHaken,kx-53,50,3,5);     // Seil + Haken
  rechteck8(x,P.baustelle,kx+1,14,2,2); glut8(x,kx+2,15,8,P.warnlichtRGB,.3);       // Warnlicht, stetig
  // Rohbau mit Stuetzen und Decken
  const rx=Math.round(w*0.46), rw=Math.round(w*0.2);
  for(let k=0;k<3;k++){ const fy=yh-12-k*22;
    rechteck8(x,P.beton,rx,fy,rw,3); rechteck8(x,P.kanteHell07,rx,fy,rw,1);
    for(let sxp=rx;sxp<=rx+rw-2;sxp+=Math.round(rw/3)) rechteck8(x,P.rohbauStuetze,sxp,fy-19,3,19);
  }
  rechteck8(x,P.schattenMittel,rx,yh-70,rw,58);
  // Geruest links
  const gx0=Math.round(w*0.04);
  for(let k=0;k<4;k++){ rechteck8(x,P.stahl,gx0+k*14,yh-58,2,58); }
  for(let y=yh-58;y<yh;y+=14){ rechteck8(x,P.stahlHell,gx0,y,44,1); rechteck8(x,P.geruestBrett,gx0,y+1,44,2); }
  // Betonmischer und Sandhaufen
  const mx=Math.round(w*0.24);
  rechteck8(x,P.mischerTrommel,mx,yh-12,12,9); rechteck8(x,P.mischerRand,mx+2,yh-14,8,3);
  rechteck8(x,P.reifen,mx+1,yh-3,3,3); rechteck8(x,P.reifen,mx+9,yh-3,3,3);
  x.fillStyle=P.sandhaufen; x.beginPath(); x.moveTo(Math.round(w*0.9),yh); x.lineTo(Math.round(w*0.9)+14,yh-11);
  x.lineTo(Math.round(w*0.9)+34,yh); x.closePath(); x.fill();
  // Bauzaun mit Warnstreifen
  for(let fxp=0;fxp<w;fxp+=12){ rechteck8(x,P.zaun,fxp,yh-9,11,8);
    rechteck8(x,((fxp/12)%2)?P.warnstreifenDunkel:P.warnstreifenHell,fxp,yh-8,11,2); rechteck8(x,P.tonneRille,fxp,yh-5,11,1); }
  rechteck8(x,P.zaunSaum,0,yh-10,w,1);
  const gb=x.createLinearGradient(0,yh,0,h); gb.addColorStop(0,P.baustellenBodenOben); gb.addColorStop(1,P.baustellenBodenUnten);
  x.fillStyle=gb; x.fillRect(0,yh-2,w,h-yh+2);
  rechteck8(x,P.baustellenKante,0,yh-2,w,1);
  glut8(x,sx,yh+8,70,P.lichtMorgenRGB,.07);
  for(let px=8;px<w;px+=37) rechteck8(x,P.reifenSpur,px,yh+14+((px/37)%3)*16,10,2);       // Reifenspuren, Schotter
}
const KULISSEN8=[malStrasse8,malHinterhof8,malBaustelle8];
function kulisseBild8(i){ return verlauf('kampf8-'+i+'-'+W+'-'+H,W,H,x=>KULISSEN8[i](x,W,H)); }

/* Gullydampf: ein ruhiger Puff pro Zyklus, steigt langsam und verblasst. Nur in Runde 1. */
function zeichneDampf8(){
  const yh=KULISSE8.horizont, gx=Math.round(W*0.42)+7;
  for(let k=0;k<2;k++){
    const f=((S.t/KULISSE8.dampfSek)+k*.5)%1;
    ctx.globalAlpha=KULISSE8.dampfAlpha*Math.sin(f*Math.PI);
    ctx.fillStyle=P.dampf;
    const px=Math.round(gx+Math.sin(f*5+k)*3), py=Math.round(yh+8-f*26);
    ctx.fillRect(px-2,py,5,3); ctx.fillRect(px-4,py+3,9,3);
  }
  ctx.globalAlpha=1;
}

function zeichneKampf8(){
  const s=S.spielerK, g=S.gegner;
  ctx.drawImage(kulisseBild8(S.arena),0,0);
  if(S.arena===0) zeichneDampf8();
  ctx.fillStyle='#00000044'; ctx.fillRect(0,bodenY(1)+3,W,H-bodenY(1));

  /* Erst nach dem Boden, sonst uebermalt ihn die Arena wieder. */
  zeichneTiefenlinien(0,W);
  zeichneTiefenMarke(g,s);
  for(const h of S.handlanger) zeichneTiefenMarke(h,s);

  const liste=[];
  const malKaempfer=(k,steh,tintBlock,grundTint)=>({t:k.t, mal:()=>{
    /* Wer sich bewegt, geht - vorher glitten alle drei Rollen mit dem
       Stehbild ueber den Boden. */
    const lauf=laufBild(k);
    const spr=(lauf>=0&&(k.zustand==='frei'||k.zustand==='block'))?SPR.geh[lauf]:steh;
    const y=bodenY(k.t)-spr.length+(k.zustand==='rolle'?3:0);
    bodenSchatten(k,7,.3);
    const blinkt=k.unverwundbar>0&&(FX.ruhig()?Math.floor(S.t*4)%2===0:Math.floor(S.t*18)%2===0);
    const tint=k.zustand==='block'?tintBlock:(blinkt?'#ffffff':
               (k.zustand==='getroffen'?'#ff8080':grundTint));
    outline(spr,k.x-3,y,1,.6);
    if(k.blick<0) spriteFlip(spr,k.x-3,y,1,tint); else sprite(spr,k.x-3,y,1,tint);
    if(k.zustand==='ausholen'&&(FX.ruhig()||Math.floor(S.t*10)%2===0))
      text('!',k.x,y-9,k.unblockbarJetzt?P.gold:P.rot);
  }});
  /* Ohne eigene Faerbung sehen Anfuehrer, Handlanger und du identisch aus -
     im Gewuehl von Phase 2 war nicht mehr erkennbar, wen man schlaegt. */
  liste.push(malKaempfer(s,SPR.steh,'#42d9ff',null));
  liste.push(malKaempfer(g,SPR.steh,'#42d9ff','#c8324a'));
  for(const h of S.handlanger) if(h.hp>0) liste.push(malKaempfer(h,SPR.steh,'#42d9ff','#7a5a86'));
  for(const f of S.flaschen) liste.push({t:f.t, mal:()=>{
    ctx.fillStyle=P.gruen; ctx.fillRect(Math.round(f.x),Math.round(bodenY(f.t)-9),2,3); }});
  zeichneNachTiefe(liste);

  /* Anfuehrer heben wir farblich ab, damit man ihn im Gewuehl findet */
  ctx.fillStyle=P.rot; ctx.fillRect(Math.round(g.x-2),Math.round(bodenY(g.t)-20),5,1);
}

function hudKampf8(){
  const s=S.spielerK, g=S.gegner;
  for(let i=0;i<s.maxHp;i++){
    const x=6+i*7,y=6, voll=i<Math.ceil(s.hp);
    ctx.fillStyle=voll?P.rot:'#2a2440';
    ctx.fillRect(x,y,2,3); ctx.fillRect(x+3,y,2,3); ctx.fillRect(x+1,y+2,3,2); ctx.fillRect(x+2,y+4,1,1);
  }
  const bw=46,bx=6,by=14;
  ctx.fillStyle='#000a'; ctx.fillRect(bx-1,by-1,bw+2,5);
  ctx.fillStyle='#2a2440'; ctx.fillRect(bx,by,bw,3);
  ctx.fillStyle=s.ausdauer<KAMPF.ausdauerSchlag?P.rot:P.gruen;
  ctx.fillRect(bx,by,Math.round(bw*s.ausdauer/KAMPF.ausdauerMax),3);

  const gw=70,gx=Math.round(W/2-gw/2);
  ctx.fillStyle='#000a'; ctx.fillRect(gx-1,5,gw+2,6);
  ctx.fillStyle=P.rot; ctx.fillRect(gx,6,Math.round(gw*Math.max(0,g.hp)/g.maxHp),4);
  textC(anfuehrerName(),14,P.dim);
  const ph='PHASE '+phase8()+'  '+ARENEN[S.arena].name;
  text(ph,W-textW(ph)-6,6,phase8()>1?P.gold:P.dim);

  /* Derselbe Balken wie beim Tuersteher. Dort lernt man das Konterfenster -
     hier muss man es anwenden koennen, und hier ist es am engsten. */
  zeichneAusholbalken(g, g.art==='schwung'?'SCHWUNG':g.art==='jab'?'JAB'
                       :g.art==='ramme'?'RAMME - AUSWEICHEN':'WURF', 30);
  /* Steht gerade kein Angriff des Anfuehrers an, zeigt der Balken den Handlanger, der ausholt. */
  if(g.zustand!=='ausholen'){ const h=naechsterAngreifer(S.handlanger,S.spielerK); if(h) zeichneAusholbalken(h,'VON DER SEITE',30); }

  zeichneAnsage8();
  if(S.arenaWechselT>0&&!(S.ansageT>0)) textGlowC(ARENEN[S.arena].name,TUNE.arenaNameY,P.gold,2);
  if(S.meldungT>0){ ctx.globalAlpha=Math.min(1,S.meldungT*2);
    textGlowC(S.meldung,H-30,P.weiss,1); ctx.globalAlpha=1; }
  if(S.hinweisT>0){ ctx.globalAlpha=Math.min(1,S.hinweisT);
    textGlowC(S.hinweis,H-20,P.gold,1); ctx.globalAlpha=1; }
}


/* Phasen-Ansage: grosse Schrift mittig, mit dem Satz darunter (wie Level 4). */
function zeichneAnsage8(){
  if(!(S.ansageT>0)) return;
  ctx.globalAlpha=Math.min(1,S.ansageT/0.3);
  textGlowC(S.ansage,H/2-26,P.gold,3);
  textC(S.ansageSatz,H/2+6,P.weiss);
  ctx.globalAlpha=1;
}

/* Rang-Rechnung (nacht/wertung.js): vier Kriterien, Summe 100. */

/* ==========================================================================
   SCHLEIFE
   ========================================================================== */


starteSchleife();
