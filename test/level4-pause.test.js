/* Prueft die Taste P in Level 4 (level4.html): pausiert in der Schlange und im Kampf,
   und P kehrt in genau den Modus zurueck, aus dem pausiert wurde. Ohne Browser.
   Aus dem Projektordner starten:  node test/level4-pause.test.js */
const path=require('path');
const N=require(path.resolve('tools/nachttest.js'));
let ok=0,fail=0;
const pruefe=(name,bed,info)=>{ if(bed){ok++;console.log('  OK   '+name);} else {fail++;console.log('  FEHL '+name+(info!==undefined?'   -> '+info:''));} };

const L=N.lade('level4.html','?lektion=0');
const ev=c=>L.api.ev(c);
const p=()=>{ L.taste('KeyP',true); L.taste('KeyP',false); };
const takte=n=>{ for(let i=0;i<n;i++) ev('update(1/60)'); };

/* Schlange: Kappe-Karte laeuft, P friert sie ein */
ev("try{localStorage.removeItem('nachtschicht.stand')}catch(e){}; neuesSpiel(); starteLevel();");
takte(30);
pruefe('Start in der Schlange', ev('S.modus')==='schlange', ev('S.modus'));
p();
pruefe('P in der Schlange pausiert', ev('S.modus')==='pause', ev('S.modus'));
const k0=ev('S.kappeT'), w0=ev('S.warteT'); takte(120);
pruefe('Pause: Wartezeit steht still', ev('S.kappeT')===k0&&ev('S.warteT')===w0, (k0-ev('S.kappeT')));
p();
pruefe('P zurueck in die Schlange', ev('S.modus')==='schlange', ev('S.modus'));
takte(2);
pruefe('Schlange laeuft weiter', ev('S.kappeT')<k0, ev('S.kappeT'));

/* Gespraech in der Schlange: E blaettert in der Pause nicht weiter */
ev('S.kappeT=0; S.warteT=999'); takte(2);
pruefe('Dennis-Gespraech laeuft', ev('gespraechAktiv()')===true);
const zeile=ev('JSON.stringify(GESPR&&[GESPR.knoten,GESPR.gewaehlt,GESPR.fertig])');
p(); L.taste('KeyE',true); L.taste('KeyE',false);
pruefe('E in der Pause blaettert nicht', ev('JSON.stringify(GESPR&&[GESPR.knoten,GESPR.gewaehlt,GESPR.fertig])')===zeile&&ev('S.modus')==='pause');
p();
pruefe('nach der Pause wieder Schlange', ev('S.modus')==='schlange', ev('S.modus'));

/* Kampf: wie bisher */
ev('starteKampf()');
p(); pruefe('P im Kampf pausiert', ev('S.modus')==='pause', ev('S.modus'));
p(); pruefe('P zurueck in den Kampf', ev('S.modus')==='kampf', ev('S.modus'));

/* Titel und Intro: P tut nichts */
ev("S.modus='titel'"); p(); pruefe('P im Titel: nichts', ev('S.modus')==='titel', ev('S.modus'));

console.log('\n'+ok+' ok, '+fail+' Fehler'); process.exit(fail?1:0);
