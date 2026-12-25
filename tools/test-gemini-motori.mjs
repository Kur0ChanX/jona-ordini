// v130 (D72): /gemini del Worker coi motori che si riagganciano. Google, Cloudflare e D1 finti (node:sqlite). Nessuna rete.
import worker from '../worker/src/index.js';
import { LIMITI } from '../worker/src/riaggancio.js';
import { DatabaseSync } from 'node:sqlite';
LIMITI.riprova503=5;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const d1=()=>{const db=new DatabaseSync(':memory:'),st=(q,a=[])=>({bind:(...b)=>st(q,b),first:async()=>db.prepare(q).get(...a)??null,all:async()=>({results:db.prepare(q).all(...a)}),run:async()=>{db.prepare(q).run(...a);return{success:true}}});return{prepare:q=>st(q),batch:async l=>{for(const x of l)await x.run()},raw:db}};
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),TOK=b64({alg:'RS256'})+'.'+b64({sub:'uidMembro123',exp:Math.floor(Date.now()/1000)+3600})+'.x';
const GIUSTO='ORATA 6 KG\nLIMONI 12 PZ\nTOTALE 48,50\n412;6,000;11,50\n087;12,000;1,85\n530;24;1,32\n219;5,000;8,90\n764;25,000;0,78',dice=(t,x)=>new Response(JSON.stringify({candidates:[{content:{parts:[{text:t}]}}],...x})),err=(st,m)=>new Response(JSON.stringify({error:{message:m}}),{status:st});
let pushA=[],pushRotta=false,google={},log=[],chiave=null,cfVisto=null,cfGiu=false;const esame=b=>/Trascrivi il testo della foto|codice;quantità;prezzo unitario/.test(b);
const legge=nome=>b=>esame(b)?dice(GIUSTO):dice('ciao da '+nome);
globalThis.fetch=async(u,q={})=>{u=String(u);
  if(u.startsWith('https://firestore.googleapis.com/'))return new Response('{"fields":{"k":{"stringValue":"x"}}}');
  if(u.includes('generativelanguage')){if(chiave)return err(...chiave);const m=/models\/([^:?]+):/.exec(u);if(!m)return new Response(JSON.stringify({models:Object.keys(google).map(n=>({name:'models/'+n,supportedGenerationMethods:['generateContent']}))}));
    log.push(m[1]);const g=google[m[1]];return g?g(q.body):err(404,'models/'+m[1]+' is not found')}
  if(u.startsWith('https://fcm.googleapis.com/')){if(pushRotta)throw new Error('rete');pushA.push(u.split('/').pop());return new Response('',{status:201})}
  throw new Error('rete non prevista: '+u)};
