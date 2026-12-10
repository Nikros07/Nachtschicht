/* Setzt den Quelltext einer Seite zusammen - Engine-Module, Inline-Skript UND Level-Dateien.
   Frueher stand das ganze Level in einem <script>...</script> der Seite. Seit Punkt 6.4
   (docs/architektur/PLAN.md) liegen grosse Level in einem Ordner levelN/ (tune.js, daten.js,
   logik.js, zeichnen.js), eingebunden als klassische <script src="levelN/NAME.js?v=...">.
   Alle Werkzeuge, die den Level-Quelltext lesen, gehen ueber diese Datei:

     const Q=require('./seitenquelle.js');           // aus tools/;  aus dem Wurzelordner: require('./tools/seitenquelle.js')
     Q.module(html)                  Namen der Engine-Module (nacht/NAME.js) in Ladereihenfolge
     Q.levelDateien(html)            ['level4/tune.js', ...] in Ladereihenfolge (leer bei Seiten ohne Ordner)
     Q.levelQuelle(html)             Inline-Skript + Level-Dateien, zusammengesetzt (null: nichts davon)
     Q.seitenQuelle(datei)           Q.levelQuelle(Inhalt der Seite); Pfad relativ zum Wurzelordner
     Q.alleLevelDateien()            alle level<Zahl>/*.js im Projekt, sortiert (fuer Listen, Scans)
   Pfade sind relativ zum Wurzelordner; die Aufrufer laufen alle von dort aus. */
const fs=require('fs'), path=require('path');
const WURZEL=path.resolve(__dirname,'..');
const LEVEL_ORDNER=/^level[0-9]+$/;

const module_=h=>[...h.matchAll(/<script src="nacht\/([a-z]+)\.js/g)].map(m=>m[1]);
/* Die Level-Dateien in der Reihenfolge der Script-Tags (das ist die Ladereihenfolge). */
const levelDateien=h=>[...h.matchAll(/<script src="(level[0-9]+\/[A-Za-z0-9_\-]+\.js)(?:\?[^"]*)?"/g)].map(m=>m[1]);
const lies=(rel,wurzel)=>fs.readFileSync(path.join(wurzel||WURZEL,rel),'utf8');

/* Der erste Inline-Skriptblock (ohne src) - wie bisher - und danach die Level-Dateien, in
   Seitenreihenfolge zusammengesetzt: Inline-Skripte stehen nach den Engine-Tags, die Level-Tags
   ebenfalls, ein Mischfall (beides) wird in der Reihenfolge des Dokuments aneinandergehaengt. */
function levelQuelle(h,wurzel){
  const teile=[]; let inline=false;
  for(const m of h.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)){
    const attr=m[1]||'';
    const s=/\ssrc="([^"?]*)(?:\?[^"]*)?"/.exec(attr);
    if(!s){ if(!inline){ inline=true; teile.push(m[2]); } }
    else if(/^level[0-9]+\//.test(s[1])) teile.push(lies(s[1],wurzel));
  }
  return teile.length?teile.join('\n'):null;
}
const seitenQuelle=(datei,wurzel)=>levelQuelle(lies(datei,wurzel),wurzel);

function alleLevelDateien(wurzel){
  const w=wurzel||WURZEL, l=[];
  for(const o of fs.readdirSync(w).filter(n=>LEVEL_ORDNER.test(n)&&fs.statSync(path.join(w,n)).isDirectory()).sort())
    for(const f of fs.readdirSync(path.join(w,o)).filter(n=>n.endsWith('.js')).sort()) l.push(o+'/'+f);
  return l;
}
module.exports={module:module_,levelDateien,levelQuelle,seitenQuelle,alleLevelDateien,WURZEL};
