/* Prueft nacht/komfort.js: Einstellungen KOMFORT (Laden, Speichern, kaputter Speicher,
   "Bewegung reduzieren" des Systems) und die Effekt-Schutzschalter FX (Flackerschutz:
   Blitz-Helligkeit, Wackeln, hoechstens 3 Blitze pro Sekunde nach WCAG 2.3.1).
   Ohne Browser. Aus dem Projektordner starten:  node test/komfort.test.js */
const fs=require('fs'), vm=require('vm');
const quelle=fs.readFileSync('nacht/komfort.js','utf8');

const speicher=(start)=>{ const m=new Map(Object.entries(start||{})); return {getItem:k=>m.has(k)?m.get(k):null,
  setItem:(k,v)=>m.set(k,String(v)), removeItem:k=>m.delete(k), _m:m}; };
const wirftSpeicher={getItem(){ throw new Error('gesperrt'); }, setItem(){ throw new Error('gesperrt'); }};

/* Frische Umgebung. o.roh = Inhalt von nachtschicht.komfort, o.reduziert = Systemwunsch,
   o.ohneDom = kein document/window (wie in node). */
function welt(o){
  o=o||{};
  const crt={style:{display:''}};
  const st=o.lager||speicher(o.roh===undefined?{}:{'nachtschicht.komfort':o.roh});
  const kx={Math,console,Object,JSON,localStorage:st};
  if(!o.ohneDom){
    kx.document={getElementById:id=>id==='crt'?crt:null};
    kx.window={matchMedia:o.matchWirft?()=>{ throw new Error('kaputt'); }
      :(q=>({matches:!!o.reduziert&&/reduced-motion/.test(q)}))};
  }
  vm.createContext(kx);
  vm.runInContext(quelle,kx);
  const E=c=>vm.runInContext(c,kx);
  E.st=st; E.crt=crt;
  return E;
}

let ok=0, fail=0;
const pruefe=(n,b,i)=>{ if(b){ ok++; console.log('  OK   '+n); } else { fail++; console.log('  FEHL '+n+(i?'   -> '+i:'')); } };
const wirftNicht=f=>{ try{ f(); return true; }catch(e){ return false; } };

console.log('\n--- STANDARD UND LADEN ---');
let E=welt();
pruefe('Standard: Flackerschutz aus, Wackeln an, Roehre an, Hinweis nicht bestaetigt',
  E('JSON.stringify(KOMFORT.alle())')==='{"flackerschutz":false,"wackeln":true,"roehre":true,"hinweis":false}');
pruefe('alle() ist eine Kopie (Aendern wirkt nicht zurueck)', E('const a=KOMFORT.alle(); a.wackeln=false; KOMFORT.hole("wackeln")')===true);
E=welt({roh:'{"wackeln":false}'});
pruefe('gespeicherter Wert gilt, Rest Standard', E('KOMFORT.hole("wackeln")===false&&KOMFORT.hole("roehre")===true'));
for(const roh of ['{kaputt','null','42','"text"']){
  const W=welt({roh});
  pruefe('Speicher '+JSON.stringify(roh)+': Standardwerte, kein Wurf', W('KOMFORT.hole("wackeln")===true&&KOMFORT.hole("flackerschutz")===false'));
}
pruefe('gesperrter Speicher: laedt und speichert ohne Wurf',
  wirftNicht(()=>{ const W=welt({lager:wirftSpeicher}); W('KOMFORT.setze("wackeln",false)'); if(W('KOMFORT.hole("wackeln")')!==false) throw 0; }));
pruefe('ohne document und window (node): laedt', wirftNicht(()=>welt({ohneDom:true})('FX.blitz(1)')));

console.log('\n--- SYSTEM: BEWEGUNG REDUZIEREN ---');
E=welt({reduziert:true});
pruefe('nie selbst gewaehlt + System reduziert: Flackerschutz an', E('KOMFORT.hole("flackerschutz")')===true);
E=welt({reduziert:true, roh:'{"flackerschutz":false}'});
pruefe('selbst ausgeschaltet: bleibt aus, auch wenn das System reduziert', E('KOMFORT.hole("flackerschutz")')===false);
E=welt({reduziert:true, roh:'{"wackeln":false}'});
pruefe('nur anderes gewaehlt: Systemwunsch gilt trotzdem', E('KOMFORT.hole("flackerschutz")')===true);
pruefe('matchMedia wirft: Flackerschutz Standard (aus), kein Wurf', welt({matchWirft:true})('KOMFORT.hole("flackerschutz")')===false);

