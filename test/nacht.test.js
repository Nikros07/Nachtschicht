/* Prueft nacht/nacht.js (Speicherstand der Nacht): Laden mit kaputtem oder altem localStorage,
   Grenzen der Werte, Inventar, Bedingungen und Wirkungen aus den Gespraechsbaeumen, Neuanfang.
   Ohne Browser. Aus dem Projektordner starten:  node test/nacht.test.js */
const fs=require('fs'), vm=require('vm');

const speicher=(start)=>{ const m=new Map(Object.entries(start||{})); return {getItem:k=>m.has(k)?m.get(k):null,
  setItem:(k,v)=>m.set(k,String(v)), removeItem:k=>m.delete(k), _m:m}; };
/* Speicher, der bei jedem Zugriff wirft (Safari privat, gesperrte Cookies). */
const wirftSpeicher={getItem(){ throw new Error('gesperrt'); }, setItem(){ throw new Error('gesperrt'); },
  removeItem(){ throw new Error('gesperrt'); }};

/* Frische Umgebung mit stand.js und nacht.js; roh = Inhalt von nachtschicht.stand (oder undefined). */
function welt(roh,lager){
  const st=lager||speicher(roh===undefined?{}:{'nachtschicht.stand':roh});
  const kx={Math,console,Object,JSON,Array,String,Number,isFinite,localStorage:st,W:320,window:{}};
  vm.createContext(kx);
  ['nacht/stand.js','nacht/nacht.js'].forEach(f=>vm.runInContext(fs.readFileSync(f,'utf8'),kx));
  const E=c=>vm.runInContext(c,kx);
  E.st=st;
  return E;
}

let ok=0, fail=0;
const pruefe=(n,b,i)=>{ if(b){ ok++; console.log('  OK   '+n); } else { fail++; console.log('  FEHL '+n+(i?'   -> '+i:'')); } };
const wirftNicht=f=>{ try{ f(); return true; }catch(e){ return false; } };
const lauf=(E,c)=>{ try{ return E(c); }catch(e){ return 'WURF: '+e.message; } };

console.log('\n--- LADEN: LEER UND ALTER STAND ---');
let E=welt();
pruefe('ohne Speicherstand: Vorlage (Kapitel 1, Mut 30, Ruf 50, Geld 15)',
  E('NACHT.kapitel===1&&wert("mut")===30&&wert("ruf")===50&&wert("geld")===15'));
pruefe('Vorlage wird nicht veraendert, wenn NACHT sich aendert',
  E('setzeWert("mut",80); STAND_VORLAGE.werte.mut')===30);
E=welt('{"kapitel":4,"werte":{"mut":70},"flags":{"clubDrin":true}}');
pruefe('alter Stand ohne neue Felder: gespeicherte Werte bleiben', E('NACHT.kapitel===4&&wert("mut")===70&&flag("clubDrin")'));
pruefe('fehlende Werte kommen aus der Vorlage', E('wert("ruf")===50&&wert("kondition")===100'));
pruefe('fehlende Listen werden zu leeren Listen',
  E('Array.isArray(NACHT.gesehen)&&Array.isArray(NACHT.nachrichten)&&Array.isArray(NACHT.momenteBest)'));

