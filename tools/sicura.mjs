// Sicura delle prove (E70): nessuna prova parla col server vero delle notifiche, così non consuma i limiti del ristorante e non dipende da lui.
// Si carica prima della prova: node --import ./tools/sicura.mjs tools/test-x.mjs (lo fanno prova-ci.sh e prova-tutto.sh).
// Le risposte finte messe dalle prove vincono (arrivano dopo); ciò che resta è fermato e, con FUGHE=<file>, scritto lì.
import fs from 'fs';import path from 'path';import { chromium, webkit } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const VERO=/^https:\/\/(jona-notifiche|invito)\.[^/]*workers\.dev/,F=process.env.FUGHE,chi=path.basename(process.argv[1]||'');
// D58 (v128): neanche col database vero. Senza `firebase-config.js` nascosto la pagina apriva un ascolto su Firestore del ristorante (16 prove
// non lo nascondevano): qui la configurazione è vuota per tutte e i server di Firebase sono fermati. L'emulatore è su 127.0.0.1, non si tocca.
const FIRE=/^https:\/\/(firestore|identitytoolkit|securetoken|firebaseinstallations)\.googleapis\.com\//;
const metti=async c=>{await c.route('**/firebase-config.js',r=>r.fulfill({contentType:'application/javascript',body:'self.JONA_FIREBASE=null'}));for(const V of [VERO,FIRE])await c.route(V,r=>{const q=r.request();if(F)try{fs.appendFileSync(F,`${chi} ${q.method()} ${new URL(q.url()).pathname}\n`)}catch(e){}return r.abort()})};
for(const t of [chromium,webkit]){const apri=t.launch.bind(t);
  t.launch=async(...a)=>{const b=await apri(...a),ctx=b.newContext.bind(b),pag=b.newPage.bind(b);
    b.newContext=async(...x)=>{const c=await ctx(...x);await metti(c);return c};
    b.newPage=async(...x)=>{const p=await pag(...x);await metti(p.context());return p};return b}}
