/* Prueft nacht/welt.js (Tiefe als dritte Achse): welche Seite Tiefe hat (TIEFE_PRO_SEITE),
   setzeTiefe, Bodenlinie, Bewegung in die Tiefe, Abstaende, Sichtkegel mit Obergrenze,
   Zeichenreihenfolge, Laufanimation - und ob die Seiten zur Tabelle passen.
   Ohne Browser. Aus dem Projektordner starten:  node test/welt.test.js */
const fs=require('fs'), vm=require('vm');
const quelle=fs.readFileSync('nacht/welt.js','utf8');

/* Frische Umgebung; pfad = location.pathname (undefined: kein location wie in node). */
function welt(pfad){
  const rechtecke=[];
  const kx={Math,console,Object,JSON,bildDt:1/60,
    ctx:{fillRect:(x,y,w,h)=>rechtecke.push([x,y,w,h]),fillStyle:'',globalAlpha:1}};
  if(pfad!==undefined) kx.location={pathname:pfad};
  vm.createContext(kx);
  vm.runInContext(quelle,kx);
  const E=c=>vm.runInContext(c,kx);
  E.rechtecke=rechtecke;
  return E;
}

let ok=0, fail=0;
const pruefe=(n,b,i)=>{ if(b){ ok++; console.log('  OK   '+n); } else { fail++; console.log('  FEHL '+n+(i?'   -> '+i:'')); } };
const nahe=(a,b,e)=>Math.abs(a-b)<=(e||1e-9);

console.log('\n--- WELCHE SEITE HAT TIEFE ---');
const fall=[['/index.html',false,false],['/',false,false],['/spiel/',false,false],['/LEVEL4.HTML',true,true],
  ['/nachtschicht/level3.html','kampf',false],['/level5.html','kampf',false],['/level8.html',true,true],
  ['/level2.html',false,false],['/karte.html',false,false],['/runner.html',false,false]];
for(const [p,modus,an] of fall){
  const E=welt(p);
  pruefe(p+' -> Modus '+JSON.stringify(modus)+', an '+an, E('TIEFE.modus')===modus&&E('tiefeAn()')===an, E('JSON.stringify([TIEFE.seite,TIEFE.modus,TIEFE.an])'));
}
pruefe('ohne location (node, Kampftests): Tiefe an', welt()('tiefeAn()')===true);

console.log('\n--- setzeTiefe ---');
let E=welt('/level3.html');
pruefe("'kampf': setzeTiefe(true) schaltet ein", E('setzeTiefe(true); tiefeAn()')===true);
pruefe("'kampf': setzeTiefe(false) schaltet aus", E('setzeTiefe(false); tiefeAn()')===false);
E=welt('/index.html');
pruefe('false: setzeTiefe(true) bleibt aus (Level holt sich die Tiefe nicht zurueck)', E('setzeTiefe(true); tiefeAn()')===false);
E=welt('/level4.html');
pruefe('true: setzeTiefe(false) schaltet aus, true wieder ein', E('setzeTiefe(false); const a=tiefeAn(); setzeTiefe(true); [a,tiefeAn()].join()')==='false,true');

console.log('\n--- BODENLINIE ---');
E=welt('/level4.html');
E('setzeTiefenband(120,150,80,140)');
pruefe('bodenY(0)=hinten, (1)=vorne, (0.5)=Mitte', E('bodenY(0)')===120&&E('bodenY(1)')===150&&E('bodenY(0.5)')===135);
pruefe('bodenY klemmt (t<0 und t>1)', E('bodenY(-3)')===120&&E('bodenY(7)')===150);
pruefe('figurY zieht die Sprunghoehe ab', E('figurY({t:1,h:10})')===140&&E('figurY({t:1})')===150);
pruefe('Tiefe aus: bodenY = flachY aus setzeTiefenband', E('setzeTiefe(false); bodenY(0)===140&&bodenY(1)===140'));
E('setzeTiefenband(126,152)');
pruefe('ohne flachY: flach = vorne', E('bodenY(0.3)')===152);
pruefe('Tiefe aus: tWelt 0, tempo2D ohne Tiefenanteil', E('tWelt(1)')===0&&E('tempo2D(0,1.15)')===0&&E('tempo2D(30,5)')===30);