console.log('\n--- SETZEN, SPEICHERN, HOERER ---');
E=welt();
E('var gehoert=[]; KOMFORT.beiAenderung((k,v)=>gehoert.push(k+"="+v)); KOMFORT.beiAenderung(()=>{ throw new Error("Hoerer kaputt"); });');
pruefe('setze speichert unter nachtschicht.komfort', (E('KOMFORT.setze("roehre",false)'), JSON.parse(E.st.getItem('nachtschicht.komfort')).roehre===false));
pruefe('Roehre aus: #crt ausgeblendet', E.crt.style.display==='none');
E('KOMFORT.setze("roehre",true)');
pruefe('Roehre an: #crt wieder sichtbar', E.crt.style.display==='');
pruefe('Hoerer bekommen jede Aenderung, ein kaputter Hoerer stoert nicht', E('gehoert.join()')==='roehre=false,roehre=true', E('gehoert.join()'));
pruefe('unbekannter Schluessel wird ignoriert (nichts gespeichert, kein Hoerer)',
  E('KOMFORT.setze("gibtsnicht",1); KOMFORT.hole("gibtsnicht")===undefined&&gehoert.length===2&&!("gibtsnicht" in JSON.parse(localStorage.getItem("nachtschicht.komfort")))'));
pruefe('umschalten dreht und gibt den neuen Wert', E('KOMFORT.umschalten("wackeln")')===false&&E('KOMFORT.umschalten("wackeln")')===true);
pruefe('gespeicherte Wahl gilt nach Neuladen', welt({roh:E.st.getItem('nachtschicht.komfort')})('KOMFORT.hole("roehre")')===true);
E('KOMFORT.setze("flackerschutz",true)');
const neu=welt({roh:E.st.getItem('nachtschicht.komfort')});
pruefe('Flackerschutz bleibt nach Neuladen an', neu('FX.ruhig()')===true);

console.log('\n--- FX OHNE FLACKERSCHUTZ ---');
E=welt();
pruefe('blitz(a) unveraendert', E('FX.blitz(0.8)')===0.8);
pruefe('wackel(px) unveraendert', E('FX.wackel(6)')===6);
pruefe('hz nie ueber 3 (WCAG 2.3.1)', E('FX.hz(10)')===3&&E('FX.hz(2.5)')===2.5);
pruefe('ruhig() false', E('FX.ruhig()')===false);
E('KOMFORT.setze("wackeln",false)');
pruefe('Wackeln aus: wackel liefert 0', E('FX.wackel(6)')===0);

console.log('\n--- FX MIT FLACKERSCHUTZ ---');
E=welt({roh:'{"flackerschutz":true}'});
const blitze=[0,0.05,0.2,0.5,1,3].map(a=>E('FX.blitz('+a+')'));
pruefe('blitz: hoechstens 0.12, nie heller als ohne Schutz', blitze.every((b,i)=>b<=0.12+1e-12&&b<=[0,0.05,0.2,0.5,1,3][i]), blitze.join());
pruefe('blitz: ein Viertel bei kleinen Werten', Math.abs(E('FX.blitz(0.2)')-0.05)<1e-12);
pruefe('blitz: monoton (heller rein -> nie dunkler raus)', blitze.every((b,i)=>i===0||b>=blitze[i-1]));
pruefe('hz: hoechstens 2', E('FX.hz(10)')===2&&E('FX.hz(1)')===1);
pruefe('wackel: halbiert', E('FX.wackel(6)')===3);
E('KOMFORT.setze("wackeln",false)');
pruefe('wackel mit Schutz und Wackeln aus: 0', E('FX.wackel(6)')===0);
pruefe('ruhig() true', E('FX.ruhig()')===true);

console.log('\n--- LEVEL HALTEN SICH AN FX ---');
/* Ein Blitz an FX vorbei waere am Flackerschutz vorbei. Die Level zeichnen ihre Blitze als
   weisse Flaeche mit berechneter Helligkeit: rgba(255,255,255,${...}). Jede solche Stelle muss
   die Helligkeit durch FX schicken, und jede Blitz-/Flacker-Abfrage muss zu so einer gehoeren. */
const seiten=['index.html','level2.html','level3.html','level4.html','level5.html','level6.html','level7.html','level8.html','karte.html','runner.html'];
const ohneFX=[], gesamt=[];
for(const s of seiten){
  fs.readFileSync(s,'utf8').split('\n').forEach((z,i)=>{
    if(/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*\$\{/.test(z)){ gesamt.push(s);
      if(!/FX\.(blitz|hz)\(/.test(z)) ohneFX.push(s+':'+(i+1)+' '+z.trim().slice(0,90)); }
    else if(/if\(S\.(blitz|flacker)>0\)/.test(z)&&!/FX\./.test(z)) ohneFX.push(s+':'+(i+1)+' '+z.trim().slice(0,90));
  });
}
pruefe('weisse Blitzflaechen gefunden (Suche greift: '+gesamt.length+')', gesamt.length>=8);
pruefe('jede weisse Blitzflaeche laeuft durch FX.blitz', ohneFX.length===0, ohneFX.length+'x: '+ohneFX.slice(0,3).join(' | '));
const l5=fs.readFileSync('level5.html','utf8');
pruefe('Level 5: Blitzsperre aus FX.hz (hoechstens 3 je Sekunde)', /blitzSperre\s*=\s*1\s*\/\s*FX\.hz\(/.test(l5));

console.log('\n'+ok+' ok, '+fail+' fehl');
if(fail) process.exit(1);
