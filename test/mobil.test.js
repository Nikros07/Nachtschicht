/* Prueft die reinen Rechnungen der Handy-Bedienung aus nacht/mobil.js (Block RECHNUNG):
   rechneAnordnung (Lage von Hauptknopf, Bogen, Tablet-Leiste, Stick-Ruhestellung) und
   rechneGespraech (Spalten und Hoehe der Gespraechsleiste quer).
   Ohne Browser. Aus dem Projektordner starten:  node test/mobil.test.js

   Geraete und Sicherheitsraender sind typische Werte (iPhone quer: links/rechts 47, unten 21;
   hochkant unten 34; Android mit Kamera-Loch nur auf einer Seite). Die Bildhoehe rechnet wie
   anpassen() in kern.js am Touch-Geraet. Nicht pruefbar: echtes CSS, Finger, Safari-Leisten. */
const fs=require('fs');
const quelle=fs.readFileSync('nacht/mobil.js','utf8');
const block=quelle.match(/\/\* >>> RECHNUNG[\s\S]*?<<< RECHNUNG \*\//);
const konst=n=>{ const m=quelle.match(new RegExp('const '+n+'=(\\d+)')) || quelle.match(new RegExp('\\b'+n+'=(\\d+)')); return m?+m[1]:NaN; };
const KNOPF_MAX_QUER=konst('KNOPF_MAX_QUER'), LEISTE_MIN=konst('LEISTE_MIN'),
      LEISTE_TASTE=konst('LEISTE_TASTE'), LEISTE_LUECKE=konst('LEISTE_LUECKE');

let ok=0, fail=0;
const pruefe=(n,b,i)=>{ if(b){ ok++; console.log('  OK   '+n); } else { fail++; console.log('  FEHL '+n+(i?'   -> '+i:'')); } };

console.log('\n--- BLOCK RECHNUNG ---');
pruefe('Block RECHNUNG in nacht/mobil.js gefunden', !!block);
pruefe('Konstanten lesbar', [KNOPF_MAX_QUER,LEISTE_MIN,LEISTE_TASTE,LEISTE_LUECKE].every(isFinite),
  [KNOPF_MAX_QUER,LEISTE_MIN,LEISTE_TASTE,LEISTE_LUECKE].join());
if(!block){ console.log('\n'+ok+' ok, '+(fail)+' fehl'); process.exit(1); }
const R=new Function('KNOPF_MAX_QUER','LEISTE_TASTE','LEISTE_LUECKE',
  block[0]+';return {rechneAnordnung,rechneGespraech};')(KNOPF_MAX_QUER,LEISTE_TASTE,LEISTE_LUECKE);

/* Bildhoehe wie kern.js anpassen() mit IS_TOUCH (kein Rand, Viertelstufen, W 320-432). */
function bildHoehe(w,h){
  const W=Math.max(320,Math.min(432,Math.round(180*(w/h)/2)*2));
  const s=Math.max(.5,Math.floor(Math.min(w/W,h/180)*4)/4);
  return 180*s;
}
/* Eingaben wie platziere(): Leiste quer, wenn unter dem Bild mindestens LEISTE_MIN frei sind. */
function eingabe(w,h,sU,sL,sR,sk,links){
  const quer=w>h, bh=bildHoehe(w,h), leiste=quer&&h-bh>=LEISTE_MIN;
  return {dw:w,dh:h,sU,sL,sR,quer,sk,leiste,leisteOben:leiste?bh:0,links};
}
const KNOEPFE=['aktion','zwei','block','x1','x2'];

const GERAETE=[['kleines Android hoch',360,640],['iPhone SE hoch',375,667],['iPhone hoch',390,844],
  ['iPhone Max hoch',430,932],['kleines Android quer',640,360],['iPhone SE quer',667,375],
  ['iPhone quer',844,390],['iPhone Max quer',932,430],['iPad hoch',820,1180],['iPad Air quer',1180,820],
  ['iPad mini quer',1133,744],['iPad Pro quer',1366,1024]];
const RAENDER_QUER=[[0,0,0],[21,47,47],[21,47,0],[21,0,47]];   // [unten, links, rechts]
const RAENDER_HOCH=[[0,0,0],[34,0,0]];

console.log('\n--- KNOEPFE AUF DEM SCHIRM, OHNE UEBERLAPPUNG ---');
const fehlerListe={};
const merke=(art,wo)=>{ (fehlerListe[art]=fehlerListe[art]||[]).push(wo); };
let faelle=0;
for(const [name,w,h] of GERAETE) for(const [sU,sL,sR] of (w>h?RAENDER_QUER:RAENDER_HOCH))
for(const sk of [0.85,1,1.2]) for(const links of [false,true]){
  const p=eingabe(w,h,sU,sL,sR,sk,links), o=R.rechneAnordnung(p); faelle++;
  const wo=name+' '+w+'x'+h+' Rand '+[sU,sL,sR].join('/')+' Groesse '+sk+(links?' links':' rechts');
  const K=KNOEPFE.map(k=>[k,o[k]]);
  for(const [k,e] of K){
    if(!e||!isFinite(e.x)||!isFinite(e.y)||!(e.d>0)){ merke('Knopf '+k+' ohne Mass',wo); continue; }
    if(e.x-e.d/2<sL-0.5||e.x+e.d/2>w-sR+0.5) merke('Knopf seitlich im Sicherheitsrand oder ausserhalb',wo+' '+k);
    if(e.y+e.d/2>h-sU+0.5||e.y-e.d/2<0) merke('Knopf unten/oben ausserhalb',wo+' '+k);
    if(p.leiste&&e.y-e.d/2<p.leisteOben-0.5) merke('Knopf ragt in der Tablet-Leiste ins Bild',wo+' '+k);
    if(e.d<44&&k!=='x1'&&k!=='x2') merke('Knopf unter 44 px',wo+' '+k+' '+e.d);
  }
  for(let i=0;i<K.length;i++) for(let j=i+1;j<K.length;j++){
    const A=K[i][1], B=K[j][1];
    if(Math.hypot(A.x-B.x,A.y-B.y)<(A.d+B.d)/2-0.5) merke('Knoepfe ueberlappen',wo+' '+K[i][0]+'/'+K[j][0]);
  }
  /* Stick-Ruhestellung: seitlich und unten im sicheren Bereich. (Oben darf er in der zu
     niedrigen Leiste des iPad mini ins Bild ragen - "soweit die Hoehe reicht".) */
  const sx=o.heim.x, sy=o.heim.y, sg=o.stickGr;
  if(sx-sg/2<sL-0.5||sx+sg/2>w-sR+0.5) merke('Stick seitlich im Sicherheitsrand oder ausserhalb',wo);
  if(sy+sg/2>h-sU+0.5) merke('Stick unten ausserhalb',wo);
  if(Math.hypot(sx-o.cx,sy-o.cy)<(sg+o.k)/2) merke('Stick ueberlappt den Hauptknopf',wo);
  if(p.leiste){
    if(!o.menue) merke('Tablet-Leiste ohne MENUE-Platz',wo);
    else if(o.menue.y-o.menueGr.h/2<p.leisteOben-0.5) merke('MENUE ragt ins Bild',wo);
  }
}
const ARTEN=['Knopf seitlich im Sicherheitsrand oder ausserhalb','Knopf unten/oben ausserhalb',
  'Knopf ragt in der Tablet-Leiste ins Bild','Knopf unter 44 px','Knoepfe ueberlappen',
  'Stick seitlich im Sicherheitsrand oder ausserhalb','Stick unten ausserhalb',
  'Stick ueberlappt den Hauptknopf','Tablet-Leiste ohne MENUE-Platz','MENUE ragt ins Bild'];
for(const a of ARTEN){ const l=fehlerListe[a]||[];
  pruefe(a+': nirgends ('+faelle+' Faelle)', l.length===0, l.length+'x, z. B. '+l.slice(0,2).join(' | ')); }
const sonst=Object.keys(fehlerListe).filter(a=>!ARTEN.includes(a)&&!a.startsWith('Knopf '));
pruefe('jeder Knopf hat Lage und Groesse', !Object.keys(fehlerListe).some(a=>/ohne Mass/.test(a)), Object.keys(fehlerListe).join());
pruefe('keine unerwartete Fehlerart', sonst.length===0, sonst.join());

console.log('\n--- LINKSHAENDER = SPIEGELBILD ---');
/* Links mit Rand (a links, b rechts) muss das Spiegelbild von rechts mit (b links, a rechts) sein. */
let spiegelFehler=[];
for(const [name,w,h] of GERAETE) for(const [sU,sL,sR] of (w>h?RAENDER_QUER:RAENDER_HOCH)) for(const sk of [0.85,1,1.2]){
  const r=R.rechneAnordnung(eingabe(w,h,sU,sL,sR,sk,false)), l=R.rechneAnordnung(eingabe(w,h,sU,sR,sL,sk,true));
  const paare=KNOEPFE.map(k=>[k,r[k],l[k]]).concat([['stick',r.heim,l.heim]]).concat(r.menue?[['menue',r.menue,l.menue]]:[]);
  for(const [k,a,b] of paare){
    if(!b||Math.abs((w-a.x)-b.x)>0.6||Math.abs(a.y-b.y)>0.6||(a.d!==undefined&&a.d!==b.d))
      spiegelFehler.push(name+' Rand '+[sU,sL,sR].join('/')+' '+sk+' '+k+': rechts x '+Math.round(a.x)+' gespiegelt '+Math.round(w-a.x)+', links x '+(b&&Math.round(b.x)));
  }
}
pruefe('alle Knoepfe, Stick und MENUE gespiegelt (auch mit Rand nur auf einer Seite)', spiegelFehler.length===0,
  spiegelFehler.length+'x, z. B. '+spiegelFehler.slice(0,2).join(' | '));

console.log('\n--- GROESSE ---');
const kq=w=>R.rechneAnordnung(eingabe(w[0],w[1],0,0,0,1,false)).k;
pruefe('quer am iPad nie ueber KNOPF_MAX_QUER ('+KNOPF_MAX_QUER+' px)', kq([1366,1024])<=KNOPF_MAX_QUER&&R.rechneAnordnung({dw:1366,dh:1024,sU:0,sL:0,sR:0,quer:true,sk:1.2,leiste:false,links:false}).k<=Math.round(KNOPF_MAX_QUER*1.2));
pruefe('hochkant nie ueber 150 px (Groesse mittel)', kq([820,1180])<=150, kq([820,1180]));
const kl=R.rechneAnordnung(eingabe(844,390,0,0,0,0.85,false)).k, km=kq([844,390]), kg=R.rechneAnordnung(eingabe(844,390,0,0,0,1.2,false)).k;
pruefe('KLEIN < MITTEL < GROSS', kl<km&&km<kg, [kl,km,kg].join(' < '));
pruefe('Hauptknopf am iPhone quer mindestens 80 px', km>=80, km);
const tab=R.rechneAnordnung(eingabe(1180,820,20,0,0,1,false));
pruefe('Tablet-Leiste: Nebentasten LEISTE_TASTE gross', ['zwei','block','x1','x2'].every(k=>tab[k].d===LEISTE_TASTE));

console.log('\n--- GESPRAECHSLEISTE QUER ---');
const QUER=[[568,320],[640,360],[667,375],[812,375],[844,390],[932,430],[1180,820]];
let gFehler={spalten:[],klein:[],passt:[],max:[],eng:[]};
for(const [vw,vh] of QUER) for(let n=1;n<=6;n++) for(const zmax of [0,10,40,70,90,140]){
  const g=R.rechneGespraech({vw,vh,n,zmax,wasZeilen:2,safeU:0}), wo=vw+'x'+vh+' n'+n+' z'+zmax;
  if(!(g.spalten>=1&&g.spalten<=n)) gFehler.spalten.push(wo+' '+g.spalten);
  if(!(g.optHoehe>=44)) gFehler.klein.push(wo+' '+g.optHoehe);
  if(!(g.maxHoehe<=Math.round(vh*0.6))) gFehler.max.push(wo+' '+g.maxHoehe);
  if(g.passt&&g.hoehe>Math.round(vh*0.6)) gFehler.passt.push(wo);
  if(vw>=640&&n>=4&&zmax<=70&&!g.passt) gFehler.eng.push(wo+' Hoehe '+g.hoehe+' von '+g.maxHoehe);
}
pruefe('Spalten zwischen 1 und Anzahl Antworten', gFehler.spalten.length===0, gFehler.spalten.slice(0,3).join(' | '));
pruefe('jede Antwort mindestens 44 px hoch', gFehler.klein.length===0, gFehler.klein.slice(0,3).join(' | '));
pruefe('Leiste nie hoeher als 60 % des Schirms', gFehler.max.length===0, gFehler.max.slice(0,3).join(' | '));
pruefe('"passt" nur, wenn die Hoehe wirklich reicht', gFehler.passt.length===0, gFehler.passt.slice(0,3).join(' | '));
pruefe('Handy quer ab 640 px: 4-6 Antworten bis 70 Zeichen passen ohne Scrollen', gFehler.eng.length===0, gFehler.eng.slice(0,3).join(' | '));
const g4=R.rechneGespraech({vw:667,vh:375,n:4,zmax:70,wasZeilen:2,safeU:0});
pruefe('667x375, 4 Antworten a 70 Zeichen: passt (frueher 45 % CSS zu knapp)', g4.passt&&g4.hoehe<=g4.maxHoehe, JSON.stringify(g4));
const sicher=R.rechneGespraech({vw:844,vh:390,n:4,zmax:40,wasZeilen:2,safeU:21}), ohne=R.rechneGespraech({vw:844,vh:390,n:4,zmax:40,wasZeilen:2,safeU:0});
pruefe('Sicherheitsrand unten macht die Leiste hoeher', sicher.hoehe===ohne.hoehe+21, sicher.hoehe+' / '+ohne.hoehe);

console.log('\n'+ok+' ok, '+fail+' fehl');
if(fail) process.exit(1);