const AI={run:async(m,o)=>{if(cfGiu)throw new Error('5028 deprecated');const t=o.messages[0].content.filter(x=>x.type==='text').map(x=>x.text).join('|');cfVisto=t;return{response:esame(t)?GIUSTO:'ciao da cloudflare'}}};
const nuovo=()=>({VAPID_JWK:'',GEMINI_KEY:'CHIAVE-SEGRETA',FB_PROJECT:'jona-ordini',CF_MS:300,ALLEGATI1:d1(),AI});
const chiedi=async(env,x={})=>{const r=await worker.fetch(new Request('https://x/gemini',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+TOK},body:JSON.stringify({contents:[{role:'user',parts:[{text:'domanda'}]}],...x})}),env),j=await r.json();return{st:r.status,j,t:j.candidates&&j.candidates[0].content.parts[0].text}};
const stato=env=>JSON.parse(env.ALLEGATI1.raw.prepare("SELECT v FROM prom WHERE id='gemini'").get().v),nera=env=>{try{return env.ALLEGATI1.raw.prepare('SELECT m FROM err ORDER BY id').all().map(x=>x.m)}catch(e){return[]}};
const notte=async env=>{const a=[];await worker.scheduled({cron:'17 3 * * *'},env,{waitUntil:p=>a.push(Promise.resolve(p).catch(()=>{}))});await Promise.all(a)};
const E=nuovo();google={'gemini-4-hydrogen':legge('uno'),'gemini-3.8-flash':legge('due'),'gemini-3.6-flash':legge('tre')};
let r=await chiedi(E);ok(r.st===200&&r.t==='ciao da uno'&&r.j.motore==='gemini-4-hydrogen','«Chiedi a Jona»: il server sceglie il motore da solo');
await notte(E);const n1=stato(E).buoni.length;ok(n1===1,'la notte stessa non rifà gli esami (elenco una volta al giorno)');
const s1=stato(E);s1.elencoT=0;s1.riserveT=0;E.ALLEGATI1.raw.prepare("UPDATE prom SET v=? WHERE id='gemini'").run(JSON.stringify(s1));await notte(E);ok(stato(E).buoni.length===3&&!nera(E).length,'la notte dopo: 3 motori pronti, riserva provata, nessun avviso');
delete google['gemini-4-hydrogen'];r=await chiedi(E,{lettore:'flash'});ok(r.t==='ciao da due'&&r.j.lettore==='flash','motore spento: la foto col lettore «flash» si legge lo stesso');
ok(nera(E).length===1&&/non va più, ora uso gemini-3.8-flash/.test(nera(E)[0]),'nella scatola nera un avviso solo');
r=await chiedi(E,{lettore:'f25'});ok(r.t==='ciao da due','app vecchia che chiede il 2.5: risponde il motore buono');
log=[];r=await chiedi(E,{lettore:'f25',tools:[{google_search:{}}]});ok(log.join()==='gemini-2.5-flash'&&r.st===404,'ricerca Google: strada di prima');
chiave=[403,'Your API key was reported as leaked.'];r=await chiedi(E,{system_instruction:{parts:[{text:'Sei Jona'}]}});ok(r.st===200&&r.t==='ciao da cloudflare'&&r.j.lettore==='cf'&&cfVisto==='Sei Jona|domanda','chiave rifiutata: «Chiedi a Jona» risponde con Cloudflare, con le istruzioni');
ok(nera(E).some(x=>/URGENTE · Google rifiuta la chiave/.test(x))&&!nera(E).join().includes('CHIAVE-SEGRETA'),'avviso urgente, senza la chiave');
r=await chiedi(E,{lettore:'flash'});ok(r.st===403&&r.j.error.lettore==='flash','foto col lettore «flash»: errore chiaro, i lettori dopo li prova l\'app');
cfGiu=true;r=await chiedi(E);ok(r.st===429&&r.j.error.message&&nera(E).some(x=>/Nessun motore risponde/.test(x)),'tutto fermo: errore chiaro e avviso urgente');
chiave=null;cfGiu=false;r=await chiedi(E);ok(r.t==='ciao da due','chiave rimessa: riparte da sola');
const s2=stato(E);s2.elencoT=0;s2.riserveT=0;E.ALLEGATI1.raw.prepare("UPDATE prom SET v=? WHERE id='gemini'").run(JSON.stringify(s2));cfGiu=true;await notte(E);ok(nera(E).some(x=>/riserva di Cloudflare non risponde/.test(x)),'riserva spenta: avviso prima che serva');
google={'gemini-flash-latest':legge('uno'),'gemini-flash-lite-latest':legge('lite')};const V={VAPID_JWK:'',GEMINI_KEY:'K',FB_PROJECT:'jona-ordini'};r=await chiedi(V);ok(r.t==='ciao da uno'&&!r.j.motore,'senza database: strada di prima');
// avvisi urgenti: notifica solo ai telefoni dello sviluppatore, una volta
const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign']),ua=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
const p256dh=Buffer.from(await crypto.subtle.exportKey('raw',ua.publicKey)).toString('base64url'),sub=n=>({endpoint:'https://fcm.googleapis.com/fcm/send/'+n,keys:{p256dh,auth:Buffer.alloc(16,1).toString('base64url')}});
const N=Object.assign(nuovo(),{VAPID_JWK:JSON.stringify(await crypto.subtle.exportKey('jwk',kp.privateKey))});
// il Worker crea le tabelle una volta per programma: ai database di prova dopo il primo le copio
const tabelle=env=>{for(const x of E.ALLEGATI1.raw.prepare("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%'").all())env.ALLEGATI1.raw.exec(x.sql);return env};tabelle(N);
const manda=async b=>(await worker.fetch(new Request('https://x/promemoria',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+TOK},body:JSON.stringify({tz:'Europe/Rome',forn:[],subs:[],gest:[sub('chef'),sub('dev')],scad:[],...b})}),N)).status;
const devs=()=>JSON.parse(N.ALLEGATI1.raw.prepare("SELECT v FROM prom WHERE id='piano'").get().v).dev.map(x=>x.endpoint.split('/').pop()).join();
ok(await manda({dev:[sub('dev')]})===200&&devs()==='dev','piano: il server tiene i telefoni dello sviluppatore');
await manda({});ok(devs()==='dev','un\'app vecchia che manda il piano non li cancella');
cfGiu=false;google={'gemini-4-hydrogen':legge('uno'),'gemini-3.8-flash':legge('due')};await chiedi(N);const s3=stato(N);s3.elencoT=0;N.ALLEGATI1.raw.prepare("UPDATE prom SET v=? WHERE id='gemini'").run(JSON.stringify(s3));await notte(N);pushA=[];
delete google['gemini-4-hydrogen'];r=await chiedi(N);ok(r.t==='ciao da due'&&!pushA.length,'cambio di motore riuscito: nessuna notifica, solo la scatola nera');
chiave=[403,'Your API key was reported as leaked.'];await chiedi(N);await chiedi(N);ok(pushA.join()==='dev','chiave rifiutata, due richieste: una notifica sola, allo sviluppatore e non allo chef ('+pushA+')');
const Z=Object.assign(nuovo(),{VAPID_JWK:N.VAPID_JWK});tabelle(Z);Z.ALLEGATI1.raw.prepare("INSERT INTO prom VALUES ('piano',?)").run(JSON.stringify({dev:[sub('dev')]}));pushRotta=true;
r=await chiedi(Z);ok(r.st===200&&nera(Z).filter(x=>/rifiuta la chiave/.test(x)).length===1,'notifica che non parte: la richiesta risponde lo stesso e l\'avviso resta nella scatola nera');
// database guasto: Gemini risponde lo stesso
chiave=null;pushRotta=false;const rotto=()=>{throw new Error('D1_ERROR')},R=Object.assign(nuovo(),{ALLEGATI1:{prepare:()=>({bind:()=>({first:async()=>rotto(),run:async()=>rotto(),all:async()=>rotto()}),run:async()=>rotto(),first:async()=>rotto()}),batch:async()=>rotto()}});
google={'gemini-4-hydrogen':legge('uno'),'gemini-3.8-flash':legge('due')};r=await chiedi(R);ok(r.t&&/^ciao da/.test(r.t),'database guasto: «Chiedi a Jona» risponde lo stesso ('+r.t+')');
r=await chiedi(R,{lettore:'flash'});ok(/^ciao da/.test(r.t||''),'database guasto: anche la foto si legge');