console.log('\n--- BEWEGUNG IN DIE TIEFE ---');
E=welt('/level4.html');
E('var e={x:0,t:0.5}; for(let i=0;i<600;i++) bewegeTiefe(e,1,1/60)');
pruefe('nach vorne gedrueckt: t bleibt bei 1 stehen', E('e.t')===1);
pruefe('Tempo naehert sich TIEFE.tempo', nahe(E('e.vt'),E('TIEFE.tempo'),1e-3), E('e.vt'));
E('e.t=0.5; e.vt=0; bewegeTiefe(e,1,1/60)');
pruefe('Traegheit: erster Schritt langsamer als volles Tempo', E('e.vt')>0&&E('e.vt')<E('TIEFE.tempo'));
E('e.t=0.5; e.vt=0; for(let i=0;i<60;i++) bewegeTiefe(e,-1,1/60)');
const tNach1s=E('e.t');
pruefe('1 s nach hinten: etwa eine Banddurchquerung (geklemmt bei 0)', tNach1s===0, tNach1s);
E('e.t=0.5; e.vt=0.8; for(let i=0;i<120;i++) bewegeTiefe(e,0,1/60)');
pruefe('losgelassen: kommt zum Stehen', Math.abs(E('e.vt'))<1e-3);
pruefe('grosses dt (Ruckler) springt nicht aus dem Band', E('e.t=0.9; e.vt=0; bewegeTiefe(e,1,0.5); e.t')<=1);
E('setzeTiefe(false); e.t=0.4; e.vt=0.7; bewegeTiefe(e,1,1/60)');
pruefe('Tiefe aus: t bleibt, vt 0 (Spielzeit S.t wird nicht ueberschrieben)', E('e.t')===0.4&&E('e.vt')===0);

console.log('\n--- ABSTAND, NAEHE, RASTEN ---');
E=welt('/level4.html');
pruefe('abstand2D: Tiefe in Weltmass (TIEFE.welt=64)', nahe(E('abstand2D({x:0,t:0},{x:48,t:1})'),80));
pruefe('nah2D mit Grenze', E('nah2D({x:0,t:0},{x:48,t:1},80)')===true&&E('nah2D({x:0,t:0},{x:48,t:1},79)')===false);
pruefe('tiefeNah Standard 0.3', E('tiefeNah(0.1,0.39)')===true&&E('tiefeNah(0.1,0.41)')===false);
pruefe('tiefeNah eigene Toleranz', E('tiefeNah(0,0.5,0.6)')===true);
E('var a={t:0.4,vt:0.3}, z={t:0.5}; tiefeRasten(a,z)');
pruefe('tiefeRasten: nahe Tiefe rastet ein, vt=0', E('a.t')===0.5&&E('a.vt')===0);
E('a={t:0.1,vt:0.3}; tiefeRasten(a,z)');
pruefe('tiefeRasten: zu weit weg, keine Teleportation', E('a.t')===0.1);
pruefe('tiefeRasten ohne Ziel wirft nicht', (E('tiefeRasten(a,null)'),true));
E=welt('/index.html');
pruefe('flach: Abstand nur waagerecht, tiefeNah immer wahr', E('abstand2D({x:0,t:0},{x:3,t:1})')===3&&E('tiefeNah(0,1)')===true);

console.log('\n--- SICHTKEGEL ---');
E=welt('/level4.html');
const W='{x:0,t:0.5,blick:1}';
pruefe('vor der Wache in Reichweite: gesehen', E('imSichtkegel('+W+',{x:50,t:0.5},100)')===true);
pruefe('hinter der Wache: nicht gesehen', E('imSichtkegel('+W+',{x:-50,t:0.5},100)')===false);
pruefe('auf derselben Stelle (vor=0): nicht gesehen', E('imSichtkegel('+W+',{x:0,t:0.5},100)')===false);
pruefe('ausser Reichweite: nicht gesehen', E('imSichtkegel('+W+',{x:101,t:0.5},100)')===false);
pruefe('Blick nach links dreht den Kegel', E('imSichtkegel({x:0,t:0.5,blick:-1},{x:-50,t:0.5},100)')===true);
/* Kegel waechst mit Entfernung: seitlich 0.3 Band (19.2 Weltpixel) ist nah ausserhalb, weit innerhalb. */
pruefe('Kegel waechst: 0.3 seitlich bei x=20 nicht, bei x=60 schon gesehen',
  E('imSichtkegel('+W+',{x:20,t:0.8},100)')===false&&E('imSichtkegel('+W+',{x:60,t:0.8},100)')===true);