console.log('\n--- LADEN: KAPUTTER SPEICHER ---');
for(const roh of ['{kaputt','null','42','"text"','[1,2,3]','']){
  const W=welt(roh);
  pruefe('Inhalt '+JSON.stringify(roh)+': laedt wie frisch', W('NACHT.kapitel===1&&wert("mut")===30&&Object.keys(NACHT).length===Object.keys(STAND_VORLAGE).length'),
    W('JSON.stringify(Object.keys(NACHT))'));
}
/* Listen, die keine Listen sind, duerfen spaeter kein push zum Absturz bringen. */
E=welt('{"gesehen":"ENDE","nachrichten":{},"momenteBest":5}');
pruefe('gesehen als Text: wird zur Liste', lauf(E,'NACHT.gesehen.push("A"); NACHT.gesehen.length')===1, lauf(E,'JSON.stringify(NACHT.gesehen)'));
pruefe('nachrichten als Objekt: wird zur Liste', lauf(E,'NACHT.nachrichten.push({id:"x"}); NACHT.nachrichten.length')===1);
pruefe('momenteBest als Zahl: wird zur Liste', E('Array.isArray(NACHT.momenteBest)&&NACHT.momenteBest.length===0'));
E=welt('{"werte":null,"beziehung":null,"inventar":null,"flags":null,"knotenBest":null}');
pruefe('Teile als null: alles leer bzw. aus der Vorlage', E('wert("mut")===30&&beziehung("X")===0&&!hatDing("PFAND")&&!flag("x")'));
/* Ein Wert als Text ("50") macht aus +5 sonst "505" -> geklemmt auf 100. */
E=welt('{"werte":{"mut":"50","geld":"x"},"inventar":{"PFAND":"2"}}');
const mutNach=lauf(E,'aendereWert("mut",5); wert("mut")');
pruefe('Wert als Text: +5 ergibt keinen Sprung auf 100', mutNach!==100&&mutNach>=0&&mutNach<=100, mutNach);
pruefe('unbrauchbarer Wert (geld "x"): Vorlage', E('wert("geld")')===15, E('JSON.stringify(wert("geld"))'));
const pfandNach=lauf(E,'nimmDing("PFAND"); NACHT.inventar.PFAND');
pruefe('Inventar als Text: nimmDing zaehlt nicht "21"', typeof pfandNach==='number'&&pfandNach<=3, JSON.stringify(pfandNach));

console.log('\n--- SPEICHER GESPERRT ---');
pruefe('laden wirft nicht, wenn localStorage wirft', wirftNicht(()=>{ E=welt(undefined,wirftSpeicher); }));
pruefe('setzeWert/nimmDing/setzeFlag/nachtZuruecksetzen werfen nicht',
  wirftNicht(()=>E('setzeWert("mut",40); nimmDing("PFAND"); setzeFlag("a"); wirke({ruf:5,mag:["MORITZ",3]}); nachtZuruecksetzen();')));
pruefe('ohne Speicher laeuft die Nacht im Arbeitsspeicher weiter', E('setzeWert("mut",44); wert("mut")')===44);

console.log('\n--- GRENZEN DER WERTE ---');
E=welt();
pruefe('mut nie ueber 100', E('setzeWert("mut",250); wert("mut")')===100);
pruefe('ruf nie unter 0', E('setzeWert("ruf",-40); wert("ruf")')===0);
pruefe('geld darf ueber 100 (bis 9999)', E('setzeWert("geld",500); wert("geld")')===500);
pruefe('geld nie ueber 9999', E('setzeWert("geld",123456); wert("geld")')===9999);
pruefe('Beziehung -100 bis 100', E('aendereBeziehung("MORITZ",300); const a=beziehung("MORITZ"); aendereBeziehung("MORITZ",-500); [a,beziehung("MORITZ")].join()')==='100,-100');
pruefe('pegel geht ueber stand.js (eigener Schluessel)', E('setzeWert("pegel",130); wert("pegel")')===100&&E.st.getItem('nachtschicht.pegel')==='100');
pruefe('jede Aenderung wird gespeichert', JSON.parse(E.st.getItem('nachtschicht.stand')).werte.geld===9999);

console.log('\n--- INVENTAR ---');
E=welt();
pruefe('nimmDing zaehlt hoch', E('nimmDing("PFAND"); nimmDing("PFAND",2); NACHT.inventar.PFAND')===3);
pruefe('hatDing mit Anzahl', E('hatDing("PFAND",3)&&!hatDing("PFAND",4)'));
pruefe('gibDing mehr als da: false, nichts weg', E('gibDing("PFAND",5)')===false&&E('NACHT.inventar.PFAND')===3);
pruefe('gibDing alles: Eintrag verschwindet', E('gibDing("PFAND",3)')===true&&E('"PFAND" in NACHT.inventar')===false);

