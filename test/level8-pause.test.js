/* Prueft die Pause in Level 8 (level8.html): P und Leertaste fuehren zurueck in genau den
   Modus, aus dem pausiert wurde (Wettlauf, Kampf, Gespraech), und E blaettert in der Pause
   kein Gespraech weiter. Ohne Browser.
   Aus dem Projektordner starten:  node test/level8-pause.test.js */
const path=require('path');
const N=require(path.resolve('tools/nachttest.js'));
let ok=0,fail=0;
const pruefe=(name,bed,info)=>{ if(bed){ok++;console.log('  OK   '+name);} else {fail++;console.log('  FEHL '+name+(info!==undefined?'   -> '+info:''));} };

const L=N.lade('level8.html','?lektion=0');
const ev=c=>L.api.ev(c);
const tipp=c=>{ L.taste(c,true); L.taste(c,false); };
const takte=n=>{ for(let i=0;i<n;i++) ev('update(1/60)'); };
const gespr=()=>ev('JSON.stringify(GESPR&&[GESPR.knoten,GESPR.gewaehlt,GESPR.fertig])');

/* Kampf: P pausiert, Leertaste setzt fort - im Kampf, ohne dabei zu rollen */
ev("try{localStorage.removeItem('nachtschicht.stand')}catch(e){}; neuesSpiel(); starteGrossenKampf();");
takte(10);
pruefe('Start im Kampf', ev('S.modus')==='kampf', ev('S.modus'));
tipp('KeyP');
pruefe('P im Kampf pausiert', ev('S.modus')==='pause', ev('S.modus'));
tipp('Space');
pruefe('Leertaste in der Pause: zurueck in den Kampf', ev('S.modus')==='kampf', ev('S.modus'));
takte(1);
pruefe('Fortsetzen mit Leertaste loest keine Rolle aus', ev('S.spielerK.zustand')!=='rolle', ev('S.spielerK.zustand'));
tipp('KeyP'); tipp('KeyP');
pruefe('P, P: wieder Kampf', ev('S.modus')==='kampf', ev('S.modus'));

/* Wettlauf: Leertaste setzt fort, ohne zu springen */
ev("neuesSpiel(); S.modus='spiel';"); takte(30);
tipp('KeyP');
pruefe('P im Wettlauf pausiert', ev('S.modus')==='pause', ev('S.modus'));
tipp('Space');
pruefe('Leertaste in der Pause: zurueck in den Wettlauf', ev('S.modus')==='spiel', ev('S.modus'));

/* Gespraech vor dem Kampf: E blaettert in der Pause nicht, Leertaste fuehrt zurueck ins Gespraech */
ev('starteKonfrontation()'); takte(2);
pruefe('Gespraech laeuft', ev('gespraechAktiv()')===true&&ev('S.modus')==='reden', ev('S.modus'));
const g0=gespr();
tipp('KeyP');
pruefe('P im Gespraech pausiert', ev('S.modus')==='pause', ev('S.modus'));
tipp('KeyE');
pruefe('E in der Pause blaettert nicht', gespr()===g0&&ev('S.modus')==='pause', ev('S.modus'));
tipp('Space');
pruefe('Leertaste in der Pause: zurueck ins Gespraech', ev('S.modus')==='reden', ev('S.modus'));
tipp('KeyE');
pruefe('nach der Pause blaettert E wieder', gespr()!==g0);

console.log('\n'+ok+' ok, '+fail+' Fehler'); process.exit(fail?1:0);