/* Obergrenze kegelMax: 0.45 Band seitlich ist selbst bei grosser Reichweite sicher. */
pruefe('kegelMax: weit genug seitlich ist man auch in grosser Entfernung sicher',
  E('imSichtkegel('+W+',{x:400,t:0.95},500)')===false&&E('imSichtkegel('+W+',{x:400,t:0.85},500)')===true);
E=welt('/index.html');
pruefe('flach: Kegel ist eine Linie, Tiefe egal', E('imSichtkegel('+W+',{x:50,t:0},100)')===true);

console.log('\n--- ZEICHENREIHENFOLGE ---');
E=welt('/level4.html');
const reihe=E('var r=[]; zeichneNachTiefe([{t:0.9,mal:()=>r.push("vorne")},{t:0.1,mal:()=>r.push("hinten")},'+
  '{t:0.5,mal:()=>r.push("a")},{t:0.5,mal:()=>r.push("b")},{t:0.5,mal:()=>r.push("c")}]); r.join()');
pruefe('hinten zuerst, gleich tief stabil in Listenreihenfolge', reihe==='hinten,a,b,c,vorne', reihe);
E('zeichneTiefenlinien(0,320)');
pruefe('drei Tiefenlinien hinten/Mitte/vorne', JSON.stringify(E.rechtecke.map(r=>r[1]))==='[126,139,152]', JSON.stringify(E.rechtecke));
const F=welt('/index.html'); F('zeichneTiefenlinien(0,320)');
pruefe('flach: keine Tiefenlinien', F.rechtecke.length===0);

console.log('\n--- LAUFANIMATION ---');
E=welt('/level4.html');
E('var f={x:0,t:0.5}; var b=[]; for(let i=0;i<30;i++){ f.x+=1; b.push(laufBild(f,1/60)); }');
const laufen=E('b');
pruefe('beim Gehen (60 px/s): Bilder 0-3, kein Stehbild nach dem Anlaufen', laufen.slice(1).every(x=>x>=0&&x<=3), JSON.stringify(laufen));
pruefe('Gehzyklus wechselt das Bild', new Set(laufen.slice(1)).size>=2);
E('var s=[]; for(let i=0;i<10;i++) s.push(laufBild(f,1/60))');
const steh=E('s');
pruefe('ein Bild ohne Bewegung: noch kein Stehbild (Nachlauf)', steh[0]>=0, JSON.stringify(steh));
pruefe('nach ueber 0.08 s Stillstand: Stehbild -1', steh[steh.length-1]===-1, JSON.stringify(steh));
pruefe('laufBild schreibt nie auf e.t', E('f.t')===0.5);
E('var g={x:0,t:0}; var gb=[]; for(let i=0;i<30;i++){ g.t+=0.02; gb.push(laufBild(g,1/60)); }');
pruefe('nur Tiefe (schraeg am Stick): laeuft auch', E('gb').slice(1).every(x=>x>=0));
const G=welt('/index.html');
G('var g={x:0,t:0}; var gb=[]; for(let i=0;i<30;i++){ g.t+=0.02; gb.push(laufBild(g,1/60)); }');
pruefe('flach: reine Tiefenaenderung laeuft nicht', G('gb').slice(2).every(x=>x===-1), JSON.stringify(G('gb')));

console.log('\n--- SEITEN PASSEN ZUR TABELLE ---');
const tabelle=welt('/x.html')('TIEFE_PRO_SEITE');
for(const seite of fs.readdirSync('.').filter(f=>f.endsWith('.html'))){
  const html=fs.readFileSync(seite,'utf8');
  const laedt=/<script src="nacht\/welt\.js/.test(html);
  const modus=tabelle[seite];
  if(!laedt){ if(modus!==undefined) pruefe(seite+' steht in der Tabelle, laedt welt.js aber nicht', false); continue; }
  pruefe(seite+': laedt welt.js und steht in TIEFE_PRO_SEITE', modus!==undefined, String(modus));
  const an=/setzeTiefe\(\s*true\s*\)/.test(html), aus=/setzeTiefe\(\s*false\s*\)/.test(html);
  if(modus==='kampf') pruefe(seite+" ('kampf'): schaltet mit setzeTiefe(true) ein und (false) wieder aus", an&&aus);
  else pruefe(seite+' ('+modus+'): schaltet die Tiefe nicht selbst ein', !an);
  pruefe(seite+': legt sein Tiefenband fest', /setzeTiefenband\(/.test(html));
}

console.log('\n'+ok+' ok, '+fail+' fehl');
if(fail) process.exit(1);