console.log('\n--- BEDINGUNGEN (Gespraechsbaum) ---');
E=welt();
E('setzeWert("mut",40); setzeWert("geld",5); setzeFlag("clubDrin"); nimmDing("PFAND"); aendereBeziehung("MORITZ",20); speichereCrew("SEMIH")');
const B=b=>E('bedingungErfuellt('+JSON.stringify(b)+')');
pruefe('ohne Bedingung: erfuellt', E('bedingungErfuellt(undefined)&&bedingungErfuellt(null)&&bedingungErfuellt({})'));
pruefe('{mut:40} bei Mut 40: erfuellt (mindestens)', B({mut:40}));
pruefe('{mut:41} bei Mut 40: nicht erfuellt', !B({mut:41}));
pruefe('{geld:-5} bei Geld 5: erfuellt (hoechstens)', B({geld:-5}));
pruefe('{geld:-4} bei Geld 5: nicht erfuellt', !B({geld:-4}));
pruefe('flag / nichtFlag', B({flag:'clubDrin'})&&!B({nichtFlag:'clubDrin'})&&B({nichtFlag:'anders'}));
pruefe('hat / nichtHat', B({hat:'PFAND'})&&!B({nichtHat:'PFAND'})&&!B({hat:'FEUERZEUG'}));
pruefe('mag: Beziehung mindestens', B({mag:['MORITZ',20]})&&!B({mag:['MORITZ',21]}));
pruefe('crew', B({crew:'SEMIH'})&&!B({crew:'JONAS'}));
pruefe('mehrere Bedingungen: alle muessen gelten', B({mut:30,flag:'clubDrin'})&&!B({mut:30,flag:'fehlt'}));

console.log('\n--- WIRKUNGEN ---');
E=welt();
E('wirke({mut:5,geld:-20,flag:"geprahlt",mag:["MORITZ",8],nimm:"PFAND",crew:"SEMIH"})');
pruefe('mut +5', E('wert("mut")')===35);
pruefe('geld -20 von 15: 0, nicht negativ', E('wert("geld")')===0);
pruefe('flag gesetzt, Beziehung, Inventar, Crew', E('flag("geprahlt")&&beziehung("MORITZ")===8&&hatDing("PFAND")&&ladeCrew().includes("SEMIH")'));
E('wirke({gib:"PFAND"})');
pruefe('gib nimmt das Ding wieder weg', E('!hatDing("PFAND")'));
pruefe('wirke(undefined) wirft nicht', wirftNicht(()=>E('wirke(undefined)')));

console.log('\n--- KAPITEL UND NEUANFANG ---');
E=welt();
pruefe('setzeKapitel geht nur vorwaerts', E('setzeKapitel(5); setzeKapitel(3); NACHT.kapitel')===5);
E('NACHT.gesehen.push("HEIM"); NACHT.knotenBest.HEIM=2; NACHT.momenteBest.push(4); setzeFlag("x"); setzeWert("mut",90); speichereCrew("SEMIH"); speicherePegel(40)');
E('nachtZuruecksetzen()');
pruefe('Neuanfang: Werte, Flags, Kapitel zurueck', E('wert("mut")===30&&!flag("x")&&NACHT.kapitel===1'));
pruefe('Neuanfang: Enden, Knoten, Polaroids bleiben', E('NACHT.gesehen.join()==="HEIM"&&NACHT.knotenBest.HEIM===2&&NACHT.momenteBest.join()==="4"'));
pruefe('Neuanfang: Crew und Pegel geloescht', E('ladeCrew().length===0&&ladePegel()===0'));
pruefe('Neuanfang ist gespeichert und laedt wieder so', (()=>{ const W=welt(E.st.getItem('nachtschicht.stand'));
  return W('NACHT.kapitel===1&&NACHT.gesehen.join()==="HEIM"'); })());

console.log('\n'+ok+' ok, '+fail+' fehl');
if(fail) process.exit(1);
